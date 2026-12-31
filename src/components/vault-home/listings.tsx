import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Eye, Pencil, Trash2 } from "@lucide/solid";
import { Setter, Show } from "solid-js";
import { Button } from "../ui/button";

type SecretType = "note" | "password" | "card";

interface Secret {
  id: string;
  type: SecretType;
  title: string;
  secret: string;
  notes: string;
}

function typeBadgeVariant(type: SecretType) {
  return type === "note" ? "info" : type === "password" ? "warning" : "primary";
}

function typeLabel(type: SecretType) {
  return type === "note" ? "Note" : type === "password" ? "Password" : "Card";
}

export function SecretListings(props: {
  item: Secret;
  setReavelTargetDrawerOpen: Setter<boolean>;
  setEditTargetDrawerOpen: Setter<boolean>;
  setDeleteTargetDrawerOpen: Setter<boolean>;
}) {
  return (
    <Card variant="outline">
      <CardHeader>
        <div class="flex items-center gap-2">
          <CardTitle class="truncate">{props.item.title}</CardTitle>
          <Badge size="xs" variant={typeBadgeVariant(props.item.type)}>
            {typeLabel(props.item.type)}
          </Badge>
        </div>
      </CardHeader>

      {/* 2-column: content (left) | actions (right). Stacks on mobile. */}
      <CardContent class="flex gap-3 sm:items-center sm:justify-between">
        <div class="min-w-0 flex-1">
          <p class="font-mono text-sm text-muted-foreground">
            ••••••••••••••••
          </p>
          <Show when={props.item.notes}>
            <p class="mt-1 text-xs text-muted-foreground">{props.item.notes}</p>
          </Show>
        </div>

        <div class="flex justify-center items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Reveal secret"
            onClick={() => {
              props.setReavelTargetDrawerOpen(true);
            }}
          >
            <Eye class="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Edit secret"
            onClick={() => {
              props.setEditTargetDrawerOpen(true);
            }}
          >
            <Pencil class="size-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Delete secret"
            class="text-destructive hover:bg-destructive/10 hover:text-destructive"
            onClick={() => {
              props.setDeleteTargetDrawerOpen(true);
            }}
          >
            <Trash2 class="size-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
