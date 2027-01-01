# Per-screen motion map (my-lockers)

Companion to `AGENTS.md` §3 motion rules and `.agents/skills/ashlar-design/references/motion.md`. The feel for this secure vault is **subtle, minimal, and causal**: hierarchy, spacing, and type lead; motion only shows where something came from, where it went, or that the app heard a press. One eye-catching motion per area, exits faster than enters, interruption-safe, and reduced-motion still shows every state.

Tokens come from `src/styles/ashlar/motion.css` and `src/lib/motion.ts`; helpers from `src/lib/presence.ts`, `src/lib/glide.tsx`, `src/lib/drawer-motion.ts`. Stock Ashlar components already animate their own overlays, errors, indicators, and presses — add screen motion only around them, never a second transform on the same element.

## Shared motion choices

| Job                                       | Use                                                                                          | Notes                                                                                          |
| ----------------------------------------- | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Drawer open / close                       | Stock `DrawerContent` + `drawerMotion` (`EASE_DRAWER`)                                       | Don't add another slide to drawer children. Close exits faster than open.                      |
| Dialog / alert-dialog open / close        | Stock `dialogMotion` + `createOverlayState` backdrop hold                                    | Centred; do not re-origin. Focus moves in/out via Kobalte.                                     |
| Menu / select / popover / tooltip         | `popupMotion`, `tooltipMotion` (`trackPopupSide` in `glide.tsx`)                             | Grows from trigger origin; tooltips glide between triggers.                                    |
| Row or card leaves a list                 | `removeWithExit(el, remove)` (`rowExitMotion`/`itemExitMotion`)                              | Fade + short collapse; neighbours glide into the gap. Must survive rapid re-add.               |
| First-load content                        | Short fade or `animate-rise` (`calm` 320ms, `EASE_OUT`)                                      | Only for infrequent moments (empty state, first paint). Not on every navigation/filter.        |
| Loading placeholders                      | `Skeleton` + `SkeletonGroup` (delayed fade 150ms, shared sheen or pulse)                     | Cross-fade into real content at the same size; no spinner for content areas.                   |
| Button press                              | Stock `active:scale-97` (icon `0.94`), 150ms feedback                                        | Busy: keep width/hit area; a small inline spinner only when the wait is shape-unknown.         |
| Validation / error text                   | Stock `FieldError` `animate-rise` + `Field` invalid styles                                   | Error drops in place; reserve line height so following content does not jump.                  |
| Reduced motion (`prefers-reduced-motion`) | `reducedMotion()` before `animate()`, `motion-reduce:*` classes, `FADE_REDUCED` (150ms fade) | Commit final state immediately; never wait for animation events. Cross-fade instead of moving. |

## Screens

### Lock screen — `src/components/lock-screen.tsx`

- **Unlock prompt:** the stock `Dialog` entrance (`dialogMotion`) is the one entrance on this screen. `size="sm"`, no extra card animation. Theme toggle keeps its own glyph morph (`theme-toggle.tsx`); don't wrap the dialog in another fade.
- **Passphrase typing:** immediate focus ring, no per-keystroke motion. `PasswordInput` reveal button uses its built-in pop; leave it as is.
- **Wrong passphrase:** `FieldError` drops in (`animate-rise`, ~200ms) and the field shows its invalid ring; keep the error row reserved so the Unlock button doesn't jump. No shake on the secret field.
- **Unlock success:** `showLockScreen` flips to `VaultHome`. Let the vault shell enter with one short cross-fade (~160ms) or a single `animate-rise`; don't delay the swap for an exit animation, and don't stagger the home content on every unlock. Animate the shell once per app session if at all.
- **Unsupported/unavailable:** if unlock ever waits on real verification, keep the button size stable, press dip on click, and show an inline busy indicator after ~150–200ms; never flash a spinner on instant results.

### Vault home — `src/components/vault-home/vault-home.tsx`, `listings.tsx`

- **Shell layout:** `.page-shell` is the frame; no entrance animation on routine visits (the list is what the user came to read).
- **Header actions:** stock button presses; ThemeToggle morph is the only animation in the header. Add-secret opens the drawer (stock slide); lock returns to the lock screen with the same quiet swap as above.
- **Search:** filtering is immediate (no staggered re-animation on each keystroke, no row movement animation for filtering). If a debounced search shows a pending state, dim existing results with `data-pending` rather than clearing them. Empty-search state fades in once (~160ms).
- **Secret list:** rows are stable. Optional single quiet highlight (120ms fill) on the row just added or edited; no endless hover motion. Row hover/selected states are instant or ≤120ms color changes.
- **Delete from list:** after confirmation, call `removeWithExit(el, remove)` on the row so it fades/collapses and neighbours glide up (`rowExitMotion`); the underlying data removal remains user-owned.
- **Loading state (when wired to IndexedDB):** render `SkeletonGroup` with `N` skeleton cards matching the expected/known item count (e.g. 3 placeholder cards or the last known list length — supplied by user data logic), using the same card layout and spacing. Show a small header/search skeleton if the shell waits too. Cross-fade to real rows without layout shift; `animation="sheen"` shared across the group. No full-page spinner.
- **Empty states (`EmptyState`):** one fade/rise on appearance (`calm`), not repeated on resize/theme changes; action button uses stock press.

### Add secret drawer — `src/components/vault-home/add-secret.tsx`

- **Open / close:** stock `Drawer` slide + scrim (`drawerMotion`); `DrawerContent size="md"` (or wider when the form grows). Backdrop and panel are one motion; no extra entrance on header/fields.
- **Field interactions:** focus rings immediate; validation errors drop in via `FieldError`. Type/category selector (if `SegmentedControl`) glides its thumb with `SPRING_TABS`; don't also animate the item labels.
- **Submit:** button keeps its width and dips on press. If saving is async, replace the label with a compact inline busy state after ~150ms (keep button size reserved); no full-form spinner. On success the drawer closes with stock exit; the list receives the new row with a single subtle fade/rise or highlight (or the agreed toast once its design exists). On failure keep the drawer open, re-enable controls, and show an inline `Alert`/`FieldError` (no bouncing/celebration motion).
- **Cancel/dismiss:** stock drawer exit; focus returns to the trigger. Don't delay close to play a fade with a duration longer than the drawer exit.

### Edit secret drawer — `src/components/vault-home/edit-secret.tsx`

- **Open:** `DrawerContent size="md"`; prefilled fields appear with the panel (no per-field stagger, no typing/decoding effect).
- **Dirty state:** quiet — no pulsing save button or animated asterisk. Save enabled/disabled changes use instant/120ms fill.
- **Save / discard:** save closes with stock exit and applies the same single subtle row highlight as add. If unsaved changes need confirmation, use stock `AlertDialog` (`dialogMotion`); never stack a second modal animation. Discard closes with the drawer exit.
- **Loading existing secret:** `SkeletonGroup` inside the drawer mirroring the form layout (label + input rows, notes block), fading in after 150ms; never blank the drawer.

### Reveal secret drawer — `src/components/vault-home/reavel-secret.tsx`

- **Open / close:** stock `Drawer` slide (`DrawerContent size="md"`); no card entrance inside.
- **Secret display:** value appears immediately with the drawer — never animate a reveal/decode or scramble text, and never delay showing a copied secret. Masking/reveal toggle (if added) is a 120ms fill or instant state change; no flip animation on the secret itself.
- **Copy action:** press dip; feedback is immediate (icon swap cross-fade or inline "Copied" text with `aria-live`). No confetti/pulse. Copied state resets quietly.
- **Long content:** scrolls inside the drawer body; header/footer stay stable. Notes block fades with the panel, not separately.
- **Async secret load:** `SkeletonGroup` with lines matching the expected blocks (title/meta, secret value in mono, notes), same heights as the final content.

### Delete secret dialog — `src/components/vault-home/delete-secret.tsx`

- **Open / close:** stock `AlertDialog` animation (`dialogMotion`); title/description/buttons do not animate separately. Scrim holds through exit via the overlay state helper.
- **Confirm:** destructive action press dip only; while deleting, keep button width and show a compact inline busy state if async. On success close the dialog first, then remove the row with `removeWithExit`; don't animate both the dialog and the row with competing emphasis at once (the row exit is the one continuation). On error keep the dialog open with an inline error.
- **Cancel / Escape / outside:** stock exit; focus returns to the row's delete button. No shake or delay.

### Overlays and navigation (global)

- Dialogs (`dialog.tsx`), alert dialogs, drawers, tooltips, and popovers own their enter/exit through the existing presence/glide helpers; screens must not wrap them in additional transitions.
- Menus/selects: one gliding highlight for short lists; dense lists highlight instantly. Disabled options stay in place.
- Never animate page background/theme color globally when toggling light/dark; only the toggle control morphs.
- `Alert` banners collapse/fade with their own built-in animation; keep reserved/mounted layout stable where repeated alerts could shift content.

## Loading skeleton rules (all screens)

1. **Skeleton first, spinner last:** use `Skeleton` inside `SkeletonGroup` for lists, cards, forms, drawers, and small content updates; `Spinner` only for tiny shape-unknown inline waits (e.g. submitting button).
2. **Mirror counts and layout:** if a list expects `N` items (known count, page size, or last known list), render `N` skeleton rows/cards with the real spacing/geometry; if the user's data logic can't know the count yet, accept a `count`/`skeletonCount` prop with a sensible default and document it rather than guessing domain data.
3. **No jumps:** reserve the same heights as real items (use `line` for text lines, `shape="card"`/`circle` where matching), and cross-fade to content rather than inserting it below skeletons.
4. **Fast loads:** `SkeletonGroup` already delays visible fade by 150ms so quick reads don't flash; keep that behavior.
5. **Refresh vs. initial load:** on refresh keep existing content visible and dim with `data-pending` (or `isPending`), instead of replacing it with skeletons; reserve space for pending/error lines.
6. **Motion:** shared viewport sheen (`animation="sheen"`) or `pulse`; under reduced motion animations stop and content simply appears/fades. `Skeleton` and `SkeletonGroup` already carry `motion-reduce` handling and `role="status"`/`aria-busy`.

## Per-screen verification

- Tab through the screen: focus visible, order sensible, focus returns to trigger after overlays close.
- Trigger overlays and reversals mid-animation (open → close → reopen quickly); confirm no stuck backdrop, invisible hit layer, or orphaned focus.
- Remove a list row and immediately trigger another action; confirm exits cancel cleanly and reopened items show.
- Enable `prefers-reduced-motion: reduce`: every state still appears (errors, drawer/dialog open/close, skeleton content swap), movement becomes a short cross-fade or instant, and no animation completion is awaited.
- Check light/dark at 1440px+, 768px, and 390px; confirm no layout jump between skeletons and content, and no console diagnostics during motion.
