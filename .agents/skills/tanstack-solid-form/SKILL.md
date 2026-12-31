---
name: tanstack-solid-form
description: Use TanStack Solid Form (@tanstack/solid-form) for typed forms in this Solid 2 app. Project-local guide derived from the official Solid docs because @tanstack/solid-form@1.33.6 ships no bundled skill. Covers createForm, form.Field accessors, validation, arrays, and AshlarUI field wiring.
---

# TanStack Solid Form (project-local guide)

> **Status:** `@tanstack/solid-form@1.33.6` is declared in `package.json` but **not installed yet** and ships no package-bundled agent skill. This guide is distilled from the official docs (`https://tanstack.com/form/latest/docs/framework/solid/quick-start.md`, `/guides/basic-concepts.md`, `/guides/validation.md`, `/guides/arrays.md`) and the published types. Read the installed `node_modules/@tanstack/solid-form` declarations after `bun install` before relying on a new API.
>
> **Solid 2 check:** the package's published `peerDependencies` currently say `solid-js: ^1.9.9` (Solid 1.x). This repo runs Solid 2 (`^2.0.6`). Validate the integration after installing, and never copy Solid 1 idioms from old examples into app code: follow the Solid 2 rules in `AGENTS.md` (for example `<For keyed={false}>` instead of `Index`, `onSettled` instead of `onMount`, two-function `createEffect`, no `solid-js/web`).

## Core model

- Create one form inside the component owner with `createForm(() => ({ ... }))`. The options callback keeps reactive reads alive; do not pass a plain object snapshot when values need to update.
- `form.Field` takes `name` (type-checked against `defaultValues`) and a `children` render prop. In Solid the child receives a **field accessor**: call `field()` to read `field().state`, `field().name`, `field().handleChange`, `field().handleBlur`, etc.
- Read values and state in JSX. Keep the form as the single source of truth; do not mirror field values into extra signals or sync them with effects.
- `defaultValues` drives the field types. Submit with `form.handleSubmit()` from the `<form onSubmit>` handler after `e.preventDefault()`.
- `formOptions({...})` (re-exported from `@tanstack/form-core`) shares reusable option objects across forms.

## Minimal field example

```tsx
import { createForm } from "@tanstack/solid-form";
import { Show } from "solid-js";

export function NewEntryForm(props: {
  onSubmit: (value: { title: string }) => void | Promise<void>;
}) {
  const form = createForm(() => ({
    defaultValues: { title: "" },
    onSubmit: async ({ value }) => {
      await props.onSubmit(value);
    },
  }));

  const isSubmitting = form.useSelector((state) => state.isSubmitting);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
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
          <>
            <input
              name={field().name}
              value={field().state.value}
              onBlur={field().handleBlur}
              onInput={(e) => field().handleChange(e.currentTarget.value)}
            />
            <Show when={field().state.meta.errorMap.onChange}>
              {(error) => <p role="alert">{error()}</p>}
            </Show>
          </>
        )}
      </form.Field>
      <button type="submit" disabled={isSubmitting()}>
        Save
      </button>
    </form>
  );
}
```

## Validation

- Add `validators` at field or form level. Supported timings include `onChange`, `onBlur`, `onSubmit`, and async variants such as `onChangeAsync`.
- Return a string (or structured error) for an error and `undefined` for valid. Read errors from `field().state.meta.errors` (array) or `field().state.meta.errorMap['onChange']` (timed).
- Useful metadata: `isValid`, `isValidating`, `isTouched`, `isDirty`, `isDefaultValue` (`isDirty` stays true after a change even if reverted to the default; `!isDefaultValue` is the non-persistent dirty check).
- Async validation is supported; do not use a hand-written effect to write validation state. Standard Schema validators (for example Zod) can be passed where a validator is accepted.

## Arrays and nested fields

Use `mode="array"` on the array field and read `field().state.value`; call `field().pushValue(...)` (and the other array helpers on the field API) from handlers. Each item renders a normal `form.Field` with a template-literal name such as `` `people[${i}].name` ``. In Solid 2 render indexed items with `<For each={field().state.value} keyed={false}>` (the Solid-1 docs use `Index`; use the Solid 2 equivalent) so row identity is preserved for subfields.

## Forms with AshlarUI

- Prefer AshlarUI `Field` / `FieldLabel` / `FieldDescription` / `FieldError` and `Input` when composing UI; pass `name`, `value`, `onInput`, `onBlur`, and `invalid`/error content explicitly from the field accessor.
- Hold form state in TanStack Form, not in UI components. This package only owns form state/validation; persistence (IndexedDB) and crypto remain user-owned business logic unless explicitly requested otherwise.
- Keep interactive controls keyboard accessible and show errors with `role="alert"` or the Ashlar field error pattern.

## Docs

- Solid quick start: https://tanstack.com/form/latest/docs/framework/solid/quick-start.md
- Basic concepts: https://tanstack.com/form/latest/docs/framework/solid/guides/basic-concepts.md
- Validation: https://tanstack.com/form/latest/docs/framework/solid/guides/validation.md
- Arrays: https://tanstack.com/form/latest/docs/framework/solid/guides/arrays.md
- Type discovery after install: `node_modules/@tanstack/solid-form/dist/esm/index.d.ts`, `createForm.d.ts`, `createField.d.ts`.
