# Sisterhood PoC

Bilingual Nuxt frontend for a community prototype and a local Mercur/Medusa multi-seller shop. English uses unprefixed routes; German uses /de. Mock community content and live commerce data remain separate.

## Requirements and local start

Node 24, pnpm 12.15.0 and the existing pnpm-lock.yaml. Live mode additionally requires the separate [Mercur backend](https://github.com/CDERC-Official/Sisterhood-PoC-Medusa-Mercur), its existing local PostgreSQL/Redis setup, an assigned Store publishable key and the intended AT/EUR region.

Copy .env.example to an ignored local .env and fill private values locally. Never commit that copy or print keys. Dependency installation, infrastructure changes and seeds require their own authorization; they are not part of starting an already prepared workspace.

```powershell
pnpm run dev --host 127.0.0.1 --port 3106
```

Validation uses the existing scripts:

```powershell
pnpm run test
pnpm run lint
pnpm run typecheck
pnpm run build
```

For a local production preview, build first and run .output/server/index.mjs with Node, the intended port and the same private environment loaded in the process. Do not overwrite output used by an existing running instance. Keep the existing preview-password middleware and hosting settings.

## Mock and live modes

NUXT_MARKETPLACE_MODE=mock is the default and needs no backend. Community, demo authentication, studio, inquiries and homepage previews retain their shared mock store. Demo authentication is not customer authentication.

Live mode requires NUXT_MARKETPLACE_MODE=mercur, NUXT_MERCUR_BASE_URL, NUXT_MERCUR_PUBLISHABLE_KEY and NUXT_MERCUR_REGION_ID. The BFF currently accepts only local HTTP backend origins. Keys stay server-side; the browser uses fixed Nuxt routes. Live failures remain visible and never silently substitute mock products. Products and offers remain limited to 100 each; pagination is not implemented.

Implemented local functions: live catalogue and details, original seller/variant/offer identities, backend prices and availability, a cart with multiple sellers, quantity changes/removal/reload, fictional AT contact/address data, seller shipping selections, system test-payment preparation, separately gated completion and a session-bound order confirmation. Existing admin and seller portals provide management functions. No production customer-session system is claimed.

The authorized test in Step 13.1 produced one new Order Group and two Seller Orders: goods EUR 68.00, shipping EUR 9.80, total EUR 77.80, commissions EUR 2.90 + EUR 3.90. This was simulated system authorization, no external payment or payout. Earlier backend test captures and shipments are separate historical tests; do not repeat them.

**Do not place another order.** Completion requires separate approval and a specific cart allowlist through private NUXT_MARKETPLACE_ALLOW_TEST_COMPLETION / NUXT_MARKETPLACE_TEST_COMPLETION_CART_ID. Both are locked by default. Cart session associations are in memory, expire after 24 hours and are lost on restart; they are not shared across instances.

## Stripe preparation and limits

Stripe.js and the installed Medusa Stripe provider are prepared for pay-in sandbox tests. System payment remains available. Stripe is disabled; real test keys and an approved order scenario are still missing. No Stripe Connect or payout provider was added.

Private frontend variables: NUXT_STRIPE_SANDBOX_ENABLED, NUXT_STRIPE_PUBLISHABLE_KEY. Backend variables belong in backend/packages/api/.env: STRIPE_SANDBOX_ENABLED, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET. Only test keys are accepted. The API must run under **Node**, because synchronous webhook signature verification failed under Bun. CLI webhook forwarding, registration/region activation, rollback and the gate before Client Secret handoff are described in [Step 14.1](docs/step14-1-stripe-sandbox-integration.md).

Elements/3D Secure and external Stripe success, decline, cancellation and end-to-end duplicate webhook handling are not yet accepted. External international pay-in, seller onboarding/KYC, bank/mobile-money payouts, tax/customs and actual international shipping remain open. Austria is the current delivery test destination; planned seller countries are Kenya/Zimbabwe in phase 1 and Gambia in phase 2. Country coverage is not provider approval.

This is **not ready for public commerce**. Direct upstream order access, persistent authenticated sessions, concurrency/reconciliation, external providers and the complete visual acceptance still require work.

## Images and visual acceptance

The existing Sisterhood design is retained. The cup uses a locally stored, explicitly labelled stock illustration from the mock inventory; its source and license are documented in [Step 15](docs/step15-live-shop-visual-completion.md). Matching images are still needed for the natural macramé wall hanging, sage linen scarf and black canvas bag. No seller-origin claims or invented categories are added. Four products currently lack categories; backend original text is retained where translations are unavailable.

Desktop/mobile browser acceptance, hydration/keyboard checks and presentation screenshots remain open because Computer Use could not reliably establish the Windows browser URL. HTTP/SSR checks do not replace this visual acceptance.

## Evidence and repository safety

[Developer handover, preview access and local setup](docs/step16-2-developer-handover.md)

- [Live detail and cart](docs/step12-live-detail-cart.md)
- [Checkout preparation](docs/step13-checkout-shipping-payment.md)
- [Authorized local order verification](docs/step13-1-order-completion-verification.md)
- [Payment/payout research](docs/step14-payment-payout-integration-preparation.md)
- [Stripe implementation and setup](docs/step14-1-stripe-sandbox-integration.md)
- [Visual work and missing assets](docs/step15-live-shop-visual-completion.md)
- [Current Git backup checks and push hold](docs/step16-git-backup-verification.md)

Older reports describe their historical scope and test counts. Use the current report for current validation. The pilot import remains blocked. Never commit .env, private configuration, test journals, logs, database exports, .cache, dependencies or generated output. Pushes can trigger hosting integrations: check deployment behavior before pushing any branch; no deployment is authorized by the local PoC work.
