# Sisterhood Project Rules

## Project Overview
- Sisterhood is a bilingual community and maker marketplace prototype. Preserve the distinction between fictional demo content and live commerce data.
- Work only within the requested scope. Do not change existing application code unless a subsequent task explicitly requests it; the project-rules setup authorizes only this file.

## Technology Stack
- Nuxt 4, Vue 3, TypeScript, Nuxt UI 4, Tailwind CSS 4, and `@nuxtjs/i18n`; use the existing configuration and versions in `package.json`.
- Use pnpm (`packageManager: pnpm@12.15.0`) and the existing `pnpm-lock.yaml`. Do not introduce another package manager or lockfile.
- Mercur/Medusa is the separate marketplace backend. Do not assume its source or infrastructure is part of this frontend repository.
- No new dependencies without explicit approval, including SDKs, test tools, or packages suggested by skills.

## Architecture and Responsibilities
- `app/pages/` owns routes; `app/components/` owns reusable UI; `app/composables/` owns feature access and state coordination; `app/utils/` owns pure helpers; `app/data/` holds demo data and copy.
- Preserve the BFF flow: browser/SSR -> fixed `/api/marketplace` routes -> explicit Mercur Store endpoints. Keep transport in `server/utils/mercur-client.ts`, catalog validation/mapping in `server/utils/marketplace-mapper.ts`, cart/checkout coordination in their existing server utilities, and public contracts in `shared/types/marketplace.ts`.
- Keep the live catalog read model separate from the mock domain in `shared/types/index.ts`. Preserve product/variant/offer/seller identities; never invent a mock user or `makerId` to represent a commerce seller.
- `useMarketplaceCatalog` uses SSR-aware `useFetch` and its payload for hydration. Preserve one server-selected source and the existing local-origin restriction; no generic proxy or direct browser-to-Mercur replacement.
- Keep `mock` as the default (`NUXT_MARKETPLACE_MODE`); enable `mercur` only explicitly. Mock mode must work without the backend. Show live errors rather than silently substituting mock products.
- Keep homepage, community, demo auth, studio, inquiries, and mock product details on the shared mock store. Preserve SSR seeding and client-only localStorage hydration; never write live data into the demo snapshot.
- Steps 12–15 added local live details, isolated carts, gated test checkout and disabled Stripe-sandbox preparation. Preserve their server-side session, revision and per-cart completion gates. New commerce changes and any further order still require explicit scope/approval; production customer authentication and seller writes are not part of this frontend. Do not connect live IDs to mock inquiry actions.
- Preserve backend-calculated prices and offer availability. The current contract uses major currency units (`29` means EUR 29); do not apply an assumed factor of 100 or invent missing content.

## Coding Standards
- Follow `.editorconfig`: UTF-8, LF, two spaces, final newline. Follow the existing ESLint rules, single-quoted TypeScript strings, and no trailing commas.
- Use typed Vue Composition API patterns, existing Nuxt conventions, and shared domain types. Validate unknown upstream data at the server boundary; avoid weakening types to bypass errors.
- Reuse Nuxt UI components, current design tokens, self-hosted Manrope, and existing responsive/accessibility patterns. Keep pages focused and put reusable logic in composables or pure helpers.
- For UI design work, read `.agents/skills/frontend-design/SKILL.md`; apply its design and visual review guidance within the established Sisterhood identity and task scope.
- Do not hand-edit generated output in `.nuxt/`, `.output/`, or `node_modules/`.

## Git Workflow
- Inspect the current branch and `git status` before work; inspect the final diff and status afterward. Preserve all pre-existing tracked and untracked local changes.
- Stay on the current branch. No branch switches. Never run `git reset`, `git restore`, or `git clean`.
- No commits, pushes, or deployments without explicit approval. A push can trigger a preview deployment; do not infer deployment authorization from local implementation work.
- Do not change Docker containers, databases, or volumes. Do not start, stop, recreate, migrate, reseed, or delete backend infrastructure or data.

## Security and Privacy
- Never print, log, commit, or embed credentials, passwords, tokens, or keys in source. Use ignored local environment files or private server runtime configuration; `.env.example` contains placeholders only.
- Keep Mercur configuration and its publishable key server-side. Do not expose them through `runtimeConfig.public`, SSR payloads, browser storage, or public DTOs; never use admin/vendor credentials in the frontend.
- Do not forward browser Authorization, cookies, or `x-seller-id` to Mercur. Keep fixed allowlisted routes, mutation-origin validation, timeouts, disabled redirects/retries, sanitized errors, and `Cache-Control: no-store`. Stripe's narrowly validated Client Secret handoff is POST-only, per-session and separately completion-gated; never put it in SSR/shared state.
- Return only validated public fields. Exclude private account/seller details, inventory internals, raw upstream responses, and stack traces.
- Demo auth is not production authentication. Use fictional data for mock accounts; never place real credentials or personal data in the mock store.
- Preserve the preview-password middleware. Do not add prerendering that bypasses it or change hosting/password settings without explicit scope and approval.

## Testing and Quality Assurance
- Use the actual `package.json` scripts for authorized application changes:

  | Command | Script |
  | --- | --- |
  | `pnpm run test` | `vitest run` |
  | `pnpm run lint` | `eslint .` |
  | `pnpm run typecheck` | `nuxt typecheck` |
  | `pnpm run build` | `nuxt build` |

- Vitest runs `app/**/*.test.ts` and `server/**/*.test.ts` in Node. Add meaningful coverage for changed logic, especially source separation, mapper validation, prices, identities, and upstream failures; mock upstream calls by default.
- CI currently runs lint, typecheck, and tests on Node 24; production build is a separate local check. Report checks actually run and their results, without treating historical reports as current evidence.
- For UI changes, verify DE/EN, mobile/desktop, keyboard use, loading/empty/error states, SSR refresh/hydration, and mock regressions. Live catalog acceptance must remain read-only and must not mutate the backend.
- Read `.agents/skills/adding-e2e-tests/SKILL.md` when asked to set up Playwright. Adapt its npm examples to pnpm. Playwright and `test:e2e` are not currently configured; do not claim or run that script, or install tooling without approval.
- For documentation-only work, verify content, scope, and Git diff/status; application tests/builds are unnecessary unless the change affects application behavior.

## Internationalization
- Preserve English as the unprefixed default and German under `/de`, using `prefix_except_default`; keep browser language detection disabled.
- Add UI translations in both `i18n/locales/en.json` and `de.json`; preserve the existing home/layout copy modules and `LocaleString`/locale helpers for bilingual demo fields.
- Use existing locale-aware navigation and switcher helpers. Preserve the locale through links, redirects, and query parameters.
- Preserve original community/backend text when translations are unavailable. Keep explicit, localized fallbacks; do not fabricate translations, locations, categories, images, or converted prices.

## Documentation
- Read the relevant `docs/` files before changes. `README.md` now documents the local PoC start and current limits; reconcile it with current code and the latest integration report. Earlier step reports describe historical scope and test results.
- Consult `docs/step11-1-integration-analysis.md` for rationale and `docs/step11-2-live-catalog.md` for the implemented catalog and its limits. Earlier plans and test counts are historical; verify against current code. The later report supersedes the earlier prerender/branch assumptions.
- Use `docs/homepage.md`, `docs/members.md`, `docs/about.md`, and MVP stories/manual test guidance for feature context; reconcile older mock-only scope statements with the isolated live catalog.
- Document changed contracts, configuration names (without values), scope, validation, and known limitations when authorized work changes them. Do not expand a documentation-only task into code or infrastructure changes.

## Definition of Done
- The requested scope is complete, with no unrelated edits or overwritten local work; review the final diff/status against the initial state.
- Applicable checks pass, or failures and unperformed checks are clearly reported. Changed UI preserves accessibility, both locales, mock behavior, and the BFF/security boundaries.
- Relevant documentation matches the result; no credentials or private data are exposed, and no unapproved dependency or infrastructure changes occurred.
- Report the result, verification, Git status, and open points. Leave commits, pushes, deployments, and branch changes undone unless separately authorized under these rules.
