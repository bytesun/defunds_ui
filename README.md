# Defunds UI

One static SvelteKit frontend for Vercel and ICP. Both use `npm ci` and `npm run build` (output `dist`).

## ICP deployment (existing canister only)

Copy the existing `canister_ids.json` from the original Defunds checkout, or create a local file containing `{"frontend":{"ic":"YOUR_EXISTING_FRONTEND_CANISTER_ID"}}` with the actual ID. This file is ignored by git. Verify `dfx canister id frontend --ic` matches the existing frontend before deployment. Do not deploy without that mapping. Use an authorized controller identity.

```sh
npm ci
npm run build
dfx canister id frontend --ic
dfx deploy frontend --ic
```

Vercel uses the existing vercel.json. CI builds only and does not deploy ICP. Preserve the existing Internet Identity derivation origin and verify that the canonical origin's alternative-origins allowlist includes the actual ICP and Vercel origins before login testing. Verify direct navigation and refresh of dynamic routes on the ICP gateway before production use. Both deployments use the configured mainnet backend.
