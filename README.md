# fig2Rcode

fig2Rcode is an early local-first desktop app for turning research data and a target figure into reproducible R plotting code. The current `0.1.0` release is an Electron + React + TypeScript scaffold with a typed IPC bridge and a starter runtime status panel.

## Status

This repository is at the early runtime stage. It does not yet generate or execute R plotting code, but the Electron main process can detect local `Rscript` availability and return version details through IPC.

## Tech Stack

- Electron main process for local runtime access
- React renderer for the desktop UI
- TypeScript across main, preload, renderer, and shared contracts
- electron-vite for development and production builds

## Development

Install dependencies and start the desktop app:

```bash
npm install
npm run dev
```

Useful commands:

```bash
npm run typecheck
npm run build
npm test
npm audit
```

## Repository Layout

- `src/main/` - Electron services and future R execution logic
- `src/preload/` - safe IPC bridge exposed to the renderer
- `src/renderer/` - React desktop interface
- `src/shared/` - shared TypeScript contracts
- `fixtures/` - future sample datasets and target figures
- `tests/` - future unit and integration tests

## License

MIT
