class Asset {
    constructor(fileName, img, fileSize, fileDesc, tags, createdOn, id, fileType) {
        this.fileName = fileName;
        this.img = img;
        this.fileSize = fileSize;
        this.fileDesc = fileDesc;
        this.tags = tags;
        this.createdOn = createdOn;
        this.id = id;
        this.fileType = fileType;
    }
}

var assets = [];
var id = 0;
var currentFile = null;
var tagsInCreateBar = [];
var tagsInSearchBar = [];

var sorter = document.getElementById("Sort");
sorter.onchange = function() { updateVisuals(); };
var order = document.getElementById("Order");
order.onchange = function() { updateVisuals(); };
var filter = document.getElementById("Filter");
filter.onchange = function() { updateVisuals(); };
var tagOptions = document.getElementById("tagOptions");
tagOptions.onchange = function() { updateVisuals(); };

const gamer = document.getElementById("gamer");
const statusMessage = document.getElementById("statusMessage");
const tagSearchContainer = document.getElementById("tagSearchContainer");
const tagSearchList = document.getElementById("searchTagList");
const tagSearch = document.getElementById("tagSearch");
const tagContainer = document.getElementById("tagContainer");
const createTagList = document.getElementById("createTagList");
const tagInput = document.getElementById("tagInput");
const saveButton = document.getElementById("saveChanges");
const fileInput = document.getElementById("fileInput");
const uploadToDAM = document.getElementById("uploadButton");
const quickCreateField = document.getElementById("quickCreateText");
const quickCreateButton = document.getElementById("quickCreateButton");
const previewPanel = document.getElementById("imageContainer");

function showStatus(message, tone) {
    statusMessage.textContent = message;
    statusMessage.className = "status-message status-" + tone;
}

function storageFormat(bytes) {
    if (bytes >= 1099511627776) {
        return (Math.round((bytes * 100 / 1099511627776)) / 100).toString() + "TB";
    } else if (bytes >= 1073741824) {
        return (Math.round((bytes * 100 / 1073741824)) / 100).toString() + "GB";
    } else if (bytes >= 1048576) {
        return (Math.round((bytes * 100 / 1048576)) / 100).toString() + "MB";
    } else if (bytes >= 1024) {
        return (Math.round((bytes * 100 / 1024)) / 100).toString() + "KB";
    }

    return bytes + " Bytes";
}

function listToString(myList) {
    return myList.join(", ");
}

function stringToList(myString) {
    return myString
        .split(",")
        .map(function(tag) {
            return tag.trim();
        })
        .filter(Boolean);
}

function normalizeTag(value) {
    return value.trim();
}

function hasTag(tagList, tagValue) {
    return tagList.some(function(existingTag) {
        return existingTag.toLowerCase() === tagValue.toLowerCase();
    });
}

function createTagChip(value, onDelete) {
    const tag = document.createElement("div");
    tag.classList.add("tag");
    tag.textContent = value;

    const deleteButton = document.createElement("span");
    deleteButton.classList.add("delete");
    deleteButton.textContent = "x";
    deleteButton.addEventListener("click", function(event) {
        event.stopPropagation();
        onDelete();
    });

    tag.appendChild(deleteButton);
    return tag;
}

function renderSearchTags() {
    tagSearchList.innerHTML = "";

    tagsInSearchBar.forEach(function(tagValue) {
        tagSearchList.appendChild(createTagChip(tagValue, function() {
            tagsInSearchBar = tagsInSearchBar.filter(function(existingTag) {
                return existingTag !== tagValue;
            });
            renderSearchTags();
            updateVisuals();
        }));
    });
}

function renderCreateTags() {
    createTagList.innerHTML = "";

    tagsInCreateBar.forEach(function(tagValue) {
        createTagList.appendChild(createTagChip(tagValue, function() {
            tagsInCreateBar = tagsInCreateBar.filter(function(existingTag) {
                return existingTag !== tagValue;
            });
            renderCreateTags();
        }));
    });
}

function renderPreviewMessage(file, imageSource) {
    previewPanel.innerHTML = "";

    const previewMeta = document.createElement("div");
    previewMeta.className = "preview-meta";

    if (imageSource) {
        const previewImage = document.createElement("img");
        previewImage.src = imageSource;
        previewImage.alt = file.name + " preview";
        previewMeta.appendChild(previewImage);
    }

    const previewCopy = document.createElement("div");
    previewCopy.className = "preview-copy";
    const previewTitle = document.createElement("strong");
    previewTitle.textContent = file.name;
    const previewDetails = document.createElement("span");
    previewDetails.textContent = storageFormat(file.size);
    previewCopy.appendChild(previewTitle);
    previewCopy.appendChild(previewDetails);
    previewMeta.appendChild(previewCopy);
    previewPanel.appendChild(previewMeta);
}

function clearCreateForm() {
    fileInput.value = "";
    document.getElementById("fileDesc").value = "";
    tagInput.value = "";
    tagsInCreateBar = [];
    renderCreateTags();
    previewPanel.textContent = "Select another file to preview it before uploading.";
}

function getAssetTypeLabel(fileType) {
    if (fileType.startsWith("image/")) {
        return "Image";
    }

    if (fileType.startsWith("video/")) {
        return "Video";
    }

    return "Miscellaneous document";
}

function assetMatchesFilter(asset) {
    return filter.value === "ALL Documents"
        || (filter.value === "Images" && asset.fileType.startsWith("image/"))
        || (filter.value === "Videos" && asset.fileType.startsWith("video/"))
        || (filter.value === "Misc. Documents" && !(asset.fileType.startsWith("video/") || asset.fileType.startsWith("image/")));
}

function meetsTagRequirements(tags, type) {
    const normalizedTags = tags.map(function(tag) {
        return tag.toLowerCase();
    });

    if (!tagsInSearchBar.length) {
        return true;
    }

    if (type === "UNION") {
        return tagsInSearchBar.some(function(searchTag) {
            return normalizedTags.includes(searchTag.toLowerCase());
        });
    }

    return tagsInSearchBar.every(function(searchTag) {
        return normalizedTags.includes(searchTag.toLowerCase());
    });
}

function getFilteredAssets() {
    return assets.filter(function(asset) {
        return assetMatchesFilter(asset) && meetsTagRequirements(asset.tags, tagOptions.value);
    });
}

function sortAssets(assetList) {
    assetList.sort(function(a, b) {
        switch (sorter.value) {
            case "File Name":
                return a.fileName.toLowerCase().localeCompare(b.fileName.toLowerCase());
            case "Number of Tags":
                return a.tags.length - b.tags.length;
            case "File Size":
                return a.fileSize - b.fileSize;
            case "Date Created":
                return a.createdOn - b.createdOn;
            default:
                return 0;
        }
    });

    if (order.value === "Descending") {
        assetList.reverse();
    }
}

function createAssetMetric(label, value) {
    const metric = document.createElement("div");
    metric.className = "itemTextArea";

    const metricLabel = document.createElement("span");
    metricLabel.className = "createText";
    metricLabel.textContent = label;
    metric.appendChild(metricLabel);

    const metricValue = document.createElement("span");
    metricValue.textContent = value;
    metric.appendChild(metricValue);

    return metric;
}

function changeDisplayImage(asset) {
    const newCvs = document.getElementById("canvas");
    const ctx = newCvs.getContext("2d");
    const modalImg = document.getElementById("modalImg");

    ctx.clearRect(0, 0, newCvs.width, newCvs.height);
    if (asset.img.complete && asset.img.naturalWidth) {
        ctx.drawImage(asset.img, 0, 0, newCvs.width, newCvs.height);
    }

    document.getElementById("modalID").textContent = asset.id;
    document.getElementById("modalFileName").textContent = asset.fileName;
    document.getElementById("modalFileDesc").value = asset.fileDesc;
    document.getElementById("modalTags").value = listToString(asset.tags);
    modalImg.src = asset.img.src;
    modalImg.alt = asset.fileName + " preview";
}

function buildAssetCard(asset) {
    const card = document.createElement("article");
    card.className = "item asset-card";
    card.id = asset.id.toString();

    const header = document.createElement("div");
    header.className = "asset-card-header";

    const titleWrap = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = asset.fileName;
    const type = document.createElement("p");
    type.className = "asset-type";
    type.textContent = getAssetTypeLabel(asset.fileType);
    titleWrap.appendChild(title);
    titleWrap.appendChild(type);

    const preview = document.createElement("img");
    preview.className = "asset-thumbnail";
    preview.src = asset.img.src;
    preview.alt = asset.fileName + " preview";

    header.appendChild(titleWrap);
    card.appendChild(header);
    card.appendChild(preview);

    const assetMeta = document.createElement("div");
    assetMeta.className = "asset-meta";
    assetMeta.appendChild(createAssetMetric("File Size", storageFormat(asset.fileSize)));
    assetMeta.appendChild(createAssetMetric("Date Created", asset.createdOn.toLocaleString()));
    card.appendChild(assetMeta);

    const description = document.createElement("p");
    description.className = "asset-description";
    description.textContent = asset.fileDesc || "No description provided yet.";
    card.appendChild(description);

    const tagRow = document.createElement("div");
    tagRow.className = "asset-tags";

    if (asset.tags.length) {
        asset.tags.forEach(function(tagValue) {
            const tag = document.createElement("span");
            tag.className = "asset-pill";
            tag.textContent = tagValue;
            tagRow.appendChild(tag);
        });
    } else {
        const tag = document.createElement("span");
        tag.className = "asset-pill";
        tag.textContent = "No tags";
        tagRow.appendChild(tag);
    }

    card.appendChild(tagRow);

    const actions = document.createElement("div");
    actions.className = "asset-actions";

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit Asset";
    editButton.addEventListener("click", function() {
        changeDisplayImage(asset);
        document.getElementById("myModal").style.display = "block";
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "secondary-action";
    deleteButton.textContent = "Delete Asset";
    deleteButton.addEventListener("click", function() {
        assets = assets.filter(function(existingAsset) {
            return existingAsset.id !== asset.id;
        });
        updateVisuals();
        showStatus("Removed " + asset.fileName + " from the library.", "info");
    });

    actions.appendChild(editButton);
    actions.appendChild(deleteButton);
    card.appendChild(actions);

    return card;
}

function renderEmptyState() {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";
    emptyState.innerHTML = "<h3>No assets match the current view.</h3><p>Adjust your filters, add a new upload, or use quick create to seed the library.</p>";
    gamer.appendChild(emptyState);
}

function updateToolbar(filteredAssets) {
    var tags = 0;
    var storageUsed = 0;

    filteredAssets.forEach(function(asset) {
        tags += asset.tags.length;
        storageUsed += asset.fileSize;
    });

    document.getElementById("average").textContent = filteredAssets.length ? Math.round(tags * 100 / filteredAssets.length) / 100 : 0;
    document.getElementById("numberOfDocuments").textContent = filteredAssets.length;
    document.getElementById("storageUsed").textContent = storageFormat(storageUsed);
}

function updateVisuals() {
    gamer.innerHTML = "";

    sortAssets(assets);
    var filteredAssets = getFilteredAssets();

    if (!filteredAssets.length) {
        renderEmptyState();
    } else {
        filteredAssets.forEach(function(asset) {
            gamer.appendChild(buildAssetCard(asset));
        });
    }

    updateToolbar(filteredAssets);
    if (typeof onValueChange === "function") {
        onValueChange();
    }
}

saveButton.addEventListener("click", function() {
    var assetId = Number(document.getElementById("modalID").textContent);
    var assetIndex = assets.findIndex(function(asset) {
        return asset.id === assetId;
    });

    if (assetIndex === -1) {
        return;
    }

    assets[assetIndex].fileDesc = document.getElementById("modalFileDesc").value.trim();
    assets[assetIndex].tags = stringToList(document.getElementById("modalTags").value);
    updateVisuals();
    document.getElementById("myModal").style.display = "none";
    showStatus("Updated " + assets[assetIndex].fileName + ".", "success");
});

function appendUniqueTags(asset, newTags) {
    newTags.forEach(function(tagValue) {
        if (!asset.tags.includes(tagValue)) {
            asset.tags.push(tagValue);
        }
    });
}

function autoTag(asset) {
    if (asset.fileName === "Projector_1.png") {
        appendUniqueTags(asset, ["Projector", "Camera", "Epson", "Black"]);
    }

    if (asset.fileName === "Projector_2.jpg") {
        appendUniqueTags(asset, ["Projector", "Movie Projector", "High Definition", "DVD", "White"]);
    }

    if (asset.fileName === "Lens.png") {
        appendUniqueTags(asset, ["Projector Lens", "Short throw"]);
    }

    if (asset.fileType.startsWith("video/")) {
        appendUniqueTags(asset, ["Speed Highway", "Speed", "Moveable boxes", "80", "Coffee", "Blast Off!", "Ring", "Boost", "Enter", "Chaospace", "Tikal", "Radio", "Exit"]);
    }

    if (asset.fileName.includes("CS490")) {
        appendUniqueTags(asset, ["CS490", "Design Document", "Digital Asset Management", "AI", "Source of Truth", "Database"]);
    }

    if (asset.fileName.includes("Social_Media")) {
        appendUniqueTags(asset, ["Social Media", "Marketing Plan", "Instagram", "Facebook", "Strategy"]);
    }

    if (asset.fileName.includes("Group_Collab")) {
        appendUniqueTags(asset, ["CampusCollab", "Ice-breaker", "Events"]);
    }
}

function addTagForSearch() {
    const value = normalizeTag(tagSearch.value);

    if (!value || hasTag(tagsInSearchBar, value)) {
        tagSearch.value = "";
        return;
    }

    tagsInSearchBar.push(value);
    tagSearch.value = "";
    renderSearchTags();
    updateVisuals();
}

function addTagToCreateBar() {
    const value = normalizeTag(tagInput.value);

    if (!value || hasTag(tagsInCreateBar, value)) {
        tagInput.value = "";
        return;
    }

    tagsInCreateBar.push(value);
    tagInput.value = "";
    renderCreateTags();
}

tagSearch.addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        addTagForSearch();
    }
});

tagInput.addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        addTagToCreateBar();
    }
});

quickCreateField.addEventListener("keyup", function(event) {
    if (event.key === "Enter") {
        quickCreate(quickCreateField.value);
    }
});

function quickCreate(prompt) {
    const normalizedPrompt = prompt.trim().toLowerCase();
    var img = new Image();
    var name = "";
    var size = -1;
    var desc = "";
    var tags = [];

    if (!normalizedPrompt) {
        showStatus("Enter a prompt to generate a sample asset.", "error");
        return;
    }

    if (normalizedPrompt.includes("doge")) {
        img.src = "https://cdn.i-scmp.com/sites/default/files/styles/wide_landscape/public/d8/video/thumbnail/2023/08/21/Clean_0.jpg?itok=PY9WAyjc";
        name = "doge.png";
        size = 42069;
        desc = "A sample meme image for testing DAM flows.";
        tags = ["Doge", "Dog", "Funny", "Meme"];
    } else if (normalizedPrompt.includes("megamind") && normalizedPrompt.includes("doom")) {
        img.src = megamindDoom;
        name = "Megamind_2.png";
        size = 70421;
        desc = "A themed sample asset generated from a quick create prompt.";
        tags = ["Megamind 2", "Doom Syndicate", "Sequel"];
    } else if (normalizedPrompt.includes("megamind")) {
        img.src = megamind;
        name = "Megamind.png";
        size = 69420;
        desc = "A sample still image for experimenting with metadata.";
        tags = ["Megamind", "Peak", "Underrated"];
    } else {
        showStatus("No sample matches that prompt yet. Try doge, megamind, or megamind doom.", "error");
        return;
    }

    quickCreateField.value = "";
    assets.push(new Asset(name, img, size, desc, tags, new Date(), id, "image/png"));
    id++;
    updateVisuals();
    showStatus("Generated sample asset " + name + ".", "success");
}

function addAsset(file, img, date) {
    var asset = new Asset(
        file.name,
        img,
        file.size,
        document.getElementById("fileDesc").value.trim(),
        tagsInCreateBar.slice(),
        date,
        id,
        file.type
    );

    if (document.getElementById("autoTag").checked) {
        autoTag(asset);
    }

    assets.push(asset);
    id++;
    updateVisuals();
    clearCreateForm();
    showStatus("Uploaded " + file.name + " to the DAM.", "success");
}

function createFallbackPreview(file) {
    // Use a generated preview so non-image assets still have a recognizable thumbnail.
    const svg = encodeURIComponent(
        "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='160' viewBox='0 0 240 160'>"
        + "<rect width='240' height='160' rx='20' fill='#eef3ff'/>"
        + "<text x='120' y='74' text-anchor='middle' font-family='Segoe UI' font-size='18' fill='#3657ff'>"
        + getAssetTypeLabel(file.type)
        + "</text>"
        + "<text x='120' y='100' text-anchor='middle' font-family='Segoe UI' font-size='14' fill='#5b6475'>"
        + storageFormat(file.size)
        + "</text>"
        + "</svg>"
    );

    return "data:image/svg+xml;charset=UTF-8," + svg;
}

function getDocumentPreviewSource(file) {
    if (file.name.includes("Social_Media")) {
        return CS490;
    }

    if (file.name.includes("Group_Collab")) {
        return CS449;
    }

    return createFallbackPreview(file);
}

function handleUpload(currentUploadFile) {
    var img = new Image();
    const currentTime = new Date();

    if (currentUploadFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = function(event) {
            img.src = event.target.result;
        };
        reader.readAsDataURL(currentUploadFile);
        img.onload = function() {
            addAsset(currentUploadFile, img, currentTime);
        };
        return;
    }

    if (currentUploadFile.type.startsWith("video/")) {
        img.src = sonicThumbnail;
        addAsset(currentUploadFile, img, currentTime);
        return;
    }

    img.src = getDocumentPreviewSource(currentUploadFile);
    addAsset(currentUploadFile, img, currentTime);
}

fileInput.addEventListener("change", function() {
    const selectedFile = fileInput.files[0];

    if (!selectedFile) {
        previewPanel.textContent = "Select a file to preview it before uploading.";
        return;
    }

    if (selectedFile.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = function(event) {
            renderPreviewMessage(selectedFile, event.target.result);
        };
        reader.readAsDataURL(selectedFile);
        return;
    }

    renderPreviewMessage(selectedFile, createFallbackPreview(selectedFile));
});

uploadToDAM.addEventListener("click", function() {
    const files = fileInput.files;
    currentFile = files[0];

    if (!currentFile) {
        showStatus("Choose a file before uploading.", "error");
        return;
    }

    handleUpload(currentFile);
});

quickCreateButton.addEventListener("click", function() {
    quickCreate(quickCreateField.value);
});

previewPanel.textContent = "Select a file to preview it before uploading.";
renderSearchTags();
renderCreateTags();
updateVisuals();
