# Digital-Asset-Management-System
This is a system that allows a user to upload, tag, and retrieve files easily.

## Setup

1. Install dependencies: `npm install`
2. Start the app server: `npm start`
3. Open `http://localhost:3000`

## Development Guidance

- Repository development practices for HTML, CSS, and JavaScript are documented in `MCP.md`.
- Keep `README.md` updated whenever features, structure, or workflow expectations change.

## Front-End Architecture

- The browser entry points are `scripts/app.js`, `scripts/settingsPage.js`, `scripts/pricingPlansPage.js`, and `scripts/signinPage.js`.
- Shared page styling lives in `styles/secondaryPages.css`.
- The main dashboard now uses a tab strip for DAM, Content Workflow, and Analytics to keep each workspace focused and reduce vertical clutter.
- Each tab is a separate workspace panel, and the active panel is shown while the others stay hidden.

## SQLite Persistence

- `server.js` serves the static app and provides `/api/assets` endpoints backed by SQLite.
- The SQLite database file is `data/dam-assets.sqlite`.
- DAM assets are loaded from SQLite on initial page load.
- Asset create, update, and delete actions persist directly to SQLite.

## Maintenance Expectations

- Add comments above functions when their purpose, side effects, or assumptions are not immediately obvious.
- Keep major responsibilities separated across files instead of growing one large script.
- Update this README whenever architecture, file layout, or workflow expectations change.
