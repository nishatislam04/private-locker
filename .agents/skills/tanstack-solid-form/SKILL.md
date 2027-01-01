---
name: tanstack-solid-form
description: Use TanStack Form for typed forms in this Solid 2 app through the project adapter (`@/lib/form`), not `@tanstack/solid-form`. Covers createForm, form.Field accessors, validation, arrays, and AshlarUI field wiring.
---

# TanStack Form in this Solid 2 app (project-local guide)

> **Status:** `@tanstack/solid-form@1.33.6` is installed in `node_modules` but its runtime imports Solid 1 APIs (`onMount`, `createComputed`, `createComponent` from `solid-js/web`, `@tanstack/solid-store`), so it **does not run under Solid 2**. Do not import it in app code.
>
> **Use instead:** the project adapter `src/lib/form.tsx`, which wraps the framework-agnostic `@tanstack/form-core@1.33.6` engine (explicit dependency) with Solid 2 signals, effects, and `onSettled` cleanup.
>
> ```ts
> import { createForm } from "@/lib/form";
> // core helpers such as formOptions/types can still come from "@tanstack/form-core"
> ```
>
> Keep the Solid 2 rules in `AGENTS.md` in mind (accessors, two-function effects, `onSettled`, no Solid 1 idioms). If you need an adapter feature not listed below (`createFormHook`, `createFormGroup`, `FieldGroupApi`), extend `src/lib/form.tsx` or use `form-core` directly inside `onSettled` — don't reach for `@tanstack/solid-form`.

## What the adapter exposes

- **`createForm<TData>(() => options)`** — creates a `FormApi` from `@tanstack/form-core` typed to your form data, mounts it on `onSettled` (cleanup returned automatically), and keeps options live: the getter is re-evaluated in a two-function `createEffect` and calls `api.update(...)`. A `formId` is generated with `createUniqueId()` when you don't pass one. Works with `defaultValues`, `validators`, `onSubmit`, `onSubmitAsync`, validation logic, etc.
- **`form.Field`** — typed field component for `name` (checked against `defaultValues` via `DeepKeys`). Children receive a **field accessor** `() => FieldApi`; call `field()` inside JSX to read `field().state.value`, `field().state.meta.errors`, `field().handleChange`, `field().handleBlur`, `field().setValue`, array helpers (`pushValue`, `removeValue`, …), etc. Field options (`validators`, `defaultValue`, `mode: "array"`, listeners, etc.) are live too.
- **`form.useSelector(selector?)`** — subscribes to slices of form state and returns an accessor; pass a selector to avoid re-running on unrelated state changes. Without a selector you get the whole form state accessor.
- **`form.Subscribe`** — render-prop subscription for a slice of form state in JSX: `selector` + children accessor or JSX.
- The underlying `FormApi`/`FieldApi` methods and properties remain available (`form.handleSubmit()`, `form.reset()`, `form.setFieldValue(name, value)`, `form.state`, `form.store`, `field.state`, `field.store`, title/validation metadata, etc.). Internal reactivity: `useStoreSelector` creates a Solid signal and subscribes to the TanStack store in `onSettled`, cleaning up on owner disposal; fields bump a version signal on every field-store change so `field()` re-reads fresh state.

## Minimal AshlarUI field example

```tsx
import { createForm } from "@/lib/form";
import { Show } from "solid-js";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export function NewEntryForm(props: {
  onSubmit: (value: { title: string }) => void | Promise<void>;
}) {
  const form = createForm(() => ({
    defaultValues: { title: "" },
    onSubmit: async ({ value }) => {
      await props.onSubmit(value);
    },
  }));

  return (
    <form
      class="flex flex-col gap-group"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <form.Field
        name="title"
        validators={{
          onChange: ({ value }) =>
            !value.trim() ? "Title is required" : undefined,
        }}
      >
        {(field) => (
          <Field
            size="xl"
            invalid={field().state.meta.errors.length > 0}
            required
          >
            <FieldLabel>Title</FieldLabel>
            <Input
              name={field().name}
              value={field().state.value}
              onInput={(e) => field().handleChange(e.currentTarget.value)}
              onBlur={() => field().handleBlur()}
            />
            <FieldDescription>Shown in your vault list.</FieldDescription>
            <Show when={field().state.meta.errors[0]}>
              {(error) => <FieldError>{String(error())}</FieldError>}
            </Show>
          </Field>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.isSubmitting}>
        {(submitting) => (
          <Button type="submit" size="2xl" disabled={submitting()}>
            {submitting() ? "Saving…" : "Save"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}
```

Notes on the example:

- **Let `Field` wire accessibility.** Inside `<Field>`, `FieldLabel` and `Input` (and the other Ashlar controls) read the field context automatically: `FieldLabel`'s `for`, the control's `id`, `aria-describedby`, `aria-invalid`, `disabled`, and `required`. Don't hand-write matching `id`/`for` unless you're outside a `Field` (use `controlId` on `Field` if you need a specific id). `FieldError` renders only while `Field` is `invalid` and has a message, with `role="alert"`.
- **Errors are in `field().state.meta.errors`** (array) or by timing in `field().state.meta.errorMap` (`onChange`, `onBlur`, `onSubmit`, …). `FieldError` accepts a string; map structured error objects (e.g. Standard Schema issues) to their message before passing.
- **Keep form state in TanStack Form.** Don't mirror field values into extra signals or sync them in effects. Read values in JSX via `field()` / `form.useSelector`.
- **Inputs are not strictly controlled in Solid 2.** Bind `value={field().state.value}` and update in `onInput`. For numeric fields prefer keeping the form value as a string while typing (validate/convert in `onSubmit`) instead of coercing in `onInput`: lagging writes can let the bound `value` overwrite the user's uncommitted text and trigger `[UNCOMMITTED_INPUT_OVERWRITTEN]`. If a handler rejects an edit, write the accepted value back to `e.currentTarget.value` explicitly.

## Validation

- Add `validators` at field or form level. Timings include `onChange`, `onBlur`, `onSubmit`, `onMount`, plus async variants like `onChangeAsync`/`onBlurAsync`/`onSubmitAsync`.
- Return a string (or error object) for an error and `undefined` for valid. Read errors from `field().state.meta.errors` (array) or `field().state.meta.errorMap.onChange` (timed).
- Useful metadata: `isValid`, `isValidating`, `isTouched`, `isDirty`, `isDefaultValue` (`isDirty` stays true after a change even if reverted to the default; `!isDefaultValue` is the non-persistent dirty check).
- Async validation is supported; don't hand-write effects to write validation state. Standard Schema validators (for example Zod) work where `@tanstack/form-core` accepts them.
- Validation rules are business logic: implement them when the user asks or when wiring an agreed contract; otherwise keep obvious UI-level checks minimal and note what remains user-owned.

## Arrays and nested fields

Use `mode="array"` on the array field and read `field().state.value`; call `field().pushValue(...)` (and the other array helpers on the field API) from handlers. Each item renders a normal `form.Field` with a template-literal name such as `` `people[${i}].name` ``. In Solid 2 render indexed items with `<For each={field().state.value} keyed={false}>` (the Solid 1 docs use `Index`; use the Solid 2 equivalent) so row identity is preserved for subfields. Render list items with the same structure and keys you use for skeletons while data loads.

## Forms with AshlarUI

- Prefer AshlarUI `Field` / `FieldLabel` / `FieldDescription` / `FieldError` and sized inputs (`Input`, `Textarea`, `PasswordInput`, `SearchField`, etc.). Use the additive sizes (`xl`, `2xl`) for roomy forms rather than overriding classes.
- Use `size` on `Field` to scale the label/description/error and controls together; a control's own `size` still wins. Additive size additions include `xl` (44px) and `2xl` (48px → 52px at `sm`).
- Hold form state in TanStack Form, not in UI components. This adapter only owns form state/validation; persistence (IndexedDB), crypto, and lock/auth rules remain user-owned business logic unless explicitly requested otherwise.
- Keep interactive controls keyboard accessible; errors use `FieldError`'s `role="alert"` pattern. When a form is submitting, keep button width stable and use a small inline busy state (avoid flashing a spinner for instant actions).
- Wrap overlays (e.g. add/edit secret drawers) around the form; closing the drawer after success stays a UI concern, data writes stay callbacks/props.

## Docs

- TanStack Form core API (framework-agnostic): `node_modules/@tanstack/form-core/dist/esm/*.d.ts` — `FormApi`, `FieldApi`, `formOptions`, validators.
- Official Solid docs (Solid 1 lifecycle examples — translate to Solid 2 and the adapter): https://tanstack.com/form/latest/docs/framework/solid/quick-start.md, `/guides/basic-concepts.md`, `/guides/validation.md`, `/guides/arrays.md`.
- Adapter source: `src/lib/form.tsx`.
