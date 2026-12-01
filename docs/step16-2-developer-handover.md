# Sisterhood – Übergabe für die gemeinsame Entwicklung

Stand: 01.12.2026. Nur lokale Tests und ein separates Vercel-Preview, kein Produktionsbetrieb.

## Links und geprüfter Stand

| Zweck | Link / Stand |
| --- | --- |
| Frontend | [Sisterhood-Platform, feature/mercur-integration](https://github.com/CDERC-Official/Sisterhood-Platform/tree/feature/mercur-integration) |
| Backend | [Sisterhood-PoC-Medusa-Mercur, feature/sisterhood-demo-data-import](https://github.com/CDERC-Official/Sisterhood-PoC-Medusa-Mercur/tree/feature/sisterhood-demo-data-import) |
| Vercel-Preview | https://sisterhood-platform-git-feature-mercur-integration-grace-02b8.vercel.app |
| Anwendungsstand Frontend | `7ba1829` plus Dokumentation `cf7b5b6`; beide erfolgreich gepusht |
| Backend-Head | `ddc3a610c11a435305b763c93338d8fc8265174d`, remote verifiziert |
| Unveränderter Frontend-main | `898c509a9d4090397f106c9e54301a17a9d4ecb7`, vor/nach Feature-Push identisch |

Für das **private Backend ist eine eigene GitHub-Zugriffsberechtigung** nötig.
Der Repository-Link allein erteilt keinen Zugriff. Keine Zugangsdaten über Git austauschen.
Contact-/FAQ-Änderungen auf dem neueren Remote-main wurden nicht in den Feature-Branch gemergt.

### Preview-Abnahme

Vercel meldete für `cf7b5b6` ein erfolgreiches Deployment; die GitHub-CI war ebenfalls
erfolgreich. [Deploymentdetails](https://vercel.com/grace-02b8/sisterhood-platform/93N3cKCZXgBFNdz5tfNhG7W8SEE6).
Anonyme Aufrufe von `/`, `/products`, einem Mock-Detail und `/api/marketplace/products`
lieferten 302; das geprüfte Weiterleitungsziel ist `vercel.com/sso-api`.
Damit wurde der äußere Vercel-Zugangsschutz nachgewiesen, **nicht** der zusätzliche
Nuxt-Basic-Auth-Passwortschutz hinter dieser Schranke. Keine vertraulichen
Anwendungsantworten wurden bei diesen anonymen Prüfungen ausgeliefert.

Der Browser-Versuch scheiterte erneut an der Windows-URL-Sicherheitsprüfung von
Computer Use. Daher sind Startseite, Marketplace, Details und Mock-/Live-Modus
innerhalb der geschützten Preview noch nicht visuell verifiziert. Mock ist der
Code-Default; die tatsächliche Vercel-Umgebung wurde nicht eingesehen oder geändert.
Nach autorisiertem Vercel-Login und gegebenenfalls separatem Sisterhood-Passwort
diese Prüfungen manuell durchführen. Das Passwort ausschließlich privat teilen.

Die Vercel-Preview kann das Backend auf dem Entwicklungsrechner nicht über
`localhost:9000` erreichen: dort bezeichnet localhost die Vercel-Laufzeit.
Außerdem ist der bestehende BFF absichtlich auf lokale Backend-Origins beschränkt.
Die Preview ist deshalb kein nachgewiesener gemeinsamer Live-Commerce-Testserver.
Kein Tunnel, Backend-Hosting oder Konfigurationswechsel wurde eingerichtet.

Der Git-main-Stand und dessen vorhandener erfolgreicher Vercel-Status blieben
unverändert. Produktionsdomain/Alias und Vercels Production-Branch-Einstellung
konnten ohne Dashboard-Zugriff nicht zusätzlich geprüft werden. Keine Promotion
oder Änderung der Vercel-Konfiguration wurde ausgeführt.

## Voraussetzungen und Installation auf einem zweiten Rechner

Benötigt: Git und GitHub-Zugriff, Node 24, pnpm 12.15.0, Bun 1.3.11 und für lokale
Commerce-Tests Docker Desktop mit Linux-Containern/Compose. Beide Repositories
als Geschwisterverzeichnisse auschecken, da Import-Unit-Tests die Mock-Quelle im
benachbarten Frontend lesen. Folgende Befehle sind eine Anleitung; in diesem
Übergabeschritt wurde nichts neu installiert oder an Infrastruktur gestartet.

```powershell
git clone --branch feature/mercur-integration --single-branch https://github.com/CDERC-Official/Sisterhood-Platform.git
git clone --branch feature/sisterhood-demo-data-import --single-branch https://github.com/CDERC-Official/Sisterhood-PoC-Medusa-Mercur.git
Set-Location Sisterhood-Platform
pnpm install --frozen-lockfile
Set-Location ../Sisterhood-PoC-Medusa-Mercur/backend
bun install --frozen-lockfile --ignore-scripts
```

Backend-Installationsskripte bleiben zunächst blockiert; erforderliche native Builds
und generierte Routentypen nach dem vorhandenen [Backend-Setup](https://github.com/CDERC-Official/Sisterhood-PoC-Medusa-Mercur/blob/feature/sisterhood-demo-data-import/docs/setup.md)
prüfen. Eine Neuinstallation auf leerem Rechner wurde in diesem Schritt nicht erprobt.
Keine eigenen SDKs, Lockfiles oder andere Paketmanager hinzufügen.

## Lokale Konfiguration – ausschließlich Platzhalter

Frontend: `.env.example` nach `.env` kopieren. Für den Mock-Einstieg genügt der
Mock-Modus. Live-Werte erst aus dem eigenen vorbereiteten Backend übernehmen:

```dotenv
NUXT_MARKETPLACE_MODE=mock
NUXT_MERCUR_BASE_URL=http://127.0.0.1:9000
NUXT_MERCUR_PUBLISHABLE_KEY=
NUXT_MERCUR_REGION_ID=
NUXT_MARKETPLACE_ALLOW_TEST_COMPLETION=false
NUXT_MARKETPLACE_TEST_COMPLETION_CART_ID=
NUXT_STRIPE_SANDBOX_ENABLED=false
NUXT_STRIPE_PUBLISHABLE_KEY=
```

Für lokale Live-Tests später nur `NUXT_MARKETPLACE_MODE=mercur` ändern und den
zugewiesenen Store-Key sowie die vorhandene AT/EUR-Region privat ergänzen.
Bestehende `NUXT_SITE_PASSWORD` / `NUXT_SITE_PASSWORD_USER`-Einstellungen erhalten;
keine Änderung an Vercel oder Abschaltung des Schutzes für den gemeinsamen Zugriff.

Backend: `infrastructure/.env.example` nach `infrastructure/.env` und
`backend/packages/api/.env.example` nach `backend/packages/api/.env` kopieren.
Für einen neuen eigenen lokalen Testbestand unterschiedliche zufällige Passwörter
verwenden. Bei einem genehmigten Datenbanktransfer die Zugangskonfiguration sicher
abstimmen, keine bestehenden Secrets unkoordiniert ändern.

```dotenv
# infrastructure/.env: erst lokal mit eigenen sicheren Werten füllen
POSTGRES_PASSWORD=
REDIS_PASSWORD=
```

```dotenv
# backend/packages/api/.env: REPLACE-Werte sind nicht startfähig
DATABASE_URL=postgresql://sisterhood_poc:REPLACE_POSTGRES_PASSWORD@127.0.0.1:15432/sisterhood_poc
REDIS_URL=redis://:REPLACE_REDIS_PASSWORD@127.0.0.1:16379/0
JWT_SECRET=
COOKIE_SECRET=
STRIPE_SANDBOX_ENABLED=false
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

JWT-/Cookie-Secrets müssen verschieden und mindestens 32 Zeichen lang sein.
Weitere Felder wie CORS, Medien-URL und Routentyp-Manifest aus `.env.example`
übernehmen und nur für die tatsächlich genutzten lokalen Ports prüfen. Keine
Wildcard-CORS-Freigaben, echten Stripe-Schlüssel oder Secrets im Repository.

## PostgreSQL, Redis und Anwendungen starten

**Git überträgt keine Datenbankinhalte oder Docker-Volumes.** Ein neuer Clone
enthält weder die vier aktuellen Testprodukte/Seller/Offers noch Region,
Versandoptionen, Provision oder bestehende Testbestellungen. Der Live-Einstieg
setzt eine getrennt freigegebene, datenschutzgeprüfte Datenbereitstellung und ein
vorbereitetes Schema voraus. Kein automatischer Restore, keine Migration, Seeds
oder Pilotimport in dieser Anleitung. Ohne diese Vorbereitung zuerst Mock nutzen.

Für bereits vorbereitete lokale Infrastruktur aus dem Backend-Repository-Root:

```powershell
docker --context desktop-linux compose --env-file ./infrastructure/.env -f ./infrastructure/compose.yaml config --quiet
docker --context desktop-linux compose --env-file ./infrastructure/.env -f ./infrastructure/compose.yaml up -d --no-deps --pull never --wait postgres redis
docker --context desktop-linux compose --env-file ./infrastructure/.env -f ./infrastructure/compose.yaml ps
```

Nur eigene, geprüfte Volumes verwenden; bei Namenskollisionen oder belegten Ports
anhalten. `--pull never` setzt vorhandene geprüfte Images voraus. Eine fehlende
Ersteinrichtung ist separat abzustimmen; keine fremden Container löschen oder
pauschal neu anlegen. Ports: PostgreSQL 15432, Redis 16379, Backend 9000.

In einem eigenen Terminal:

```powershell
# Im Backend-Repository
Set-Location backend/packages/api
node node_modules/@medusajs/cli/cli.js develop
```

Admin: `http://localhost:9000/dashboard`, Seller: `http://localhost:9000/seller`.
Vorhandene lokale Testzugänge werden separat privat bereitgestellt.
Node ist für die vorbereitete Stripe-Signaturprüfung zwingend; Bun bleibt
Paketmanager/Test-Runner. Stripe bleibt deaktiviert.

In einem weiteren Terminal:

```powershell
# Im Frontend-Repository
pnpm run dev --host 127.0.0.1 --port 3106
```

Frontend: `http://127.0.0.1:3106`, Deutsch unter `/de`, Shop unter `/products`.
Diese Bindung ist nur lokal; kein Zugriff auf den Rechner der anderen Entwicklerin.

## Kurzer Testablauf und Funktionsumfang

1. Mock ohne Backend starten: Homepage, `/products`, ein Demo-Detail, DE/EN prüfen.
2. Mit vorbereitetem Backend Live aktivieren: vier Produkte, Detailseiten, echte
   Offer-/Seller-Identitäten, EUR-Preise und Verfügbarkeit prüfen. Kein Mock-Fallback
   bei Live-Fehlern und keine erdachten Länder/Kategorien.
3. Vorhandenen isolierten lokalen Testwarenkorb verwenden beziehungsweise neue
   Cart-Mutationen nur im vereinbarten Testscope: zwei Seller, Menge/Entfernen/Reload,
   richtige Zwischensummen und Session-Isolation. **Keine Bestellung abschließen.**
4. Checkout nur lesend: AT-Adresse/Versanddarstellung und Systemzahlung ansehen;
   Completion bleibt gesperrt. Keine Payment-Aktivierung oder Finanzaktion.
5. Frontend: `pnpm run test`, `pnpm run lint`, `pnpm run typecheck`, `pnpm run build`.
   Vorhandene laufende Build-Ausgabe nicht überschreiben.
6. Backend-Unit-Beispiele aus Repository-Root:
   `bun test ./tests/demo-import.test.js ./tests/payment-split.test.js`.
   Stripe-Offline-Tests aus `backend/packages/api`:
   `node --test src/config/stripe-sandbox.test.mjs`.
   Nicht den breiten Bun-Filter `test tests` verwenden: er erfasst auch DB-Integrationstests.

Lokal nachgewiesen: Multi-Seller-Cart und Systemcheckout mit einer gemeinsamen
Zahlungssimulation, Order Group, zwei Seller Orders, 77,80 EUR Gesamtbetrag und
6,80 EUR Commission. Das ist keine externe Zahlung. Details:
[Bestelltest](step13-1-order-completion-verification.md),
[Stripe-Vorbereitung](step14-1-stripe-sandbox-integration.md),
[aktuelle Abschlusschecks](step16-git-backup-verification.md).

## Bekannte Einschränkungen und nächste Aufgaben

- Nuxt-Cart-/Checkout-Session nur In-Memory, 24 Stunden, Verlust beim Neustart;
  keine geteilte oder produktionsreife Customer-Session.
- Direkter Upstream-Order-Zugriff, dauerhafte Authentifizierung, Parallelität und
  Reconciliation vor öffentlichem Betrieb absichern.
- Stripe Elements/3D Secure und externe Pay-in-Tests fehlen; Testschlüssel und neue
  Bestellszenarien separat freigeben. Systemprovider bleibt erhalten, kein Connect.
- Internationale Payouts/KYC/Bank-/Mobile-Money und echte Shipping-Prozesse offen.
  Phase 1 Kenia/Simbabwe, Phase 2 Gambia; keine behauptete Provider-Länderfreigabe.
- Sieben bekannte vollständige Backend-Typecheck-Fehler: Jest-Globals im Health-Test
  und implizite `any` im Checkout-Inventar-Hook. Gezielter Stripe-Typecheck bestanden.
- Drei Produktbilder fehlen (Makramee, salbeigrüner Schal, schwarze Canvas-Tasche).
  Becherbild ist nur eine gekennzeichnete Stock-Illustration. Kategorien fehlen in
  den vier Live-Produkten, englische Produktübersetzungen sind nicht hinterlegt.
- Preview-Inhalts-/Passwort-/Modusprüfung nach autorisiertem Zugang sowie vollständige
  visuelle Desktop-/Mobilabnahme und Präsentationsscreenshots offen.
- Pilotimport weiterhin zurückgestellt. Keine neue Bestellung, Stripe-Aktivierung,
  Production-Promotion oder Merge nach main ohne gesonderte Freigabe.
