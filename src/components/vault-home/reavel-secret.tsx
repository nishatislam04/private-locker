import { Setter, Show } from "solid-js";
import { Badge } from "@/components/ui/badge";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";

export function ReavelSecret(props: {
  item: {
    type: "note" | "password" | "card";
    title: string;
    secret: string;
    notes: string;
  };
  reavelTargetDrawerOpen: boolean;
  setReavelTargetDrawerOpen: Setter<boolean>;
}) {
  return (
    <Drawer
      side="right"
      open={props.reavelTargetDrawerOpen}
      onOpenChange={props.setReavelTargetDrawerOpen}
    >
      <DrawerContent class="w-full sm:max-w-md">
        <DrawerHeader>
          <div class="flex items-center gap-2">
            <DrawerTitle>{props.item.title}</DrawerTitle>
            <Badge
              size="xs"
              variant={
                props.item.type === "note"
                  ? "info"
                  : props.item.type === "password"
                    ? "warning"
                    : "primary"
              }
            >
              {props.item.type === "note"
                ? "Note"
                : props.item.type === "password"
                  ? "Password"
                  : "Card"}
            </Badge>
          </div>
          <DrawerDescription>Secret value</DrawerDescription>
        </DrawerHeader>

        <div class="flex-1 overflow-y-auto space-y-4 px-4 py-2">
          <div>
            <p class="mb-1 text-xs font-medium text-muted-foreground">Secret</p>
            <p class="rounded-md bg-muted p-3 font-mono text-sm break-all">
              {props.item.secret}
            </p>
          </div>

          <Show when={props.item.notes}>
            <div>
              <p class="mb-1 text-xs font-medium text-muted-foreground">
                Notes
              </p>
              <p class="text-sm">{props.item.notes}</p>
            </div>
          </Show>
        </div>

        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Close</Button>
          </DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
