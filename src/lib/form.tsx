import type { JSX } from "@solidjs/web";
import {
  createEffect,
  createSignal,
  createUniqueId,
  omit,
  onSettled,
  type Accessor,
} from "solid-js";
import {
  FieldApi,
  FormApi,
  type DeepKeys,
  type DeepValue,
  type FieldApiOptions,
  type FieldAsyncValidateOrFn,
  type FieldValidateOrFn,
  type FormAsyncValidateOrFn,
  type FormOptions,
  type FormState,
  type FormValidateOrFn,
} from "@tanstack/form-core";

/*
 * Project-local TanStack Form adapter for Solid 2.
 *
 * `@tanstack/solid-form` 1.33.x still imports Solid 1 APIs (`onMount`,
 * `createComputed`, `solid-js/web`), which do not exist in Solid 2. This file
 * keeps TanStack's framework-agnostic `@tanstack/form-core` engine (form
 * state, validation, arrays, submission) and wires it to Solid 2 signals,
 * effects and `onSettled` cleanup. API mirrors the official adapter:
 * `createForm(() => ({ ... }))`, `form.Field`, `form.useSelector`,
 * `form.Subscribe`.
 */

type StoreSource<TSource> = {
  get: () => TSource;
  subscribe: (listener: (snapshot: TSource) => void) => {
    unsubscribe: () => void;
  };
};

function useStoreSelector<TSource, TSelected = TSource>(
  getSource: () => StoreSource<TSource>,
  getSelector?: () => ((snapshot: TSource) => TSelected) | undefined,
): Accessor<TSelected> {
  const select = (snapshot: TSource): TSelected => {
    const selector = getSelector?.();
    return selector ? selector(snapshot) : (snapshot as unknown as TSelected);
  };
  const [selected, setSelected] = createSignal<TSelected>(
    select(getSource().get()) as Exclude<TSelected, Function>,
  );
  onSettled(() => {
    const subscription = getSource().subscribe((snapshot) => {
      setSelected(() => select(snapshot));
    });
    return () => subscription.unsubscribe();
  });
  return selected;
}

// Validator slots stay permissive (sync | async | schema | undefined) so one
// generic data type is enough; field names and values stay strictly typed.
export type AppFormOptions<TData> = FormOptions<
  TData,
  undefined | FormValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  never
>;

export type AppFormState<TData> = FormState<
  TData,
  undefined | FormValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>
>;

export type AppFieldApi<TData, TName extends DeepKeys<TData>> = FieldApi<
  TData,
  TName,
  DeepValue<TData, TName>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  never
>;

export type AppFieldOptions<
  TData,
  TName extends DeepKeys<TData>,
> = FieldApiOptions<
  TData,
  TName,
  DeepValue<TData, TName>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FieldAsyncValidateOrFn<TData, TName, DeepValue<TData, TName>>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  never
>;

export type AppFieldProps<TData, TName extends DeepKeys<TData>> = Omit<
  AppFieldOptions<TData, TName>,
  "form"
> & {
  children: (field: Accessor<AppFieldApi<TData, TName>>) => JSX.Element;
};

export type AppFormApi<TData> = FormApi<
  TData,
  undefined | FormValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  undefined | FormAsyncValidateOrFn<TData>,
  never
> & {
  Field: <TName extends DeepKeys<TData>>(
    props: AppFieldProps<TData, TName>,
  ) => JSX.Element;
  useSelector: <TSelected = AppFormState<TData>>(
    selector?: (state: AppFormState<TData>) => TSelected,
  ) => Accessor<TSelected>;
  Subscribe: <TSelected = AppFormState<TData>>(props: {
    selector?: (state: AppFormState<TData>) => TSelected;
    children: ((state: Accessor<TSelected>) => JSX.Element) | JSX.Element;
  }) => JSX.Element;
};

type AppFieldComponentProps<
  TData,
  TName extends DeepKeys<TData>,
> = AppFieldProps<TData, TName> & {
  form: AppFormApi<TData>;
};

function snapshotFieldOptions<TData, TName extends DeepKeys<TData>>(
  props: AppFieldComponentProps<TData, TName>,
): AppFieldOptions<TData, TName> {
  // Spread reads each prop in the caller's tracking scope (the update effect).
  const rest = omit(props, "children", "form");
  return { ...rest } as unknown as AppFieldOptions<TData, TName>;
}

function createReactiveField<TData, TName extends DeepKeys<TData>>(
  getOptions: () => AppFieldOptions<TData, TName>,
): Accessor<AppFieldApi<TData, TName>> {
  const field = new FieldApi(getOptions() as never) as unknown as AppFieldApi<
    TData,
    TName
  >;
  const [version, setVersion] = createSignal(0);
  let mounted = false;

  onSettled(() => {
    const unmount = field.mount();
    mounted = true;
    const subscription = field.store.subscribe(() => {
      setVersion((n) => n + 1);
    });
    return () => {
      mounted = false;
      subscription.unsubscribe();
      unmount();
    };
  });

  createEffect(
    () => getOptions(),
    (options) => {
      if (mounted) field.update(options);
    },
  );

  return () => {
    version();
    return field;
  };
}

function FieldImpl<TData, TName extends DeepKeys<TData>>(
  props: AppFieldComponentProps<TData, TName>,
) {
  const field = createReactiveField<TData, TName>(() =>
    snapshotFieldOptions(props),
  );
  return <>{props.children(field)}</>;
}

function SubscribeImpl<TSource, TSelected = TSource>(props: {
  store: StoreSource<TSource>;
  selector?: (state: TSource) => TSelected;
  children: ((state: Accessor<TSelected>) => JSX.Element) | JSX.Element;
}) {
  const selected = useStoreSelector(
    () => props.store,
    () => props.selector,
  );
  return (
    <>
      {typeof props.children === "function"
        ? props.children(selected)
        : props.children}
    </>
  );
}

/**
 * Create a TanStack Form instance wired to Solid 2 reactivity. Pass a getter
 * so reactive reads in options stay live; the form updates when they change.
 */
export function createForm<TData>(
  opts: () => AppFormOptions<TData>,
): AppFormApi<TData> {
  const fallbackFormId = createUniqueId();
  const initial = opts();
  const withId = (options: AppFormOptions<TData>) => ({
    ...options,
    formId: options.formId ?? fallbackFormId,
  });
  const api = new FormApi(
    withId(initial) as never,
  ) as unknown as AppFormApi<TData>;

  onSettled(() => api.mount());

  createEffect(
    () => opts(),
    (options) => {
      api.update(withId(options));
    },
  );

  const extended = api as AppFormApi<TData>;
  extended.Field = function Field<TName extends DeepKeys<TData>>(
    props: AppFieldProps<TData, TName>,
  ) {
    return <FieldImpl {...props} form={extended} />;
  };
  extended.useSelector = function useSelector<TSelected = AppFormState<TData>>(
    selector?: (state: AppFormState<TData>) => TSelected,
  ) {
    return useStoreSelector(
      () => api.store,
      () => selector,
    );
  };
  extended.Subscribe = function Subscribe<
    TSelected = AppFormState<TData>,
  >(props: {
    selector?: (state: AppFormState<TData>) => TSelected;
    children: ((state: Accessor<TSelected>) => JSX.Element) | JSX.Element;
  }) {
    return (
      <SubscribeImpl
        store={api.store}
        selector={props.selector}
        children={props.children}
      />
    );
  };
  return extended;
}
