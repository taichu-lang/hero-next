# hero-next

UI components built with hero ui + next.js

## Setup

Run the following command to setup AGENTS.md of hero ui:

```bash
npx heroui-cli@latest agents-md --react --output AGENTS.md
```

## Peer dependency versions

`tailwindcss` and `tailwind-variants` are peer dependencies of `@heroui/react`, so every package in the app that uses `@heroui/react` (this one and its consumers) must resolve the **same** versions of them. Keep them in the monorepo `catalog` and reference them with `"catalog:"`; never pin a different version in one workspace.

If one workspace resolves a different `tailwindcss` (ex: `4.1.11` while the others use `4.3.5`), the package manager installs `@heroui/react` twice, once per peer set. The two copies share nothing at runtime: module-level state such as the toast queue is duplicated, so `toast.*` called from one copy is never rendered by the `<Toast.Provider />` of the other, and the toasts silently don't show. Context-based components can break the same way.

To check that there is a single copy, every workspace should point to the same directory:

```bash
for w in web app base-ui hero-next; do readlink -f $w/node_modules/@heroui/react; done
```

## Integration contract

The rules every consumer of this package must follow (no build step, styles owned by the app, versions aligned via `peerDependencies` + the root `catalog`) live in [`docs/integration.md`](docs/integration.md). It is imported by both `hero-next/CLAUDE.md` and the monorepo root `CLAUDE.md`, so it applies to `web`, `app` and `base-ui` too. Edit the rules there, not in either `CLAUDE.md`.
