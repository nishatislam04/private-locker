import { For, Show, Switch, Match, createSignal, Setter } from "solid-js";

import { Button } from "@/components/ui/button";
import { SearchField } from "@/components/ui/search-field";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { EmptyState } from "@/components/ui/empty-state";
import { SecretListings } from "./listings";
import { Lock, Plus } from "@lucide/solid";
import { AddSecret } from "./add-secret";
import { EditSecret } from "./edit-secret";
import { ReavelSecret } from "./reavel-secret";
import { DeleteSecret } from "./delete-secret";

// ─────────────────────────────────────────────────────────────────────────────
// Dummy data — replace with your store
// ─────────────────────────────────────────────────────────────────────────────
type SecretType = "note" | "password" | "card";

interface Secret {
  id: string;
  type: SecretType;
  title: string;
  secret: string;
  notes: string;
}

const DUMMY_SECRETS: Secret[] = [
  {
    id: "1",
    type: "note",
    title: "Recovery codes",
    secret: "XXXX-XXXX-XXXX-XXXX",
    notes: "",
  },
  {
    id: "2",
    type: "password",
    title: "GitHub token",
    secret: "ghp_xxxxxxxxxxxxxxxxxxxx",
    notes: "Personal access token",
  },
  {
    id: "3",
    type: "card",
    title: "Visa •••• 4242",
    secret: "4242424242424242",
    notes: "Expires 12/28",
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// VaultHome — the full vault view
// ─────────────────────────────────────────────────────────────────────────────
export default function VaultHome(props: {
  setShowLockScreen: Setter<boolean>;
  setPasswordInput: Setter<string>;
}) {
  // ── Dummy reactive-looking values — replace with your signals/store ──
  const secrets = () => DUMMY_SECRETS;
  const filtered = () => DUMMY_SECRETS; // wire to createMemo(search + store)
  const searchQuery = () => ""; // wire to a signal
  const hasSearch = () => searchQuery().trim().length > 0;
  const [openSecretDrawer, setOpenSecretDrawer] = createSignal(false);
  const [reavelTarget, setReavelTarget] = createSignal(secrets()[0]);
  const [reavelTargetDrawerOpen, setReavelTargetDrawerOpen] =
    createSignal(false);
  const [editTarget, setEditTarget] = createSignal(secrets()[0]);
  const [editTargetDrawerOpen, setEditTargetDrawerOpen] = createSignal(false);
  const [deleteTarget, setDeleteTarget] = createSignal(secrets()[0]);
  const [deleteTargetDrawerOpen, setDeleteTargetDrawerOpen] =
    createSignal(false);

  return (
    <div class="mx-auto flex min-h-screen max-w-3xl flex-col gap-6 px-6 py-8">
      {/* ── 2.1 Header: vault name + Lock + Add secret ─────────────────── */}
      <header class="flex items-center justify-between gap-4">
        <h1 class="text-lg font-semibold tracking-tight">My Vault</h1>

        <div class="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label="Lock vault"
            onClick={() => {
              props.setShowLockScreen(true);
              props.setPasswordInput("nishat"); // ! need to remove this hardcore input later
            }}
          >
            <Lock class="size-4" />
          </Button>
          <Button
            size="icon"
            aria-label="Add secret"
            onClick={() => {
              setOpenSecretDrawer(true);
            }}
          >
            <Plus class="size-4" />
          </Button>
          <ThemeToggle modes="binary" />
        </div>
      </header>

      {/* ── 2.4 Search field ───────────────────────────────────────────── */}
      <SearchField
        placeholder="Search secrets…"
        value={searchQuery()}
        onChange={() => {
          /* wire to search signal */
        }}
      />

      {/* ── 2.5 + 2.6 List of secret cards ─────────────────────────────── */}
      <Show
        when={filtered().length > 0}
        fallback={
          /* ── 2.7 Empty state ─────────────────────────────────────────── */
          <Switch>
            <Match when={hasSearch()}>
              <EmptyState
                title="No secrets match your search"
                description="Try a different title or clear the search."
              />
            </Match>
            <Match when={!hasSearch()}>
              <EmptyState
                title="No secrets yet"
                description="Add your first note, password, or card to get started."
                action={
                  <Button
                    onClick={() => {
                      /* open add-secret modal */
                    }}
                  >
                    Add secret
                  </Button>
                }
              />
            </Match>
          </Switch>
        }
      >
        <div class="grid grid-cols-1 gap-3">
          <For each={filtered()}>
            {(item) => (
              <SecretListings
                item={item}
                setReavelTargetDrawerOpen={setReavelTargetDrawerOpen}
                setEditTargetDrawerOpen={setEditTargetDrawerOpen}
                setDeleteTargetDrawerOpen={setDeleteTargetDrawerOpen}
              />
            )}
          </For>
        </div>
      </Show>

      {/* overlays — open driven by your signals */}
      <AddSecret
        openSecretDrawer={openSecretDrawer()}
        setOpenSecretDrawer={setOpenSecretDrawer}
      />
      <ReavelSecret
        item={reavelTarget()}
        reavelTargetDrawerOpen={reavelTargetDrawerOpen()}
        setReavelTargetDrawerOpen={setReavelTargetDrawerOpen}
      />
      <EditSecret
        item={editTarget()}
        editTargetDrawerOpen={editTargetDrawerOpen()}
        setEditTargetDrawerOpen={setEditTargetDrawerOpen}
      />
      <DeleteSecret
        title={deleteTarget()?.title}
        deleteTargetDrawerOpen={deleteTargetDrawerOpen()}
        setDeleteTargetDrawerOpen={setDeleteTargetDrawerOpen}
      />
    </div>
  );
}
