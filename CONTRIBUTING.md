# Contributing

Issues and pull requests are welcome. For substantial changes, open an issue first to discuss the intended behavior and scope.

1. Fork the repository and create a topic branch.
2. Install Node.js 24 and pnpm 11.25.0, then run `pnpm install --frozen-lockfile`.
3. Add tests for changed behavior. Keep analysis rules in `packages/core` where possible.
4. Run `pnpm build`, `pnpm typecheck` and `pnpm test`.
5. Open a pull request describing the change and the checks you ran.

Use clear names, keep changes focused and update documentation when behavior changes. Contributions are distributed under the repository's MIT license.
