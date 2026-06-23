const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, "data");
const dbPath = path.join(dataDir, "dam-assets.sqlite");

if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

const database = new sqlite3.Database(dbPath);

database.serialize(() => {
    database.run(`
        CREATE TABLE IF NOT EXISTS assets (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            file_name TEXT NOT NULL,
            preview_source TEXT NOT NULL,
            file_size INTEGER NOT NULL DEFAULT 0,
            file_desc TEXT NOT NULL DEFAULT '',
            tags TEXT NOT NULL DEFAULT '[]',
            created_on TEXT NOT NULL,
            file_type TEXT NOT NULL DEFAULT 'application/octet-stream'
        )
    `);
});

function parseTags(rawTags) {
    if (Array.isArray(rawTags)) {
        return rawTags;
    }

    if (typeof rawTags !== "string") {
        return [];
    }

    try {
        const parsed = JSON.parse(rawTags);
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function mapAssetRow(row) {
    return {
        id: row.id,
        fileName: row.file_name,
        previewSource: row.preview_source,
        fileSize: row.file_size,
        fileDesc: row.file_desc,
        tags: parseTags(row.tags),
        createdOn: row.created_on,
        fileType: row.file_type
    };
}

app.use(express.json({ limit: "50mb" }));
app.use(express.static(__dirname));

app.get("/api/assets", (_request, response) => {
    database.all(
        "SELECT id, file_name, preview_source, file_size, file_desc, tags, created_on, file_type FROM assets ORDER BY id ASC",
        [],
        (error, rows) => {
            if (error) {
                response.status(500).send(error.message);
                return;
            }

            response.json(rows.map(mapAssetRow));
        }
    );
});

app.post("/api/assets", (request, response) => {
    const asset = request.body || {};
    const tags = Array.isArray(asset.tags) ? asset.tags : [];

    if (!asset.fileName || !asset.previewSource) {
        response.status(400).send("fileName and previewSource are required.");
        return;
    }

    database.run(
        `
            INSERT INTO assets (file_name, preview_source, file_size, file_desc, tags, created_on, file_type)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        [
            asset.fileName,
            asset.previewSource,
            Number(asset.fileSize) || 0,
            asset.fileDesc || "",
            JSON.stringify(tags),
            asset.createdOn || new Date().toISOString(),
            asset.fileType || "application/octet-stream"
        ],
        function onInsert(error) {
            if (error) {
                response.status(500).send(error.message);
                return;
            }

            database.get(
                "SELECT id, file_name, preview_source, file_size, file_desc, tags, created_on, file_type FROM assets WHERE id = ?",
                [this.lastID],
                (selectError, row) => {
                    if (selectError) {
                        response.status(500).send(selectError.message);
                        return;
                    }

                    response.status(201).json(mapAssetRow(row));
                }
            );
        }
    );
});

app.put("/api/assets/:id", (request, response) => {
    const assetId = Number(request.params.id);
    const fileDesc = (request.body && typeof request.body.fileDesc === "string") ? request.body.fileDesc : "";
    const tags = Array.isArray(request.body && request.body.tags) ? request.body.tags : [];

    if (!Number.isInteger(assetId)) {
        response.status(400).send("Asset id must be an integer.");
        return;
    }

    database.run(
        "UPDATE assets SET file_desc = ?, tags = ? WHERE id = ?",
        [fileDesc, JSON.stringify(tags), assetId],
        function onUpdate(error) {
            if (error) {
                response.status(500).send(error.message);
                return;
            }

            if (!this.changes) {
                response.status(404).send("Asset not found.");
                return;
            }

            database.get(
                "SELECT id, file_name, preview_source, file_size, file_desc, tags, created_on, file_type FROM assets WHERE id = ?",
                [assetId],
                (selectError, row) => {
                    if (selectError) {
                        response.status(500).send(selectError.message);
                        return;
                    }

                    response.json(mapAssetRow(row));
                }
            );
        }
    );
});

app.delete("/api/assets/:id", (request, response) => {
    const assetId = Number(request.params.id);

    if (!Number.isInteger(assetId)) {
        response.status(400).send("Asset id must be an integer.");
        return;
    }

    database.run("DELETE FROM assets WHERE id = ?", [assetId], function onDelete(error) {
        if (error) {
            response.status(500).send(error.message);
            return;
        }

        if (!this.changes) {
            response.status(404).send("Asset not found.");
            return;
        }

        response.status(204).send();
    });
});

app.get("/", (_request, response) => {
    response.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
    console.log("DAM server running on http://localhost:" + PORT);
    console.log("SQLite database path: " + dbPath);
});
