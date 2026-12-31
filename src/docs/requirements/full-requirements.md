# app story - requirements

## feature

1. lock screen

1.1 On first load, the user is locked out.
1.2 They see a passphrase input and an Unlock button.
1.3 Submitting triggers a simulated async check (e.g. a sleep).
1.4 If the passphrase is wrong, an inline error appears.
1.5 If it is correct, the vault opens.

2. vault view

2.1 A header with the vault name,
2.2 a Lock button (returns to the lock screen),
2.3 an Add secret button.

2.4 A search field that filters the list as the user types.

2.5 The list of secrets, each shown as a card with its type badge (Note / Password / Card), title, and a masked value.
2.6 Each card has Reveal, Edit, and Delete actions.

2.7 An empty state when there are no secrets (or no search matches).

3. add / edit form

3.1 Opens as a modal overlay.
3.2 The user picks a type, fills in a title, the secret value, and optional notes.
3.3 The form validates that title and secret are non-empty. Saving updates the list.

4. reveal

4.1 Clicking Reveal on a card temporarily unmasks the secret value;
4.2 clicking again masks it.
4.3 This state lives per card, not globally.

5. delete

5.1 Removes the secret from the list immediately (with a small confirmation step).

## data model

```ts
{
  id: string,
  type: "note" | "password" | "card",
  title: string,
  secret: string,
  notes: string
}
```

## suggested next features - learning roadmap

Ideas to squeeze more learning out of the same app. Nothing here is required - pick what looks fun. Grouped by what it teaches.

### solidjs 2

1. Persist the vault: load secrets from IndexedDB with `createResource` + `<Suspense>`, write back with `createStore` / `createEffect`. This is the natural next step after the in-memory list.
2. Derived state: `createMemo` for the search/filter list, type counts, category tabs.
3. Idle auto-lock: a signal + `createEffect` timer that returns to the lock screen after N minutes of no input, reset on any interaction.
4. Keyboard shortcuts (`Ctrl/Cmd+K` focus search, `Esc` closes the modal) with listeners cleaned up in `onCleanup`.
5. Animated transitions between lock screen and vault - the `motion` package is already installed.
6. Multi-language UI - `@solid-primitives/i18n` is already installed, so this is nearly free.
7. A long secret list to feel the difference between `<For>` and `<Index>` re-renders (virtualized list).
8. Optimistic delete with an undo toast instead of the confirmation step.
9. Add a router: `/vault`, `/settings`, `/about` - learn lazy routes and code splitting.
10. PWA: installable + offline via a service worker, which fits a fully client-side app.

### client-side security

1. Replace the simulated passphrase check with real crypto: derive a key from the passphrase (PBKDF2 / scrypt / Argon2) and encrypt every secret with AES-GCM via the Web Crypto API.
2. Keep the derived key in memory only; locking clears it. Then inspect IndexedDB in devtools to see what "encryption at rest" actually buys you.
3. Failed-attempt rate limit / lockout with a growing backoff timer.
4. Lock on tab close, tab hide (`visibilitychange`), and context loss - not just the Lock button.
5. Password generator using `crypto.getRandomValues`, plus a rough strength meter.
6. TOTP (authenticator) codes - HMAC-SHA1 through Web Crypto, no dependencies.
7. Copy-to-clipboard that clears the clipboard after a few seconds.
8. Encrypted backup: export / import the whole vault as a single encrypted file.
9. Move heavy crypto into a Web Worker so the UI never janks.
10. Threat-model write-up in `src/docs`: XSS, malicious browser extensions, why browser-only security has hard limits - the honest "what this can and cannot protect you from" doc.
