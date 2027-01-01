---
name: tanstack-solid-store
description: Use TanStack Solid Store (@tanstack/solid-store) for reactive external stores in this Solid 2 app. Project-local guide derived from the official Solid docs and package declarations because @tanstack/solid-store@0.11.3 ships no bundled skill. Covers createStore, createAtom, useSelector, useAtom, selectors, and store context.
---

# TanStack Solid Store (project-local guide)

> **Status (Solid 2 blocker):** `@tanstack/solid-store@0.11.3` is installed but its Solid bindings import Solid 1 runtime APIs (`createComponent` from `solid-js/web`, `createComputed`, etc.), so **do not import `@tanstack/solid-store` directly in this Solid 2 app**. The framework-agnostic core `@tanstack/store` is installed transitively and can be adapted; for UI state prefer Solid 2 `createSignal` / `createStore` unless you explicitly need TanStack Store.
>
> This guide describes the upstream adapter API from the official docs (`https://tanstack.com/store/latest/docs/framework/solid/quick-start.md`) and published declarations. Treat it as reference for adapting core `@tanstack/store`; translate Solid 1 idioms to the Solid 2 rules in `AGENTS.md` (`onSettled`, `<Context value>`, no `solid-js/web` subpath, no `solid-js/store`).

## What this package is

TanStack Store is a framework-agnostic store/atom library with a Solid adapter. `@tanstack/solid-store` re-exports everything from `@tanstack/store` (`createStore`, `createAtom`, `createAsyncAtom`, `batch`, `shallow`, `compareDeep`, ...) plus Solid bindings (`useSelector`, `useAtom`, `createStoreContext`). It is **not** Solid's `createStore` from `solid-js`; do not confuse the two or mix their update styles.

Use it for shared reactive app/UI state when that is what the user asks for. Keep the user's IndexedDB persistence and crypto domain logic in user-owned modules; do not move business logic into store files.

## Store basics

```ts
import { createStore, useSelector } from "@tanstack/solid-store";

// May live outside a component (module scope).
export const vaultUiStore = createStore({
  sidebarOpen: true,
  selectedId: null as string | null,
});

export function SidebarToggle() {
  const sidebarOpen = useSelector(vaultUiStore, (state) => state.sidebarOpen);

  return (
    <button
      type="button"
      onClick={() =>
        vaultUiStore.setState((prev) => ({
          ...prev,
          sidebarOpen: !prev.sidebarOpen,
        }))
      }
    >
      {sidebarOpen() ? "Hide" : "Show"} sidebar
    </button>
  );
}
```

- `createStore(initialValue)` / `createStore(initialValue, actionsFactory)` creates a writable `Store`; `createStore(getter)` creates a readonly derived store.
- Read snapshots with `store.state` / `store.get()`; update with `store.setState((prev) => next)`. The updater must return the next state (spread or otherwise preserve untouched fields).
- Actions can be attached with the actions factory if that improves ergonomics; keep writes centralized and explicit.

## Atoms and hooks

- `createAtom(initialValue)` returns a writable atom with `.get()`, `.set(valueOrUpdater)`, `.subscribe()`. `createAtom(() => value)` is a readonly derived atom. `createAsyncAtom` handles async values.
- `useSelector(source, selector?)` returns a Solid **accessor** for the selected slice; omit the selector to subscribe to the whole value. Pass `{ compare }` as the third argument when a custom equality is needed. `useStore` is a deprecated alias of `useSelector` — use `useSelector` for new code.
- `useAtom(atom)` returns `[accessor, atom.set]` for components that read and update the same atom.
- Call `useSelector` / `useAtom` at the top level of a component (they are Solid functions using Solid's reactive owner); read the returned accessor inside JSX, memos, or effects. Do not read it once into a plain variable or destructure props.
- Keep selector functions pure and return narrow slices (primitives or stable references) so unrelated updates do not re-render consumers. Pick a source or selector inside the component; avoid creating a new store on every render unless that is intentional.

```tsx
import { createAtom, useAtom } from "@tanstack/solid-store";

export const searchAtom = createAtom("");

export function SearchBox() {
  const [query, setQuery] = useAtom(searchAtom);
  return (
    <input
      value={query()}
      onInput={(e) => setQuery(e.currentTarget.value)}
      placeholder="Search vault"
    />
  );
}
```

## Sharing via context

`createStoreContext<T>()` returns `{ StoreProvider, useStoreContext }`. Wrap a subtree with `<StoreProvider value={...}>` and destructure the contextual stores/atoms in a child; provide a stable object (avoid a fresh object literal each render unless that is the intent). Context only transports the bundle — consumers still use `useSelector` / `useAtom` to subscribe.

## Docs

- Overview: https://tanstack.com/store/latest/docs/overview.md
- Solid quick start: https://tanstack.com/store/latest/docs/framework/solid/quick-start.md
- Package declarations after install: `node_modules/@tanstack/solid-store/dist/index.d.ts`, `useSelector.d.ts`, `useAtom.d.ts`, `createStoreContext.d.ts`; core `@tanstack/store` types for `Store`/`Atom`.
