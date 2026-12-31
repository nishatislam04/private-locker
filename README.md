# my-lockers

A small **secure vault** app — built as a playground to learn **SolidJS 2** and tinker with **client-side security** in the browser.

Everything runs fully client-side: no backend, no server, no auth service. Secrets are stored locally in **IndexedDB** using the [`idb`](https://github.com/jakearchibald/idb) package. The security part is experimental and for learning only.

> ⚠️ This is a learning project. Do **not** store real secrets in it.

## what this project is about

- **Learn SolidJS 2**
- **Tinker with client-side security**
- **Ship a real feature set**

## stack

- **SolidJS 2** (`solid-js` + `@solidjs/web`) with `@solidjs/vite-plugin`
- **Vite** — local dev server and bundler
- **Bun** — runtime and package manager
- **Tailwind CSS 4** via `@tailwindcss/vite`
- **IndexedDB** via `idb` for local persistence
- **AshlarUI** components (via the `@ashlar` shadcn registry) built on `@kobalte/core`, with `@lucide/solid`, `class-variance-authority`, `motion`, `tw-animate-css`
- **Checks**: Bun toolchain — `bun fmt`, `bun lint`, `bun run typecheck` (`bun check`), `bun run verify`

## getting started

```bash
bun install
bun run dev
```

## app url

http://localhost:5173

## for AI agents

- [`AGENTS.md`](./AGENTS.md) — the working agreement: the user writes business logic; AI owns UI, design and motion. Includes SolidJS 2 rules, AshlarUI tokens/motion, verification workflow and project pointers.
- `.agents/skills/` — on-demand skills for SolidJS 2, AshlarUI and TanStack (loaded automatically by Zed Agent and OpenCode).
- `.zed/settings.json` — project-local MCP servers (shadcn, Context7, Chrome DevTools) and the Bun formatter.
