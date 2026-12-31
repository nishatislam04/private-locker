import { createSignal, Setter, Show, Signal } from "solid-js";
import { Lock } from "@lucide/solid";
import { PasswordInput } from "@/components/ui/password-input";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import VaultHome from "./vault-home/vault-home";

export default function LockScreen(props: {
  showLockScreen: boolean;
  setShowLockScreen: Setter<boolean>;
  passwordInput: string;
  setPasswordInput: Setter<string>;
}) {
  const savedPassword = localStorage.getItem("password-input") ?? null;
  const [passwordInputError, setPasswordInputError] = createSignal("");

  function handleUnlockVault() {
    const isBlankInput = props.passwordInput.trim() === "";
    const alreadySavedPassword = savedPassword !== null;

    if (isBlankInput) return;

    if (alreadySavedPassword) {
      const correctPassword = props.passwordInput === savedPassword;
      if (correctPassword) props.setShowLockScreen(false);
      else {
        props.setPasswordInput("");
        setPasswordInputError("password wrong. please try again.");
        return;
      }
    }

    // we dont have password saved yet
    // save password
    localStorage.setItem("password-input", props.passwordInput);
    props.setPasswordInput("");
    props.setShowLockScreen(false);
  }

  return (
    <Show
      when={props.showLockScreen}
      fallback={
        <VaultHome
          setShowLockScreen={props.setShowLockScreen}
          setPasswordInput={props.setPasswordInput}
        />
      }
    >
      <Dialog open onOpenChange={(open) => !open && handleUnlockVault()}>
        <DialogContent size="sm" showClose={false}>
          <DialogHeader>
            <DialogTitle>Unlock vault</DialogTitle>
            <DialogDescription>
              Enter your passphrase to continue.
            </DialogDescription>
          </DialogHeader>

          <Field invalid={passwordInputError().length > 0}>
            <FieldLabel>Passphrase</FieldLabel>

            <PasswordInput
              value={props.passwordInput}
              onInput={(e) => props.setPasswordInput(e.currentTarget.value)}
              autocomplete="current-password"
              onKeyDown={(e) => {
                const enterKey = e.code === "Enter";
                if (enterKey) {
                  e.preventDefault();
                  handleUnlockVault();
                }
              }}
            />

            <Show when={passwordInputError().length > 0}>
              <FieldError>{passwordInputError()}</FieldError>
            </Show>
          </Field>

          <Button
            variant="default"
            size="xl"
            type="button"
            class="mt-2 w-full"
            onClick={handleUnlockVault}
          >
            <Lock size={16} />
            Unlock
          </Button>

          {/* Last in DOM so focus starts in the passphrase field, shown first at the top-right. */}
          <div
            data-slot="dialog-theme-row"
            class="sticky top-0 z-10 order-first -mb-4 flex h-0 shrink-0 justify-end"
          >
            <ThemeToggle
              modes="binary"
              variant="ghost"
              class="-me-1.5 -mt-1.5"
            />
          </div>
        </DialogContent>
      </Dialog>
    </Show>
  );
}
