---
name: ui-design
description: >-
  Project UI design direction for my-lockers. Use before any screen, component,
  styling, layout, overlay, or UI review work: AshlarUI additive extension rules,
  official registry-only installs, spacing-led plain surfaces, large responsive
  typography, semantic colour, generous overlays/navigation, and visual QA.
  Overrides conflicting stock Ashlar design defaults.
---

# my-lockers UI direction

This project uses **AshlarUI** for components and mechanics, but it has its **own look**: large, spacious, clean, modern, minimal, plain-surfaced, and spacing-led. Read this skill before any UI work.

**Precedence.** This skill and `AGENTS.md` §3 override conflicting defaults in `.agents/skills/ashlar-design/` (13px text / 32px dense desktop controls, decorative hairlines or dividers, tinted trays/panels, card-wrapped page sections). Keep using `.agents/skills/ashlar-ui/` for Solid 2 conventions, prop contracts, the Kobalte boundary, locale, tokens, and async pitfalls. If a stock look blocks the requirement, extend the component through its API — never hack around it.

**Ownership.** AI owns UI, design, and motion end-to-end. The user owns business logic, storage, crypto, and lock/auth rules (`AGENTS.md` §1) — build around typed props and callbacks.

## 1. Hard rules

### Extend AshlarUI additively; never hardcode the stock look

- Reuse existing components in `src/components/ui/` and their existing props/variants first. Never build a lookalike of a component that already exists.
- When a requirement needs a look or size the stock component does not support, **add a new variant value or typed prop to that component**:
  - Examples: add a `"2xs"` key to `Button`'s `size` variants for a tiny button; add `"xl"` / `"2xl"` to `DialogContent`'s `size`; add a `size` prop to `DrawerContent`; add a `plain` variant or prop to remove decorative borders from a stock component.
- **Additive only.** New keys/props keep existing defaults and existing variant classes unchanged, so no current screen changes appearance. If a change would alter existing consumers, or the right API is unclear, stop and ask the user.
- **Do not hardcode overrides in feature code** that fight a component's visual style:
  - No `<Button class="h-6 px-1 text-[10px] rounded-sm">` to fake a tiny button → add/use a `size` variant.
  - No `<DialogContent class="max-w-5xl">` to fake a wide dialog → add/use a `size` variant.
  - No `class="[&_svg]:..."` / `[&_[data-slot=...]]:...` / `!` important overrides / arbitrary colors or radii into internals → add a prop or variant to the component.
  - No rewriting an existing `cva` variant string or default just because this screen wants that look → add a new key or a new prop with the old default.
- The documented `class` prop is for **layout placement only**: `w-full`, margins, grid/flex placement, gap, visibility. It is not for repainting, retyping, re-rounding, or resizing a component's intrinsic look.
- Extensions use the component's own patterns: `cva` variants, typed props, semantic tokens, `cn()` merged last, `data-slot` / state attributes, Kobalte kept internal, locale words via `useLabels` (add keys to every locale file), accessible names/focus. Keep custom additions grouped with a short comment (e.g. `// my-lockers additions`) so registry updates are easy to merge.
- `src/components/ui/` is ignored by lint/format config (`bunfig.toml`, `eslint.config.mjs`): match the surrounding formatting and style manually, and still run `bun run verify` (typecheck covers it).
- Recipes and good/bad examples: `references/component-extensions.md`.

### Install missing components only through the official AshlarUI registry

- Reuse first; if a component is genuinely missing, use the official registry path:
  - Search/list: `bunx shadcn@latest search @ashlar --limit 20`
  - Add: `bunx shadcn@latest add @ashlar/<name>` (or the `shadcn` MCP server)
  - Docs: <https://ashlarui.com/llms.txt>, `https://ashlarui.com/docs/<name>.md`
  - Registry URL pattern: `https://ashlarui.com/r/<name>.json` (configured as `@ashlar` in `components.json`)
- **Never hand-write, copy from docs, or improvise an AshlarUI component from scratch** as a fallback — including lookalike wrappers or partial copies. Use `bunx`, never `npx`.
- **If the component cannot be found or the install fails, stop and tell the user.** Report the component needed, the exact command or MCP call tried, and the error/output. Do not substitute a custom build; wait for their decision.
- Do not hand-edit `components.json`, do not rerun `shadcn init`, and do not add React dependencies or bindings.

## 2. Separation: space and hierarchy, not boxes or lines

- **Plain backgrounds.** Screens default to the plain page ground (`bg-background`). Never use tinted/tonal section panels (`bg-muted`, `bg-secondary`, `bg-accent`, `bg-well`, soft trays, alternating bands, gradients) to make a region stand out.
- **No decorative borders or dividers.** Do not separate sections, groups, or rows with `border`, `border-t/b`, `divide-*`, `hr`-style rules, or hairline cards. **Use whitespace** — large vertical gaps between sections, smaller gaps between items in a group.
  - Allowed: functional affordances that must be recognizable or accessible — input boundaries, focus cues, switch tracks, drag handles, and an overlay's edge if it is genuinely needed for layering. These are not section dividers.
- **Group by proximity.** Heading + subtitle/description sit tight (for example 4–8px gap) so they visibly belong together; related content sits a step further; the next section sits much further. Space inside a group is always smaller than space between groups.
- **Strengthen hierarchy before adding a visual cue.** If sections still blur together, in order: increase section spacing → strengthen type size/weight/family contrast → align into columns or a clearer composition → (last resort) a functional cue. Never reach for a decorative border or tint first.
- **Minimal containers.** No cards around ordinary page sections, no nested boxes, no box-in-a-box. A card or raised surface is reserved for something that truly floats (dialog, drawer, popover, menu) or an object the product defines as a discrete card (e.g. a secret item); even then prefer plain ground, no border, and separation through spacing/elevation.
- If a stock component hardcodes a border, divider, or tint that violates this direction, add a variant/prop to remove it (`bordered={false}`, `separator="none"`, `plain`) rather than overriding classes at the call site.

## 3. Big, spacious UI with real hierarchy

Use the available space. The interface should feel confident and roomy on desktop and comfortable on a phone — not a compact dashboard squeezed into one column. Big means readable type, generous spacing, roomy controls, and clear scale contrast; it does not mean empty space or oversized chrome with cramped content.

### Typography and typefaces

Installed faces (`src/styles.css`):

- **Inter** (`font-sans`) — UI, body copy, controls, labels.
- **Newsreader** (`font-serif`) — display/editorial moments, large headlines, pull quotes, reading passages. Use it deliberately for contrast, not on every label.
- **Geist Mono** (`font-mono`) — secrets, passwords, codes, keys, tokens, tabular data, timestamps.
- **Caveat** (`font-hand` / `text-hand`, `@fontsource-variable/caveat`) — the installed handwritten face for short human notes, annotations, and small personal accents. Never body copy, secrets, or controls; placement is decided per screen.

**Project foundation tokens live in `src/styles/project.css`** (imported last in `src/styles.css`) — single source, edit only there:

- **Type scale** (fluid mobile → wide desktop; use the class, no per-viewport overrides): `text-display` (hero, ~36–68px), `text-title` (page `h1`, ~28–44px), `text-section` (`h2`, ~20–26px), `text-item` (`h3`, ~17–20px), `text-body` (~15–17px, lh 1.6), `text-label` (~14–15px), `text-meta` (~13–14px), `text-hand` (Caveat, ~22–32px). Each carries its line-height/tracking/weight; pair with weight utilities for contrast. Stock Ashlar `text-ui*` steps stay for component internals.
- **Spacing by relationship**: `gap-related` (~8–12px), `gap-group` (~16–24px), `gap-section` (~32–56px), `gap-page` (~40–80px) — also usable as `p-*`, `space-y-*`, `m-*`. Related content < between groups < between sections.
- **Page shell**: `.page-shell` on full-screen roots — wide 100rem desktop container, ~95% width on a 390px phone (10px side gutters), responsive block padding. For nested blocks inside a shell use container queries (`@container`, `@xl:`, `@4xl:`) and spacing tokens. Do not wrap screens in per-use `max-w-*` containers.
- **Controls**: `lg` 36px, `xl` 44px, `2xl` 48px (52px at `sm`), plus `ControlSizeContext`; mobile touch targets ≥44px. Prefer existing/additive size variants over class overrides.
- **Brand accent**: `data-accent="vault"` on `<html>` in `index.html`; roles live in `project.css` (light + dark): deep petrol teal `--primary`, hover/active steps, `--primary-foreground`, subtle/border/text, `--ring`, `--selection`. Use tokens by role — never hardcoded teal/hex/arbitrary oklch. Other Ashlar presets stay selectable via `data-accent`.

- Use **weight contrast**, not weight everywhere: strong headings, medium labels/buttons, normal body. `tracking-tight` only for large headings.
- Keep body and prose measures readable (roughly 55–75ch) even when the page shell is wide; let lists, toolbars, and multi-column layouts use the full width.
- Add project tokens/utilities when a value repeats (type scale, spacing, surface). Don't scatter arbitrary sizes across feature files.
- For large page type, use the additive component sizes already in place (`Button` `2xs`/`2xl`, `Input`/`Textarea`/`PasswordInput`/`SearchField`/`SegmentedControl`/`Field` up to `2xl`, `Card` `xl`/`2xl`, `DialogContent` `xl`/`2xl`/`full`, `DrawerContent` `sm`–`full`, `Alert` `lg`, `Badge` `2xs`–`2xl`). If a component still lacks the size, add a new variant — never override with `class="h-..."` / `text-[...]` at the call site. Full inventory: `references/component-extensions.md`.
- Mobile:
  - Scale the type scale down a step or two; keep touch targets ≥44px.
  - Let headings and labels **wrap** (`text-balance`, `text-pretty`, normal wrapping); never clip essential labels or actions. Use line-clamp/truncate only when the full text is available another way.
  - Long words, URLs, secrets, and codes wrap/break (`min-w-0`, `break-words` / `overflow-wrap: anywhere`) instead of forcing horizontal scroll.
  - Stack columns into one clear reading order; tables scroll inside their own frame.
- Wide screens: let the page shell use wide containers and multi-column or split compositions (e.g. heading/intro beside content, form fields in two columns inside a wide dialog) instead of stretching a single narrow column with dead margins.

## 3a. Loading states: skeletons first

- Prefer the installed Ashlar `Skeleton` (`src/components/ui/skeleton.tsx`, official registry) over spinners for loading and content changes — including small updates. `SkeletonGroup` provides `role="status"`, `aria-busy`, an accessible `label`, and a delayed fade so fast loads do not flash.
- **Mirror reality:** render as many skeleton items as the real view expects (list rows/cards, fields, header/actions) with the final layout's spacing and sizes so content does not jump. Counts/loading state come from data the user owns: screens pass `loading`/`count` props or a placeholder count; do not invent domain data.
- Use `line` for text rows (matches `1lh`), `shape="circle"` for avatars/icons, `shape="card"` for cards, `animation="sheen"` or `"pulse"` (both reduced-motion safe). Reserve min-heights for changing lines/errors.
- Spinners only for small, shape-unknown inline waits (e.g. inside a submitting button) — `Spinner` stays available. For refreshes keep existing content with `data-pending`/dimming instead of replacing it with skeletons.
- **Toast appearance/layout is intentionally still open (user decision):** do not invent ad-hoc toasts; use inline `Alert`/`FieldError`/status feedback or ask before building toast UI.

## 3b. Forms

- Form state and validation use **TanStack Form** via the project Solid 2 adapter `src/lib/form.tsx` (`createForm`, `form.Field`, `form.useSelector`, `form.Subscribe`) over `@tanstack/form-core`. Never import `@tanstack/solid-form` directly (Solid 1 runtime). See `.agents/skills/tanstack-solid-form/SKILL.md`.
- Build visible fields with Ashlar `Field`, `FieldLabel`, `FieldDescription`, `FieldError` and sized inputs; pass `invalid` on `Field` and wire `value`/`onInput`/`onBlur` from the field accessor. Validation rules and submit effects stay user-owned business logic unless asked. Keep input editable without the bound value overwriting uncommitted typing; write rejected edits back explicitly.

## 4. Semantic colour

Plain neutral ground makes colour meaningful. Use theme tokens only (no raw Tailwind palette, hex, or arbitrary `oklch`); if a semantic role is missing, add/extend tokens or a component variant centrally. The `vault` accent preset supplies primary actions/links/focus; status roles and neutral selection remain as below.

- **Success / green** (`success*`): unlocked, saved, valid, complete.
- **Warning / yellow-amber** (`warning*`): caution, expiring, risky but not blocked.
- **Destructive / red** (`destructive*`): errors, failed validation, delete/lockout/danger actions.
- **Info / blue** (`info*`): neutral notice, tips, informational callouts.
- **Accent & neutral** (`vault` `primary*`, `foreground`, `muted`, `fill-active`): primary actions/links/focus use the vault accent; selected/active states and structure stay neutral.
- **Focus** (`ring`, focus utilities) and **data** (`chart-*`) keep their roles.
- Colour appears on compact, meaningful elements (status badges, inline errors, alerts, destructive buttons, indicators). Never tint a whole section, row, or page to decorate or group it; don't use green/red for non-semantic emphasis.
- Selected/active states stay neutral (`bg-fill-active`, raised thumb), never accent-coloured text on an accent-tinted background.
- Pair colour with text, icon, or shape so meaning never depends on colour alone. Hold contrast: ≥4.5:1 for text, ≥3:1 for large text and UI boundaries, in both light and dark. Avoid a rainbow of simultaneous hues — neutral base, one or two semantic accents per view.
- When a status needs a soft background, keep it compact (a badge or alert), not a section fill. Prefer token pairs designed for contrast (`-text` on page, `-foreground` on solid fills).

## 5. Overlays and navigation

- **Navbar / header** (when present): big and spacious on desktop — full width, generous height/padding, clear hierarchy, large touch targets. On mobile, near full width with comfortable spacing; primary actions remain reachable. No decorative bottom hairline; rely on spacing/plain background (use elevation only if sticky separation truly needs it).
- **Dialogs / modals:** generous on desktop — scale with content (commonly 40–72rem wide, with size variants such as `xl` / `2xl` / `full`); comfortable padding (24–40px+), large title/subtitle, multi-column forms when wide enough. On mobile: near full width and near full height (full-screen-like sheet), body scrolls, actions reachable/sticky, safe-area padding, close target ≥44px. Use the extra room to improve hierarchy — don't just stretch a small modal.
- **Drawers:** wide on desktop (commonly 28–48rem+ depending on content; add a `size` prop/variants to `DrawerContent`), near full width/height on mobile; bottom/top sheets near full width on mobile. Keep content scrollable and header/footer stable.
- All sizes come from **component variants/props** (`DialogContent`, `DrawerContent`), not per-use `max-w-*`/`w-*` hacks in feature files.
- Keep overlay surfaces plain and calm; don't stack border + shadow. Use existing Kobalte/presence/motion helpers; preserve focus trap, Escape/outside dismissal rules, focus return, scrolling lock, and accessible names.

## 6. Motion and UX

- Follow `AGENTS.md` §3 motion rules, project helpers (`src/lib/motion.ts`, `presence.ts`, `glide.tsx`, `drawer-motion.ts`), and the per-screen plan in `references/motion-map.md`. The feel is **subtle, meaningful, modern**: one purposeful transition where it shows causality; instant/quiet for frequent toggles and hover. Exits faster than enters; interruption-safe; reduced motion shows every state.
- Beauty never excuses broken UX. Every interactive element has an accessible name, visible keyboard focus, correct keyboard model, and a ≥44px touch target on mobile. Cover loading, empty, error, disabled, and busy states; reserve space so nothing jumps; validate inline clearly; keep actions reachable on small screens.
- For this secure vault: never leak a masked secret via accessible text while hidden; announce reveal/copy/delete feedback clearly; destructive actions keep a clear confirmation step.

## 7. Review checklist (before calling UI work done)

- [ ] Existing components/variants reused; any unsupported look added as an **additive** variant/prop in `src/components/ui/` with existing variants/defaults untouched; no hardcoded stock-style overrides in feature files.
- [ ] Missing components installed only via the official `@ashlar` registry; if not found or install failed, work stopped and the user was told.
- [ ] Plain backgrounds; sections/groups/rows separated by space and typography only — no decorative borders, dividers, or tinted section fills; heading + subtitle grouped tight.
- [ ] Big responsive type and controls using `project.css` tokens (`.page-shell`, `text-*` scale, `*-related/group/section/page`, `vault` accent); hierarchy uses size/weight/family contrast; installed faces used intentionally; mobile scales down, wraps long text, no clipping or horizontal page scroll; ≥44px touch targets.
- [ ] Colour semantic and token-only (vault accent for primary/focus; success green, warning amber/yellow, destructive red, info blue; neutral selected); contrast holds in light and dark.
- [ ] Loading uses `Skeleton`/`SkeletonGroup` mirroring realistic item counts and layout (not spinners); forms use `@/lib/form` + Ashlar fields; no ad-hoc toast UI.
- [ ] Overlays/navigation generous on desktop, near full width/height on mobile; content uses the room; scroll, focus trap/restore, and reachable actions work.
- [ ] Motion follows `references/motion-map.md`: subtle, causal, interruption-safe, reduced-motion complete; no console diagnostics.
- [ ] Checked light + dark at 1440px+, 768px, and 390px; keyboard-only pass; accessibility tree checked; `bun run verify` passes.

## 8. Stop and ask the user when

- An official component can't be found or its registry install fails (report what you tried + error).
- A requested visual change needs a new dependency/font face or would change an existing variant/default/consumer.
- A UI flow needs a business-logic decision (storage, crypto, lock/auth, data model) or the component contract is unclear.
- Toast appearance/layout or another intentionally open design decision needs a direction.
- Requirements conflict with these rules in a way that needs a taste/architecture decision.
