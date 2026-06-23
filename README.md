# Digital-Asset-Management-System
This is a system that allows a user to upload, tag, and retrieve files easily.

## Development Guidance

- Repository development practices for HTML, CSS, and JavaScript are documented in `MCP.md`.
- Keep `README.md` updated whenever features, structure, or workflow expectations change.

## Front-End Architecture

- The browser-safe entry points are `scripts/app.js`, `scripts/settingsPage.js`, `scripts/pricingPlansPage.js`, and `scripts/signinPage.js`.
- Shared page styling lives in `styles/secondaryPages.css`.
- The main dashboard now uses a tab strip for DAM, Content Workflow, and Analytics to keep each workspace focused and reduce vertical clutter.
- Each tab is a separate workspace panel, and the active panel is shown while the others stay hidden.

## Maintenance Expectations

- Add comments above functions when their purpose, side effects, or assumptions are not immediately obvious.
- Keep major responsibilities separated across files instead of growing one large script.
- Update this README whenever architecture, file layout, or workflow expectations change.
