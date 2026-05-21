# Repository Guidelines

## Project Structure & Module Organization

This repository contains the PaperPlot Agent design draft and an Electron app scaffold:

- `PaperPlot_Agent_PRODUCT_DESIGN.md` - product scope, MVP workflow, and architecture.
- `AGENTS.md` - contributor and agent-facing repository guide.
- `src/main/` for Electron services, R execution, file handling, and model orchestration.
- `src/preload/` for the typed IPC bridge.
- `src/renderer/` for React UI code.
- `tests/` for unit and integration tests.
- `fixtures/` for sample data, target images, and expected plot outputs.

Place generated plots and run logs under an ignored `runs/` or `outputs/` directory.

## Build, Test, and Development Commands

Use the conda `nodejs` environment for Node commands. Preferred binary: `/Users/johnny/miniforge3/envs/nodejs/bin/npm`.

- `npm run dev` - start the Electron development app.
- `npm run build` - type-check and compile a production bundle.
- `npm run typecheck` - run TypeScript checks without bundling.
- `npm test` - run Node's built-in test runner against TypeScript tests.
- `npm run lint` - currently aliases the type check.
- `rg --files` - list project files quickly.

Document new commands in `package.json` and update this file.

## Coding Style & Naming Conventions

Use TypeScript for application code and keep IPC contracts typed. Prefer `camelCase` for variables and functions, `PascalCase` for React components, and `kebab-case` for generated artifact filenames such as `plot-run-001.png`.

For generated or bundled R code, favor readable `ggplot2` pipelines, explicit input paths, and deterministic output filenames.

## Testing Guidelines

Add tests with the first code changes. Use focused unit tests for data inspection, prompt construction, IPC handlers, and R execution wrappers. Integration tests should exercise the MVP loop: sample CSV or TSV input, generated R script, execution result, and output existence checks.

Name tests after behavior, for example `runs-rscript-and-captures-stderr.test.ts`.

## Commit & Pull Request Guidelines

This is a newly initialized git repository, so no local commit convention exists yet. Use concise Conventional Commit-style messages until history defines a pattern, for example `docs: add contributor guide` or `feat: scaffold electron app`.

Pull requests should include a summary, affected modules, test results, and screenshots for UI changes. Link related issues or design sections when changing scope.

## Security & Configuration Tips

Never commit API keys, private local paths, uploaded research datasets, or generated outputs. Treat local R execution as privileged: validate file paths, isolate temporary working directories, and avoid exposing secrets in logs.
