import type { JSX, ValidComponent } from "@solidjs/web";
import { dynamic } from "@solidjs/web";
import { Show, omit } from "solid-js";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";
import { useFormatLocale } from "./locale-provider";

export const badgeVariants = cva(
  "group/badge inline-flex w-fit max-w-full shrink-0 items-center justify-center gap-1.5 overflow-hidden rounded-control-sm font-medium whitespace-nowrap tabular-nums icon-bold transition-[box-shadow,background-color] [&>svg]:pointer-events-none [&>svg]:size-3.5",
  {
    variants: {
      variant: {
        chip: "bg-muted text-foreground [a]:hover:bg-accent focus-key:focus-border",
        primary:
          "bg-primary text-primary-foreground [a]:hover:bg-primary-hover focus-gap-primary focus-key:focus-border-solid",
        success:
          "bg-success text-success-foreground [a]:hover:bg-success-hover focus-gap-success focus-key:focus-border-solid",
        warning:
          "bg-warning text-warning-foreground [a]:hover:bg-warning-hover focus-gap-warning focus-key:focus-border-solid",
        destructive:
          "bg-destructive text-destructive-foreground [a]:hover:bg-destructive-hover focus-gap-destructive focus-key:focus-border-solid",
        outline:
          "bg-secondary/55 text-muted-foreground [a]:hover:bg-secondary focus-key:focus-border",
        // Soft status tints: a pale fill with matching text, for statuses in dense lists.
        info: "bg-info-subtle text-info-text focus-key:focus-border",
        "success-soft":
          "bg-success-subtle text-success-text focus-key:focus-border",
        "warning-soft":
          "bg-warning-subtle text-warning-text focus-key:focus-border",
        "destructive-soft":
          "bg-destructive-subtle text-destructive-text focus-key:focus-border",
      },
      size: {
        default:
          "h-6 px-2 text-ui-sm has-data-[slot=badge-avatar]:ps-1 has-data-[slot=avatar]:ps-1 [&>[data-slot=avatar]]:size-4",
        sm: "h-5 px-1.5 text-ui-xs has-data-[slot=badge-avatar]:ps-0.75 has-data-[slot=avatar]:ps-0.75 [&>[data-slot=avatar]]:size-3.5 [&>svg]:size-3",
        xs: "h-3.5 px-1 text-ui-xs has-data-[slot=badge-avatar]:ps-0.50 has-data-[slot=avatar]:ps-0.50 [&>[data-slot=avatar]]:size-3 [&>svg]:size-3",
        // my-lockers additions: tiny label and roomy responsive labels.
        "2xs":
          "h-3.5 gap-1 px-1 text-ui-2xs has-data-[slot=badge-avatar]:ps-0.5 has-data-[slot=avatar]:ps-0.5 [&>[data-slot=avatar]]:size-2.5 [&>svg]:size-2.5",
        lg: "h-7 gap-2 px-2.5 text-ui has-data-[slot=badge-avatar]:ps-1.5 has-data-[slot=avatar]:ps-1.5 [&>[data-slot=avatar]]:size-5 [&>svg]:size-4",
        "2xl":
          "h-8 gap-2 px-3 text-body has-data-[slot=badge-avatar]:ps-2 has-data-[slot=avatar]:ps-2 [&>[data-slot=avatar]]:size-5 [&>svg]:size-4 sm:h-9 sm:gap-2.5 sm:px-4 sm:[&>svg]:size-5",
      },
      count: { true: "min-w-6 justify-center rounded-full px-1.5", false: "" },
      // my-lockers additions: strip the tone fill while keeping the variant's text colour.
      transparent: { true: "bg-transparent! [a]:hover:bg-fill-hover", false: "" },
    },
    compoundVariants: [
      { count: true, size: "sm", class: "min-w-5 px-1" },
      // my-lockers additions: transparent solid tones keep their status colour via the text role.
      { transparent: true, variant: "primary", class: "text-primary-text" },
      { transparent: true, variant: "success", class: "text-success-text" },
      { transparent: true, variant: "warning", class: "text-warning-text" },
      {
        transparent: true,
        variant: "destructive",
        class: "text-destructive-text",
      },
    ],
    defaultVariants: {
      variant: "chip",
      size: "default",
      count: false,
      transparent: false,
    },
  },
);

export type BadgeProps = JSX.HTMLAttributes<HTMLElement> &
  Omit<VariantProps<typeof badgeVariants>, "count"> & {
    /** Render as another element or component, e.g. `"a"` for a link chip. */
    as?: ValidComponent;
    href?: string;
    /** A small dot in the text colour before the label. */
    dot?: boolean;
    /** The dot pulses softly, for running, live and recording states. Implies `dot`. */
    live?: boolean;
    /** Makes it a round count: the number replaces the label, shown as `max+` above `max`. */
    count?: number;
    /** The highest count shown in full. Default 99. */
    max?: number;
    /** Drop the fill so the badge sits on whatever is behind it. Default false. */
    transparent?: boolean;
  };

/** 7 · 1,234 · 99+: whole numbers, never below zero, in the reader's own digits. */
function formatCount(count: number, max: number, locale: string) {
  const n = Math.max(0, Math.floor(count));
  const top = Math.max(0, Math.floor(Number.isFinite(max) ? max : 99));
  const format = (v: number) => new Intl.NumberFormat(locale).format(v);
  return n > top ? `${format(top)}+` : format(n);
}

/**
 * A short label: a status, a count, a category. Solid variants for emphasis, soft tints for statuses in
 * dense rows, `dot` / `live` for state, `count` for a round number pill.
 */
export function Badge(props: BadgeProps) {
  const locale = useFormatLocale();
  const rest = omit(
    props,
    "class",
    "variant",
    "size",
    "transparent",
    "as",
    "dot",
    "live",
    "count",
    "max",
    "children",
  );
  const Tag = dynamic(() => props.as ?? "span");
  const isCount = () =>
    typeof props.count === "number" && Number.isFinite(props.count);
  return (
    <Tag
      data-slot="badge"
      data-variant={props.variant ?? "chip"}
      data-size={props.size ?? "default"}
      data-transparent={props.transparent ? "" : undefined}
      class={cn(
        badgeVariants({
          variant: props.variant,
          size: props.size,
          count: isCount(),
          transparent: props.transparent,
        }),
        props.class,
      )}
      {...rest}
    >
      <Show when={!isCount() && (props.dot || props.live)}>
        <span
          data-slot="badge-dot"
          aria-hidden="true"
          class="relative size-1.5 shrink-0 rounded-full bg-current"
        >
          <Show when={props.live}>
            <span class="absolute inset-0 animate-ping rounded-full bg-current opacity-50 [animation-duration:1.8s] motion-reduce:hidden" />
          </Show>
        </span>
      </Show>
      <Show when={isCount()} fallback={props.children}>
        {formatCount(props.count!, props.max ?? 99, locale())}
      </Show>
    </Tag>
  );
}

/** Small round mark at the start of a chip, e.g. a vendor initial. */
export function BadgeAvatar(props: JSX.HTMLAttributes<HTMLSpanElement>) {
  const rest = omit(props, "class");
  return (
    <span
      data-slot="badge-avatar"
      class={cn(
        "inline-flex size-4 items-center justify-center rounded-full bg-foreground text-ui-2xs leading-none font-semibold text-background group-data-[size=sm]/badge:size-3.5 group-data-[size=2xs]/badge:size-2.5 group-data-[size=lg]/badge:size-5 group-data-[size=2xl]/badge:size-6",
        props.class,
      )}
      {...rest}
    />
  );
}
