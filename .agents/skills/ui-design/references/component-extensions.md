# Extending AshlarUI components (project recipe)

Applies to everything in `src/components/ui/`. The goal is **plugin-style extension**: add capabilities through the component's public API while keeping the stock variants and defaults intact. Never fight a component's look from feature code.

> `src/components/ui/` is ignored by `bunfig.toml` formatting and `eslint.config.mjs` linting. Match the surrounding style by hand (2-space indent, double quotes, trailing commas as the repo uses) and still run `bun run verify` — `bun check` typechecks the folder.

## 1. Decide whether you need to extend at all

1. Search for an existing component, prop, or variant that already fits:
   - `Button`: `variant` (`default`, `secondary`, `outline`, `ghost`, `destructive`, `link`, `inverse`, `glass`) and `size` (`xs`, `sm`, `default`, `lg`, `xl`, `icon`, `icon-xs`, `icon-sm`, `icon-lg`).
   - `Input`: `size` (`xs`, `sm`, `default`, `lg`) and `ControlSizeContext`.
   - `DialogContent`: `size` (`sm`, `md`, `lg`), `showClose`, `closeOnBackdrop`.
   - `DrawerContent`: `showClose`, `closeLabel` (no size prop yet).
   - `Card`: `variant`, `bordered`, `size`, `interactive`, `selected`.
2. If it fits, use it.
3. If the requirement needs a genuinely new look/size/behavior that the component does not support, **extend the component** in `src/components/ui/` additively.

## 2. Add a variant (for example, a tiny button)

Add a new key to the component's `cva` schema. Leave every existing key and `defaultVariants` untouched.

```tsx
// src/components/ui/button.tsx — additive only
export const buttonVariants = cva(
  // existing base classes unchanged
  // ...
  {
    variants: {
      variant: {
        // existing variant keys unchanged...
        // my-lockers additions
        quiet: "text-muted-foreground hover:bg-secondary",
      },
      size: {
        // existing size keys unchanged...
        // my-lockers additions
        "2xs":
          "h-5 gap-0.5 rounded-control-sm px-1.5 text-ui-2xs has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 [&_svg:not([class*='size-'])]:size-3",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
```

- Use tokens and existing utilities; no arbitrary colors/radii, no `!important` overrides.
- New keys flow through `VariantProps`, the component's `size`/`variant` types, and its `data-size`/`data-variant` attributes automatically when the component already renders them.
- Check derived logic: e.g. `Button`'s `isIconSize` uses `size.startsWith("icon")` for tooltip behavior — follow existing conventions.
- Place custom additions together with a `// my-lockers additions` comment so a future registry update is easy to merge.

## 3. Add an additive prop or size preset

If a component needs a new dimension the variant schema does not model (e.g. overlay width, separator visibility, plain surface), add a typed prop whose default preserves the current behavior.

```tsx
// src/components/ui/dialog.tsx — additive only
export type DialogContentProps = KobalteAttrs<
  JSX.HTMLAttributes<HTMLDivElement>
> & {
  showClose?: boolean;
  closeLabel?: string;
  /** Width: `sm` 24rem, `md` 28rem, `lg` 45rem, `xl` 56rem, `2xl` 72rem. Default "md". */
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  closeOnBackdrop?: boolean;
};
```

```tsx
// inside DialogContent's cn(...), default unchanged:
props.size === "sm" && "max-w-sm",
props.size === "lg" && "max-w-[45rem]",
// my-lockers additions
props.size === "xl" && "max-w-4xl",
props.size === "2xl" && "max-w-6xl",
```

Add the size on the component, not at the call site. **Bad:** `<DialogContent class="max-w-5xl!">`. **Good:** `<DialogContent size="xl">`.

For a drawer, add a `size?: "default" | "lg" | "xl" | "2xl"` prop to `DrawerContent`, map it through the existing direction classes, and keep the default visually identical to today. Mobile widths should clamp to near full width (`calc(100vw - 1rem)` or similar) and, where appropriate, near full height for side drawers.

For removing decoration, prefer an explicit additive prop or variant:

```tsx
// e.g. a list/table/component that currently draws a decorative divider
/** Draw separators between rows. Default true (current look). */
separator?: "default" | "none";
```

**Bad:** `<Table class="[&_tr]:border-0!">`. **Good:** add/use `separator="none"` (or whatever prop matches the component's existing naming) and keep the default unchanged.

Rules for any new prop:

- Default value must reproduce today's appearance/behavior exactly.
- Keep Kobalte's API internal; map your prop to Kobalte inside the component. Don't leak Kobalte-only props.
- Read `props.x` reactively; don't destructure props. Merge `props.class` last with `cn()`.
- Forward `data-slot` and state attributes as the component already does (`data-size={props.size ?? "md"}`).
- New visible words go through `useLabels` and every locale file (`src/components/ui/locales/*`).
- Use `omit(props, ...)` to strip your custom props before spreading the rest onto the DOM/interactive element.

## 4. Good vs bad at a glance

| Requirement                        | Bad (feature-level hardcode)                              | Good (additive component API)                                                  |
| ---------------------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Very small button                  | `<Button class="h-5 px-1 text-[10px]">Save</Button>`      | add `size: { "2xs": "..." }`, then `<Button size="2xs">`                       |
| Wide dialog                        | `<DialogContent class="max-w-5xl!">`                      | add `xl` / `2xl` to `DialogContent`'s `size`, then `size="xl"`                 |
| Wide drawer                        | `<DrawerContent class="w-[40rem]!">`                      | add `size` prop/presets to `DrawerContent`, then `<DrawerContent size="xl">`   |
| Borderless card                    | `<Card class="border-0! bg-transparent!">`                | use existing `bordered={false}` / `variant="outline"` or add `plain`           |
| No row dividers                    | `<div class="[&_[data-slot=list-row]]:border-0!">`        | add a `separator="none"` / `plain` prop to the component                       |
| Larger body text on a whole screen | rewriting `CardTitle`/`Button` base text classes globally | add a component size variant or project token, use it at the screen            |
| New UI component that is missing   | hand-write a lookalike from scratch                       | install via `bunx shadcn@latest add @ashlar/<name>`; if it fails, stop and ask |

Never edit existing variant keys, default variants, or base classes to satisfy one screen — other screens depend on them. If an existing consumer would visibly change, stop and confirm with the user.

## 5. Verify the extension

1. Run `bun run verify` (typecheck includes `src/components/ui/`; formatting/lint ignore it, so keep style consistent manually).
2. Check that every existing usage of the component still looks/behaves the same (the default path is unchanged).
3. Exercise the new variant/prop in light and dark, wide desktop, tablet, and 390px mobile; check focus visibility, accessible name/role, touch targets, and reduced motion.
4. Check the console for Solid diagnostics; no new warnings.
5. When installing/updating from the AshlarUI registry later, re-apply the grouped `// my-lockers additions` with minimal conflict.
