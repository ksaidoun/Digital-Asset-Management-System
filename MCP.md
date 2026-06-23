# MCP: HTML, CSS, and JavaScript Site Development Best Practices

This file defines the preferred development practices for this repository when building and maintaining front-end experiences with **HTML**, **CSS**, and **JavaScript**.

## 1. Core Principles

- Prioritize **readability, maintainability, accessibility, and separation of concerns**.
- Keep markup, styling, and behavior logically separated:
  - **HTML** for structure and semantics
  - **CSS** for presentation and layout
  - **JavaScript** for interaction and behavior
- Prefer small, focused files and reusable components over large monolithic files.
- Refactor when code becomes difficult to read, test, or extend.

## 2. Project Structure

- Separate responsibilities into dedicated files whenever practical.
- Keep different classes, modules, or major feature areas in **different files** as appropriate.
- Suggested structure for front-end projects:

```text
/
|-- index.html
|-- styles/
|   |-- base.css
|   |-- layout.css
|   |-- components.css
|-- scripts/
|   |-- app.js
|   |-- services/
|   |-- components/
|   |-- models/
|   |-- views/
|-- assets/
|   |-- images/
|   |-- icons/
|-- README.md
```

- Avoid placing unrelated logic in the same file.
- Shared utilities should live in reusable helper or service files.

## 3. HTML Best Practices

- Use semantic elements such as `header`, `main`, `section`, `article`, `nav`, `aside`, `footer`, `button`, and `form`.
- Prefer accessible markup:
  - Use proper heading order
  - Associate `label` elements with form controls
  - Provide meaningful `alt` text for images
  - Use buttons for actions and anchors for navigation
- Keep HTML clean and avoid excessive inline styles.
- Minimize inline event handlers like `onclick`; prefer JavaScript event listeners when possible.

## 4. CSS Best Practices

- Organize CSS by purpose:
  - base/reset styles
  - layout
  - components
  - utilities
- Use consistent naming conventions for classes.
- Avoid deeply nested selectors and overly specific rules.
- Prefer reusable component classes over one-off styling.
- Design responsively from the start.
- Keep spacing, colors, border radii, and typography consistent through reusable tokens or variables where possible.

## 5. JavaScript Best Practices

- Keep functions focused on a **single responsibility**.
- Prefer descriptive names for variables, functions, and classes.
- Avoid duplicating logic; extract helpers when reuse appears.
- Use modules or separate files for distinct responsibilities.
- Keep DOM manipulation organized and avoid scattering selectors and event logic throughout the codebase.
- Validate inputs and handle errors clearly instead of failing silently.
- Prefer predictable state updates over ad hoc mutations spread across many functions.

## 6. Comments and Documentation Inside Code

- Comments should explain **why** something exists or **what a function is responsible for**, not restate obvious code.
- Add comments above functions when their purpose may not be immediately clear.
- Good function comments should explain:
  - the purpose of the function
  - important inputs
  - important outputs or side effects
  - notable assumptions or constraints
- Example:

```js
// Builds the visible asset cards from the filtered asset list and refreshes dashboard metrics.
function updateVisuals() {
    // ...
}
```

- Avoid cluttering the code with unnecessary comments on trivial lines.
- When logic is complex, add a short targeted comment before that block.

## 7. Architecture Guidance: MVC / MVVM

- For non-trivial front-end projects, follow a structured pattern such as **MVC** or **MVVM**.

### MVC

- **Model**: data structures, business rules, API/data access
- **View**: rendered UI and presentational output
- **Controller**: input handling and coordination between model and view

Use MVC when:
- the UI has multiple user actions
- data updates affect multiple areas
- logic is growing beyond simple DOM scripting

### MVVM

- **Model**: domain data and business logic
- **View**: visible UI
- **ViewModel**: state and UI-facing transformation logic

Use MVVM when:
- the app has a lot of UI state
- the interface reacts frequently to data changes
- the codebase benefits from clearer UI state management

### Practical Rule

- Small pages may start simply.
- As complexity grows, move toward MVC or MVVM instead of leaving all logic in one script file.
- Do not mix rendering, state management, and business logic in a single large function when a structured pattern would make the code clearer.

## 8. File and Class Separation

- Keep each class in its own file when the class has meaningful behavior or is reused.
- Group related classes in the same folder, not necessarily the same file.
- Separate:
  - data models
  - UI rendering logic
  - event handling
  - services/utilities
- If a file becomes hard to scan, split it into smaller modules.

## 9. README Expectations

- The **README must always be maintained and updated** after each query or meaningful change request.
- Update the README whenever:
  - features are added or removed
  - setup instructions change
  - file structure changes significantly
  - workflows, architecture, or usage expectations change
- The README should remain a reliable entry point for:
  - project purpose
  - setup instructions
  - usage
  - architecture overview
  - key conventions

## 10. UX and Maintainability Expectations

- Build interfaces that are easy to understand on first use.
- Favor clear labels, strong visual hierarchy, responsive layout, and accessible interaction states.
- Keep user feedback visible for important actions such as upload, save, delete, and validation errors.
- Prefer scalable solutions over quick patches that make later maintenance harder.

## 11. Preferred Standard for This Repository

- Use semantic HTML.
- Keep CSS modular and reusable.
- Keep JavaScript organized by responsibility.
- Add concise comments above functions when they need explanation.
- Separate classes and major logic into different files where appropriate.
- Maintain and update `README.md` after each meaningful request or repository change.
- Move toward MVC or MVVM structure as the application grows.
