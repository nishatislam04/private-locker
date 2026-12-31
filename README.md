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
- UI building blocks: `@kobalte/core`, `@lucide/solid`, `class-variance-authority`, `motion`, `tw-animate-css`
- Linting: `oxlint`

## getting started

```bash
bun install
bun run dev
```

## app url

http://localhost:5173
