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

export function AddSecret(props: {
  openSecretDrawer: boolean;
  setOpenSecretDrawer: Setter<boolean>;
}) {
  return (
    <Drawer
      side="right"
      open={props.openSecretDrawer}
      onOpenChange={props.setOpenSecretDrawer}
    >
      <DrawerContent class="w-full sm:max-w-md">
        <DrawerHeader>
          <DrawerTitle>Add secret</DrawerTitle>
          <DrawerDescription>
            Fill in the title and the secret value. Notes are optional.
          </DrawerDescription>
        </DrawerHeader>

        <div class="flex-1 overflow-y-auto px-4 py-2">
          <FieldGroup>
            {/* Type */}
            <Field>
              <FieldLabel>Type</FieldLabel>
              <SegmentedControl
                value="note" // wire
                onChange={() => {}} // wire
                options={[
                  { value: "note", label: "Note" },
                  { value: "password", label: "Password" },
                  { value: "card", label: "Card" },
                ]}
                ariaLabel="note"
              />
            </Field>

            {/* Title */}
            <Field>
              <FieldLabel>Title</FieldLabel>
              <Input placeholder="e.g. GitHub token" />
              <FieldError>{/* validation message */}</FieldError>
            </Field>

            {/* Secret value — PasswordInput has its own show/hide toggle */}
            <Field>
              <FieldLabel>Secret</FieldLabel>
              <PasswordInput placeholder="Enter the secret value" />
              <FieldError>{/* validation message */}</FieldError>
            </Field>

            {/* Notes */}
            <Field>
              <FieldLabel optional>Notes</FieldLabel>
              <Textarea placeholder="Optional context…" rows={3} />
            </Field>
          </FieldGroup>
        </div>

        <DrawerFooter>
          <DrawerClose>
            <Button variant="outline">Cancel</Button>
          </DrawerClose>
          <Button
            onClick={() => {
              /* save */
            }}
          >
            Save secret
          </Button>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  );
}
