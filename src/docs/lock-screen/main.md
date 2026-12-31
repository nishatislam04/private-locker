1. lock screen

- [x] On first load, the user is locked out.
- [x] They see a passphrase input and an Unlock button.
- [] Submitting triggers a simulated async check (e.g. a sleep).
- [x] If the passphrase is wrong, an inline error appears.
  - [] on multiple incorrect attempt (3), show a timeout with input and unlock btn locked out [LATER]
- [x] If it is correct, the vault opens.
