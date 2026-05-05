# Repository Guidelines

## Project Structure & Module Organization

This is a Node.js ES module project for a browser-based LOTR Confrontation prototype. `server.mjs` serves the app, manages in-memory rooms, and handles multiplayer synchronization. Browser assets live in `public/`: `index.html` is the page shell, `client.js` controls UI and networking, `game.mjs` contains the shared rules engine, `i18n.mjs` contains localization data, and `styles.css` contains visual styling. Tests live in `test/`, currently as `test/game.test.mjs`. `confdeluxerules.pdf` is a rules reference asset; avoid editing it unless the source document changes.

## Build, Test, and Development Commands

- `npm start`: runs `node server.mjs` and serves the app at `http://localhost:5173/`.
- `npm test`: runs `node test/game.test.mjs`, covering the shared rules engine.
- `node --check server.mjs`: validates server syntax without running it.
- `node --check public/client.js` and `node --check public/i18n.mjs`: quick syntax checks for browser modules.

There is no separate build step or bundler. Keep code runnable directly in Node or the browser.

## Coding Style & Naming Conventions

Use modern JavaScript ES modules with explicit imports and exports. Follow the existing two-space indentation, semicolon-terminated statements, and double-quoted strings. Use `camelCase` for functions, variables, actions, and object keys such as `setSpecialSelection` or `randomizeSetupPieces`. Use uppercase constant objects for shared enums such as `SIDES` and `REGIONS`. Keep rule logic in `public/game.mjs`; UI-only behavior belongs in `public/client.js`.

## Testing Guidelines

The test suite uses Node's built-in `node:assert/strict`; no external framework is installed. Add focused scenarios to `test/game.test.mjs` when changing movement, setup, battle resolution, card behavior, private views, or room-visible state. Prefer deterministic setup helpers; if randomness is required, stub `Math.random` and restore it in `finally`. Run `npm test` before submitting changes.

## Commit & Pull Request Guidelines

Git history uses short, imperative messages with occasional lightweight prefixes, for example `feat:all the main work completed for classic game` and `setup function completed`. Keep commits scoped and write concise subjects such as `fix: block invalid setup placement`.

Pull requests should include a brief summary, test results (`npm test`, relevant `node --check` commands), and screenshots or short screen recordings for UI changes. Mention any rule interpretation changes and link the issue or rule reference when available.

## Agent-Specific Instructions

Avoid unrelated rewrites in this compact codebase. Preserve browser compatibility without adding build tooling unless explicitly requested. When changing multiplayer behavior, review both `server.mjs` and `public/client.js` because room state and UI polling are coupled.
