# AGENTS.md

Instructions for AI coding agents working in this repository (`private-locker`, folder `my-lockers`).

Read this file before editing. Project skills live in `.agents/skills/` and are auto-discovered and loaded on demand by Zed Agent and OpenCode. Solid 2.0 also ships its own skills in `node_modules/solid-js/skills/`.

---

## 1. Learning contract: who owns what

This is a **learning project** for the user: they are learning **SolidJS 2**, **IndexedDB**, and **client-side security**. The app is a local-only secure vault (no backend, no auth service).

- **AI owns UI, design, and motion.** When asked for a screen, component, interaction, or visual change, build a modern, responsive, accessible, polished, animated UI end-to-end with SolidJS 2 + AshlarUI. Reuse existing project components/helpers, pick sensible layout and motion, check it in light/dark and at 390px, and run the checks. Do not hand the design work back to the user.
- **The user owns business logic.** Unless the user **explicitly asks** you to implement or change it, do **not** write or rewrite:
  - IndexedDB / storage persistence and schema (`idb`, `src/docs/storage/`),
  - cryptography, key derivation, encryption/decryption,
  - passphrase/lock/auth verification, lockout/rate limiting, session/auto-lock rules,
  - the secrets data model and other domain rules.
    For UI work, shape components around typed props, callbacks, and interfaces; keep the boundary obvious and tell the user what remains for them to implement. If a required contract is unclear, ask instead of inventing business rules or persisting data on their behalf.
- **When the user does ask for business-logic help or review**, keep it small, explicit, and explained for learning — do not silently replace their approach, change stored formats/crypto, or add dependencies. `idb@8.0.4` is installed for their storage work; don't swap the storage stack or add another library unless asked.
- **User-owned files — leave alone unless explicitly asked:**
  - `src/docs/**` (requirements, lock-screen notes, storage notes). Treat all Markdown under `src/docs/` as read-only reference.
  - Existing user edits and lint patches: `patches/`, `patchedDependencies`, and package/tooling edits.
  - Lint/format setup: `eslint.config.mjs`, `bunfig.toml`, `patches/*`, lint-related devDependencies. Do not change them to make a check pass.
  - Agent permissions/settings are deliberately permissive. Do not add permission restrictions or edit user/global agent settings.

### Product context

- Requirements and roadmap: `src/docs/requirements/full-requirements.md`
- Lock-screen progress notes: `src/docs/lock-screen/main.md`
- Storage notes: `src/docs/storage/indexedb-storage.md`
- Current feature UI: `src/components/lock-screen.tsx`, `src/components/vault-home/*`
- Shared UI components: `src/components/ui/*` (AshlarUI registry components + project components)
- Design tokens: `src/styles/ashlar/*`, imported from `src/styles.css` (Tailwind v4)
- Motion/presence helpers: `src/lib/motion.ts`, `src/lib/presence.ts`, `src/lib/glide.tsx`, `src/lib/drawer-motion.ts`

**Docs may contain legacy Solid 1 APIs.** For example, the requirements roadmap mentions `createResource` + `<Suspense>`, `<Index>`, `createEffect` timers, or `onMount`. Those notes are historical; this project is on Solid 2.0 and the rules below supersede them. Translate ideas to Solid 2 equivalents (`createMemo` async + `<Loading>`, `<For keyed={false}>`, `onSettled`, two-function `createEffect`, etc.).

---

## 2. SolidJS 2.0 (mandatory)

This project uses **Solid 2.0** (`solid-js` ^2.0.6, `@solidjs/web` ^2.0.6, `@solidjs/vite-plugin`) with `"jsxImportSource": "@solidjs/web"` in `tsconfig.json`.

Solid components run **once**; there is no re-render. Solid is **not React**, and 2.0 is **not 1.x** — both priors cause bugs. Before writing Solid code, read `node_modules/solid-js/CHEATSHEET.md` (especially its last section, "What changed from 1.x") or `.agents/skills/solid-2.0-cheatsheet/SKILL.md`. Trust the installed version's declarations and cheatsheet over memory.

### Rules that matter most

- **Props are read, never destructured:** read `props.name` inside JSX, a memo, or an effect. `function Comp({ name })` loses reactivity.
- **Pass values, not accessors:** `<Child count={count()} />`, not `<Child count={count} />`. (APIs designed for Solid, like `For`/`Show` children or `createEffect`'s compute, are exceptions; follow their docs.)
- **`createEffect(compute, apply)` takes two functions.** `compute` reads reactive values and returns a result; `apply` receives that result and performs side effects (and may return cleanup). One-argument `createEffect(fn)` is an error.
- **Stores are written through the draft:** `setStore(s => { s.user.name = "Ada"; })`. There are no path setters and no `produce`. Import `createStore` from `solid-js`, not `solid-js/store`.
- **Read reactive values inside JSX, a memo, an effect's compute, or a tracking scope** — never at the top of a component body. Flow callbacks (`<For>`, `<Show>`, `<Match>`) are owners, not tracking scopes: read their accessor arguments in JSX, not at the top. Hand hooks/adapters an accessor (`useThing(() => props.id)`); JSX props still take values.
- **Never write a signal or store from a memo, an effect's compute function, or a component body** (development throws). Write from event handlers, `onSettled`, or `action`.
- **Effects never compare results.** When compute re-runs, apply and the previous cleanup run again even if the new value is equal. When an effect must skip equal values, read a memo in the compute (`createMemo` compares with `===`).
- **Writes batch on a microtask.** `setX(1); x()` still returns the old value until the microtask or `flush()`. There is no `batch`; use `flush()` / `onFlush(() => ...)` when a write must land before or independently of other work in the same frame. In tests, `flush()` before asserting.
- **A write that starts async work holds the rest of that frame's writes.** Wrap a write that must land on its own in `onFlush(() => ...)` — not `queueMicrotask` / `setTimeout`.
- **Inputs are not strictly controlled.** `value={x()}` writes only when the binding re-runs, and any other dynamic attribute in the same template can re-run it. Keep typing in a draft signal (`onInput`), commit on `onChange`/submit; if a handler rejects input, also set `e.currentTarget.value = next`.
- **Event handler bindings evaluate once.** `onClick={cond() ? a : b}` binds once; choose inside a stable handler instead.
- **`<For>`:** default children receive the raw item and an index accessor; `keyed={false}` gives an item accessor and a plain number. `<Repeat>` gives a plain `i` number.
- **`on:`, `oncapture:`, `attr:`, `bool:`, `use:`, and `classList` on native elements are compile errors** in Solid 2. Use plain attributes, `onClick`/`onInput`, `ref={factory(args)}`, lowercase attributes (`tabindex`), and `class={{ active: isActive() }}` or `class={["base", { active: isActive() }]}`.
- **Never use `untrack` to silence `STRICT_READ_UNTRACKED`** — the value still goes stale. Move the read into a tracking scope or let an adapter read an accessor internally.

### Names that no longer exist in Solid 2

| Removed (1.x / React habit)                   | Use in this repo                                                                                           |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `solid-js/web`                                | `@solidjs/web`                                                                                             |
| `solid-js/store`                              | `solid-js`                                                                                                 |
| `jsxImportSource: "solid-js"`                 | `jsxImportSource: "@solidjs/web"`                                                                          |
| `Suspense` / `SuspenseList` / `ErrorBoundary` | `Loading` / `Reveal` / `Errored`                                                                           |
| `mergeProps` / `splitProps` / `unwrap`        | `merge` / `omit` / `snapshot`                                                                              |
| `onMount(fn)`                                 | `onSettled(() => { setup(); return cleanup; })`                                                            |
| `createResource` + `refetch()`                | async `createMemo` / `createStore(fn)` under `<Loading>`; `refresh(d)` (with `affects(d)` to read pending) |
| `createSelector`                              | `createProjection` (or `createStore(fn)`)                                                                  |
| `createComputed`                              | `createMemo` or a `createEffect` split into compute/apply                                                  |
| `batch(fn)`                                   | microtask batching; `flush()` to apply now                                                                 |
| `on(dep, fn)`                                 | compute half of `createEffect`                                                                             |
| `startTransition` / `useTransition`           | built-in transitions: `action(...)`, `isPending`, optimistic APIs                                          |
| `Index` / `indexArray` / `createMutable`      | `<For keyed={false}>` / `mapArray` / `createStore` with draft setters                                      |
| `onError` / `catchError`                      | `<Errored>` or the `error` option of `createEffect`                                                        |
| `classList` / `use:` directives               | `class={{ ... }}` / `ref={factory(args)}`                                                                  |
| `<Context.Provider value={...}>`              | `<Context value={...}>`                                                                                    |
| `equalFn` / `getListener`                     | `isEqual` / `getObserver`                                                                                  |
| `from(source)` / `observable`                 | `createMemo(() => from(source))`; push out with `createEffect`                                             |

### Primitives to reach for

- `createSignal(0)` / `createSignal(() => derived)` — plain or writable-derived value; read by calling it.
- `createMemo(() => ...)` — read-only derived value. Async `createMemo` returns a Promise until it lands.
- `createProjection(async () => ..., [], { key: "id" })` — keyed derived store from async work.
- `createOptimisticStore(() => source, initial)` / `createOptimistic` — optimistic state reverted when the transition settles.
- `action(function* (x) { write(); yield asyncWork(); refresh(source); })` — mutation coordinated with transitions; `affects(source)` marks pending; `latest(source)` peeks at the in-flight value.
- `isPending(() => source())` — true while a change is in flight.
- `<Loading on={key()}>`, `<Errored fallback={(err, reset) => ...}>`, `<Reveal>`, `<Repeat>`, `<For>` — async/error/sibling/range/keyed flow.
- `onSettled` for mount-time setup; `onCleanup` inside it throws (return cleanup from `onSettled`).

### Diagnostics and lint

- Development builds report structural mistakes as console warnings with a bracketed code such as `[REACTIVE_WRITE_IN_OWNED_SCOPE]`, `[STRICT_READ_UNTRACKED]`, or `[LOADING_ON_OUTSIDE_HOLD]`. **Every code is a defect.** Look it up in `.agents/skills/reactivity-diagnostics/SKILL.md` (also at `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md`) and fix the cause. Do not suppress the warning.
- `@solidjs/diagnostics` is not installed; use console diagnostics and browser testing.
- `eslint-plugin-solid/configs/v2-strict` is already wired into `eslint.config.mjs` alongside strict type-checked `typescript-eslint`. `bun lint` catches destructured props, single-argument effects, accessor-as-prop, store mutation outside setters, and other Solid 2 mistakes. Fix code; do not edit lint config.

### Solid skills

- `.agents/skills/solid-2.0/SKILL.md` — primer: run-once model, reads/writes, 1.x → 2.0 table.
- `.agents/skills/solid-2.0-cheatsheet/SKILL.md` — complete one-page API reference (same content as `node_modules/solid-js/CHEATSHEET.md`).
- `.agents/skills/reactivity-diagnostics/SKILL.md` — one section per diagnostic code and its repair.
- No SSR/server components here (Vite SPA); skip `"use server"` guidance.
- Docs: <https://docs.solidjs.com/llms.txt> (append `.md` to any docs page for Markdown).

---

## 3. UI, design, and motion (AshlarUI)

AshlarUI is the house design system: Solid 2.0 components on Kobalte, Tailwind v4 tokens, motion rules, and a shadcn registry. Read `.agents/skills/ashlar-ui/SKILL.md` (component conventions, tokens, Kobalte boundary, async pitfalls) and `.agents/skills/ashlar-design/SKILL.md` (screens, density, colour, motion, review checklist) before UI work. References live in `.agents/skills/ashlar-design/references/{motion,blocks,pages}.md`.

### Components and the registry

- Existing components live in `src/components/ui/` and must be reused where they fit. Never build a lookalike of a component that already exists.
- For a missing official component, install it from the AshlarUI registry instead of hand-writing it:
  - Search/list: `bunx shadcn@latest search @ashlar --limit 20`
  - Add: `bunx shadcn@latest add @ashlar/<name>` (or use the `shadcn` MCP server)
  - Docs: <https://ashlarui.com/llms.txt> and `https://ashlarui.com/docs/<name>.md`
  - Registry URL pattern: `https://ashlarui.com/r/<name>.json` (already configured as `@ashlar` in `components.json`)
- Use `bunx`, never `npx` (PowerShell blocks `npx.ps1`).
- `components.json` is official generated output (`shadcn init`) and already has the `@ashlar` registry. **Do not hand-edit it and do not rerun `shadcn init`** — init tries to install React dependencies (`react-aria-components`, `lucide-react`, etc.) that do not belong here and can overwrite the config. For the same reason do not run `shadcn mcp init --client opencode`; MCP is already configured in `.zed/settings.json`.
- After adding a component, keep it inside the token system and follow the existing project conventions. Do not add React dependencies or React bindings.

### Design tokens and look

Colours come **only** from theme tokens (`src/styles/ashlar/*`); `strict-tokens` removes Tailwind's default palette, so classes like `bg-zinc-100` or `text-green-600` produce nothing.

| Role      | Use                                                                                                                                                                                 |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Surfaces  | `bg-background`, `bg-card`, `bg-popover` (opaque; anything floating or holding content)                                                                                             |
| Fills     | `bg-secondary`, `bg-muted`, `bg-accent`, `bg-fill-active` (translucent hover/selected/track)                                                                                        |
| Solids    | `bg-primary text-primary-foreground`, hover `bg-primary-hover`, press `bg-primary-active` (never `/90`)                                                                             |
| Text      | `text-foreground`, `text-muted-foreground`; coloured text on a light ground uses `-text` roles (`text-destructive-text`)                                                            |
| Status    | `success`, `warning`, `destructive`, `info`, each with `-subtle` and `-text`                                                                                                        |
| Charts    | `var(--chart-1)` …                                                                                                                                                                  |
| Elevation | `shadow-raised` (cards/controls), `shadow-surface` (popovers/menus), `shadow-xl` (dialogs), `shadow-well` (fields/tracks), `shadow-chip` (keys). **Never border + shadow together** |
| Radius    | Containers `frame-*` with `frame-p-*`, children `rounded-inner`; controls `rounded-control` (`-md` at sm, `-sm` at xs)                                                              |
| Type      | UI text `text-ui` (13px), plus `text-ui-xs`, `text-ui-sm`, `text-ui-lg`                                                                                                             |
| Focus     | `focus-visible:ring-2 focus-visible:ring-ring`                                                                                                                                      |

Composition rules:

- **Neutral by default.** Selected/active states are neutral (`bg-fill-active text-foreground`, or a raised thumb), never accent-coloured text on an accent-tinted background. Colour carries status, data, or focus.
- **One raised layer.** Page/shell is the ground; cards sit on it with `shadow-raised`; never a raised card inside a raised card, never tinted tray-in-card. Separate inside a surface with space or `divide-border-subtle` hairlines.
- **Quiet numbers.** Totals/counts stay foreground or muted; colour lives in delta chips/status badges. Use `tabular-nums` for anything changing or aligning.
- **Desktop density.** 32px controls, 13px UI text, 4px grid, icon/label `gap-1.5`, groups `gap-2`, card padding `p-4`, sections `gap-6`. Two weights (`font-semibold` titles, `font-medium` labels/buttons, body normal); `tracking-tight` only from `text-xl` up. One left edge.
- **Fit the container, not the viewport.** Blocks and templates use container queries (`@container`, `@xl:`, `@4xl:`) so they work in a frame, sidebar, or full page. At 390px content stacks without horizontal page scroll; wide tables scroll inside their own frame.
- **Copy.** Descriptions are one plain sentence (~12 words) saying what the thing is for — no stacked adjectives or colon lists.
- **Light and dark both hold** contrast and visible-but-quiet hairlines.

### Component contracts and accessibility

- Follow Ashlar's public props: `value`/`defaultValue`/`onChange` (plain value, never an event; empty is `null`), `open`/`defaultOpen`/`onOpenChange`, `size` (`xs`/`sm`/`default`/`lg` = 24/28/32/36px; falls back to `ControlSizeContext`), `invalid`/`disabled`/`required`, `class` merged last with `cn()`, `aria-label` on the **interactive element** (not a wrapper), `labels` overrides, `name`, and `data-slot` parts.
- Wrap form controls in `<Field>` with `<FieldLabel>`, `<FieldDescription>`, `<FieldError>`; use `useFieldControl()` / `useField()` as the existing components do. When a Kobalte primitive sets `aria-labelledby` (e.g. Select), include `field.labelId` so the label still points correctly.
- **Kobalte is the behaviour layer and an implementation detail.** Don't leak Kobalte-only props (`as`, `validationState`, `selectionMode`, `minValue`, `isDateUnavailable`, etc.) into public Ashlar APIs; map them inside. Style with Kobalte state attributes (`data-expanded`, `data-selected`, …) only inside components. Don't mix in native `<dialog>` or the Popover API.
- Every interactive element has an accessible name and the real keyboard model (arrows, Home/End, Escape, Enter/Space); don't fight Kobalte. Focus is visible and returns somewhere sensible when a layer closes (note: non-modal Kobalte popovers don't restore focus automatically — move it back to the trigger if focus was inside). Disabled options stay in place with `aria-disabled` so layouts don't shift.
- Built-in words come from `LocaleProvider` (`src/components/ui/locale-provider.tsx`), never hardcoded English. Source of truth is `src/components/ui/locales/en.ts` (add a key to every locale file present). Read words with `useLabels("<namespace>", () => props.labels)`; format dates/numbers with `useFormatLocale(() => props.locale)` + `Intl.*(locale(), ...)`, never bare `toLocaleString()`.
- Prefer Solid 2's reactive graph over React-style state machines: async `createMemo`/`createProjection` instead of effects that fetch-and-write; `<Loading>`/`<Errored>` instead of manual status signals; `isPending`/`latest` for refresh/dim states; `action` + `createOptimistic*` for mutations; expose async states as `data-pending`, `data-stale`, `data-optimistic`, `data-error`. Check the async pitfalls in `.agents/skills/ashlar-ui/SKILL.md` (a new async memo is loading, not pending; use `latest()` for sync children; don't read missing async values in component bodies; use `onFlush` when a write starts async work).

### Motion rules

Use `motion`'s vanilla `animate()` on DOM refs — never a React binding. Reuse the project's motion tokens/helpers instead of inventing values:

- `src/styles/ashlar/motion.css` and `src/lib/motion.ts`:
  - Eases: `ease-ash` / `EASE_OUT` (default arrives/moves), `ease-spring` / `EASE_SPRING` (small pops only), `ease-exit`; `EASE_DRAWER` for long-travel panels.
  - Durations: `instant` 120ms, `quick` 160ms, `standard` 220ms, `calm` 320ms, `slow` 420ms.
  - Springs: `SPRING_TABS` (tabs/segmented controls), `SPRING_THUMB` (other thumbs), `SPRING_PANEL` (panels/popovers/layout shifts). Use `createIndicatorMotion(...)` for indicators.
  - Overlay recipes: `popupMotion`, `tooltipMotion`, `dialogMotion`, `paletteMotion`, `backdropMotion`, `itemExitMotion`, `rowExitMotion`.
- Read `.agents/skills/ashlar-design/references/motion.md` for the state guide and motion map before new/changed transitions.

Rules:

- **Motion shows causality.** Animate where something comes from and goes to. If motion says nothing (frequent toggles, row hover), change instantly or with a 120ms fill. Exits are faster than enters.
- **One surface moves.** An indicator/highlight/thumb slides as one element; don't cross-fade two elements. Springs settle without bounce; overshoot only for a small pop in place.
- **One eye-catching motion per area.** At most one animated thing per card/panel/message. Nothing jumps: reserve sizes for loading/error lines and keep rows/cards/buttons stable across states.
- **Interruption safety.** Use named CSS properties for reversible changes; for measured motion read the current visual position before cancelling and retarget the stable destination. Guard completion callbacks against stale runs; cancel owned frames/observers/animations on cleanup. A cancelled exit must not hide a reopened surface.
- **Overlay exits:** Kobalte 2 unmounts closed overlay content immediately, so `data-closed:animate-out` needs a hold. Overlay roots in this project use `createOverlayState` / `createExitHold` from `src/lib/presence.ts`; existing popup travel and drawer helpers are in `src/lib/glide.tsx` and `src/lib/drawer-motion.ts`. Don't add a second transform to the positioning element.
- **List removal:** use `removeWithExit(el, remove)` from `src/lib/presence.ts` when an item should shrink/fade out while neighbours glide into the gap.
- **Reduced motion still shows every state.** Check `reducedMotion()` before calling `animate()` or add `motion-reduce:transition-none` / `motion-reduce:animate-none`; cross-fade (short fade) instead of moving. `rise`/`pop` utilities already fall back to fade. Under reduced motion, commit final state without waiting for animation events.
- **Scroll/visibility:** endless animations use `watchVisible` / `pauseOffscreen` from `src/lib/motion.ts`; keep press dips off disabled controls (`active:scale-97` buttons, `active:scale-94` icon buttons, `active:scale-92` checks/radios).

### Visual QA (do this before calling UI work done)

Run `bun run dev`, open the app in a browser (Chrome DevTools MCP is configured for screenshots/console/accessibility if available), and inspect:

- Light and dark themes; desktop stage width and 390px (no horizontal page scroll; tables scroll inside frame).
- The eye lands on the screen's purpose first; no box-in-box, doubled edges, tinted trays, or orphaned headings; selected states are neutral; text fits; nothing important is duplicated.
- Keyboard-only tab through the screen, check focus visibility/restoration, accessible names, and the accessibility tree.
- Trigger motion including reversals mid-animation and unmount; check reduced-motion mode (`prefers-reduced-motion: reduce`); no flicker, overshoot, stuck hit blockers, or console errors/diagnostics.

---

## 4. TanStack libraries and skills

Six TanStack Solid packages are declared in `package.json` at latest versions, but **they are not installed yet** at setup time (`node_modules`/`bun.lock` do not include them). Until they appear in `node_modules`, **do not import them**. Do not install packages unprompted; if a task needs one, check whether it is installed and ask/install appropriately.

| Package                   | Declared version | Status / notes                                                                                                                                                                                   |
| ------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `@tanstack/solid-form`    | `^1.33.6`        | Project-local skill; published peer says Solid 1 (`^1.9.9`) — validate after install                                                                                                             |
| `@tanstack/solid-store`   | `^0.11.3`        | Project-local skill; published peer says Solid 1 (`^1.6.0`) — validate after install                                                                                                             |
| `@tanstack/solid-table`   | `^9.3.8`         | Official Table v9 skills adapted into repo                                                                                                                                                       |
| `@tanstack/solid-charts`  | `^1.7.2`         | Official Charts skills; compatibility package depending on `@tanstack/charts@1.7.2` (upstream README: new apps import from `@tanstack/charts/solid`; inspect installed exports before importing) |
| `@tanstack/solid-pacer`   | `^0.25.0`        | Project-local skill; published peer says Solid 1 (`>=1.9.5`) — validate after install                                                                                                            |
| `@tanstack/solid-hotkeys` | `^1.1.0`         | Official Solid skills; this adapter targets Solid 2                                                                                                                                              |

**Solid 2 compatibility check:** the published peer ranges for Form, Store, Pacer, and Charts still declare Solid 1.x, while this app runs Solid 2 (`^2.0.6`). Only `@tanstack/solid-hotkeys@1.1.0` targets Solid 2. After `bun install`, inspect `node_modules/@tanstack/*/dist/*.d.ts` and test the integration; follow Solid 2 rules in this file even when package docs/skills show Solid 1 idioms (`onMount`, `<Index>`, `solid-js/web`, etc.).

### When to load which skill

- **Table v9** (`.agents/skills/tanstack-table-*`, `tanstack-solid-table*`):
  - Start with `tanstack-table-core`, then `tanstack-table-features`, `tanstack-table-state`, `tanstack-table-custom-features`, or `tanstack-table-migrate-v8-to-v9` as needed.
  - Solid adapter: `tanstack-solid-table` (setup/rendering/`createTable`/`createTableHook`), `tanstack-solid-table-state` (tracked reads, controlled slices, atoms), `tanstack-solid-table-migrate-v8-to-v9`.
  - Use stable `features` and `columns`, `get data() { return data() }` for reactive data, `table.FlexRender`, and Table's own state ownership; register the features the table actually uses.
- **Charts** (`.agents/skills/` — 12 official skills): read `design-a-chart` first to pick an honest visualization, then the relevant ones: `design-responsive-charts`, `prepare-chart-data`, `compose-marks-and-views`, `configure-scales-guides-color`, `build-chart-interactions`, `coordinate-charts-with-tanstack`, `update-and-animate-charts`, `ship-accessible-charts`, `debug-and-verify-charts`, `extend-tanstack-charts`, `migrate-to-tanstack-charts`. Some skill text describes Solid 1 lifecycle; adapt to Solid 2. Solid adapter docs: <https://tanstack.com/charts/latest/docs/framework/solid/adapter.md>.
- **Hotkeys** (`.agents/skills/hotkeys-core`, `solid-hotkeys`, `app-hotkeys`): use `@tanstack/solid-hotkeys` for keyboard shortcuts and keydown/keyup handling instead of ad-hoc window listeners. `solid-hotkeys` is the Solid 2 adapter (`createHotkey`, `createHotkeys`, `HotkeysProvider`, `createFormatForDisplay`/`createFormatForAria`, recording); `hotkeys-core` covers matching/focus/input rules; `app-hotkeys` covers app-wide catalogs, rebinding, conflicts, and cheat sheets. Pass reactive options as accessors; keep element targets in signals; register inside a component that owns the element (not a ref callback).
- **Form / Store / Pacer** — project-local guides (these packages ship no bundled agent skill; guides are distilled from official docs/declarations):
  - `tanstack-solid-form`: `createForm(() => ({ ... }))`, `form.Field` with field accessor (`field()`), validation, arrays; keep forms in TanStack Form, not mirrored signals.
  - `tanstack-solid-store`: `createStore`/`createAtom` from `@tanstack/solid-store` (re-exports core `@tanstack/store`; not `solid-js`'s store), `useSelector`, `useAtom`, `createStoreContext`.
  - `tanstack-solid-pacer`: `createDebouncer`/`createDebouncedValue`/`createThrottledValue`/rate limiter/queuer/batcher and async variants; reactive options as accessors/getters; pending work cancels on owner disposal unless configured otherwise.
- Docs: `https://tanstack.com/<library>/latest/docs/framework/solid/...` (append `.md` for Markdown); use Context7 MCP or installed types for version-accurate API details.

TanStack libraries are for **UI state/interaction**. Keep persistence, crypto, and lock/auth logic user-owned as described in the learning contract.

---

## 5. Tooling and verification (Bun only)

Bun (1.5+) is the runtime, package manager, formatter, and lint/typecheck runner. Avoid `npm`, `pnpm`, and especially `npx` (PowerShell's execution policy blocks `npx.ps1`; use `bunx` for binaries).

Commands from the repo root:

- `bun run dev` — Vite dev server at <http://localhost:5173>
- `bun run build` — production build
- `bun fmt` / `bun run fmt` — format with Bun's formatter
- `bun run fmt:check` — check formatting
- `bun lint` — ESLint (`eslint.config.mjs`, includes `eslint-plugin-solid/configs/v2-strict`)
- `bun run typecheck` (or `bun check`) — TypeScript checks
- `bun run verify` — the full gate: `bun fmt --check --no-script && bun lint && bun check`

Rules:

- **Run `bun run verify` before finishing any code change** and fix all failures. Do not bypass failures by changing lint/format/type config.
- **No standalone ESLint/Prettier.** Do not run `npx eslint`, `npx prettier`, `eslint`/`prettier` directly, or add Prettier/ESLint configs. In Zed the external formatter is Bun (`bun fmt --stdin-filepath`), and `prettier.allowed` is `false` in `.zed/settings.json`; lint/typecheck run through Bun (`bun lint`, `bun check`) and Zed's language servers read the same configs.
- **Do not touch the linting setup:** `eslint.config.mjs`, `bunfig.toml`, `patches/*`, `patchedDependencies`, and lint-related dependencies are user-owned. Fix the code instead.
- TypeScript is strict, JSX is preserved with `jsxImportSource: "@solidjs/web"`, and `@/*` aliases `./src/*`. Vite uses `@solidjs/vite-plugin` and `@tailwindcss/vite`.
- No test runner is configured yet; don't add one unless asked. Verify UI behavior in the browser (and with `bun run verify`).
- If you edit files manually, keep Bun formatting (2-space indent, double quotes, trailing commas as the repo uses); run `bun fmt` or `bun run fmt` after edits.

---

## 6. Agent setup in this repo

- **Shared instructions:** this `AGENTS.md`.
- **Skills:** `.agents/skills/<name>/SKILL.md` (31 skills: Solid 2.0 ×3, AshlarUI ×2, TanStack Table ×8, TanStack Charts ×12, TanStack Hotkeys ×3, project-local TanStack Form/Store/Pacer ×3). Zed Agent and OpenCode auto-discover them and live-reload. Official Solid 2 skills also remain inside `node_modules/solid-js/skills/`; repo copies exist so `.agents` discovery works.
- **MCP servers** are declared project-locally in `.zed/settings.json` under `context_servers` (tracked in git; active when the project is trusted in Zed):
  - `shadcn`: `bunx shadcn@latest mcp` — search/read/install components from `@ashlar` and `@shadcn`.
  - `context7`: remote `https://mcp.context7.com/mcp` — current library docs. Anonymous use works; add a `CONTEXT7_API_KEY` header if higher limits are needed.
  - `chrome-devtools`: `bunx chrome-devtools-mcp@latest` — drive Chrome for screenshots, accessibility tree, console, network, and performance checks (Chrome must be installed).
- **Permissions are intentionally permissive.** Do not add deny/allow restrictions, sandboxing settings, or modify the user's global settings.
- If a server doesn't start after editing `.zed/settings.json`, restart/reload the MCP server in Zed; project settings require the project to be trusted.
- **Reference docs for installed libraries without bundled skills:**
  - Kobalte v2 (the Solid 2 release, `@kobalte/core` 2.2.0): <https://kobalte.dev/> — AshlarUI wraps it; consult the Kobalte boundary rules in `.agents/skills/ashlar-ui/SKILL.md` before touching primitives.
  - Motion (`motion` 15, vanilla JS API): <https://motion.dev/docs> — use `animate()` on refs; see `src/lib/motion.ts` and `.agents/skills/ashlar-design/references/motion.md`.
  - `idb` 8: <https://github.com/jakearchibald/idb> and `node_modules/idb/README.md` — user-owned storage work.
  - Tailwind CSS v4: <https://tailwindcss.com/docs> — tokens live in `src/styles/ashlar/*`; only use theme tokens.

---

## 7. Definition of done

Before reporting a change as done:

- [ ] Business logic and `src/docs/**` were not touched unless explicitly requested; user patches/edits preserved.
- [ ] Solid 2 rules followed; no React or Solid 1 APIs; no dev diagnostic codes suppressed.
- [ ] AshlarUI components/tokens reused; no raw Tailwind palette; Kobalte API boundary respected.
- [ ] Motion reuses project tokens/helpers, is interruption-safe, and respects reduced motion.
- [ ] Checked in light + dark, desktop + 390px (no page-level horizontal scroll), keyboard + accessibility.
- [ ] `bun run verify` passes; no lint/format/tooling config changed.
- [ ] Final note says what changed, what remains user-owned (business logic/next steps), and anything you couldn't verify.
