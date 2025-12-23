Release checklist

1. Bump version in `package.json` and `CHANGELOG.md`.
2. Run `npm ci`.
3. Run `npm run typecheck` and fix issues.
4. Run `npm run lint` and `npm run format`.
5. Run `npm run test` and ensure tests pass.
6. Run `npm run build` and verify `dist` output.
7. Run `npm run analyze` optionally and inspect bundle.
8. Commit changes and push tags: `git tag vX.Y.Z && git push && git push --tags`.
9. Create release in GitHub and upload assets if needed.
10. Deploy via your chosen provider and run smoke tests.
