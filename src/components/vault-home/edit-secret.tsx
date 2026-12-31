import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerFooter,
  DrawerClose,
} from "@/components/ui/drawer";
import {
  Field,
  FieldLabel,
  FieldError,
  FieldGroup,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PasswordInput } from "@/components/ui/password-input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Button } from "@/components/ui/button";
import { Setter } from "solid-js";

export function EditSecret(props: {
  item: { type: string; title: string; secret: string; notes: string };
  editTargetDrawerOpen: boolean;
  setEditTargetDrawerOpen: Setter<boolean>;
}) {
  return (
    <Drawer
      side="right"
      open={props.editTargetDrawerOpen}
      onOpenChange={props.setEditTargetDrawerOpen}
    >
      <DrawerContent class="w-full sm:max-w-md">
        <DrawerHeader>
          <DrawerTitle>Edit secret</DrawerTitle>
          <DrawerDescription>
            Update the fields below. Changes are applied when you save.
          </DrawerDescription>
        </DrawerHeader>

        <div class="flex-1 overflow-y-auto px-4 py-2">
          <FieldGroup>
            <Field>
              <FieldLabel>Type</FieldLabel>
              <SegmentedControl
                value={props.item.type} // initial value
                onChange={() => {}} // wire
                options={[
                  { value: "note", label: "Note" },
                  { value: "password", label: "Password" },
                  { value: "card", label: "Card" },
                ]}
                ariaLabel="type"
              />
            </Field>

            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input defaultValue={props.item.title} />
              <FieldError>{/* validation message */}</FieldError>
            </Field>

            <Field>
              <FieldLabel>Secret</FieldLabel>
              <PasswordInput defaultValue={props.item.secret} />
              <FieldError>{/* validation message */}</FieldError>
            </Field>

            <Field>
              <FieldLabel optional>Notes</FieldLabel>
              <Textarea defaultValue={props.item.notes} rows={3} />
            </Field>
          </FieldGroup>
        </div>

        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
          <Button
            onClick={() => {
              /* update */
            }}
          >
            Update secret
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
