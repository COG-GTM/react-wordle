# Review Guidelines

- When a transitive dependency's parent semver range already permits the patched version, update only package-lock.json and leave package.json unchanged; add a package.json overrides entry only when the parent range excludes the fixed version.
- Any package.json overrides entry targeting one of react-scripts@5.0.1's 47 direct dependencies must be nested under "overrides": { "react-scripts": { ... } }, never placed at the top level of overrides.
- Before patching a transitive package, inspect all installed copies (`npm ls <pkg>`) and target only the vulnerable major line (using a range-qualified key such as "pkg@^1" if adding an override) so unaffected major versions under other parents are not overwritten.
- Preserve "lockfileVersion": 2 in package-lock.json and update both the "packages" entry and the matching legacy "dependencies" entry with identical version, resolved URL, and integrity hash, without churning unrelated packages.
- Run `npm ci`, lockfile updates, test runs, and builds on Node 22 rather than Node 20 or older.
- Every vulnerability fix touching package.json or package-lock.json must be verified with `npm run build` — and with `npm start` (HTTP 200 check) whenever the patched package sits under webpack-dev-server or dev-server tooling — in addition to `npm run check` and `CI=true npm run test:coverage`.
- Do not move react-scripts or @testing-library/* from dependencies to devDependencies to silence `npm audit --omit=dev`; instead, document in the PR whether the vulnerable package is bundled into build/ or restricted to build/dev-server tooling.
- Whenever a vulnerability fix modifies files under src/, run `npm run check` (or `npm run fix`) and `CI=true npm run test:coverage` before pushing.
- Keep vulnerability fixes self-contained within COG-GTM/react-wordle (no coupled downstream repos require updates) and verify `npm audit` removes the target advisory without introducing any new advisories.
- When a vulnerability fix touches .github/workflows/*.yml, pin any added or updated action to a full 40-character commit SHA (with version comment) and pass secrets only in step-level env rather than job-level env.
