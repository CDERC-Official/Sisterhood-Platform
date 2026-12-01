# Schritt 14.1 – Stripe-Sandbox-Pay-in

Stand: 30.11.2026. Implementierung vorbereitet und automatisiert geprüft; Stripe ist mangels Testschlüsseln noch nicht aktiviert. Keine neue Bestellung, kein externer Payment Intent, kein Capture und keine Auszahlung wurden ausgeführt.

## Umfang und Ausgangszustand

Medusa 2.22.3 und Mercur 2.4.1 verwenden weiterhin ihre vorhandenen Payment-, Split-Order- und Commission-Workflows. Im Frontend wurde ausschließlich die freigegebene Abhängigkeit `@stripe/stripe-js` 10.4.0 ergänzt. Stripe Connect und Payout-Provider bleiben unberührt.

Vor Änderungen wurden die Provider- und Regionseinstellungen sowie die bisherige Backend-Konfiguration lokal unter `.cache/step14-1/` gesichert. Diese ignorierten Dateien enthalten keine ausgegebenen Zugangsdaten und sind keine Voraussetzung für den Anwendungsbetrieb.

| Einstellung | Vorher | Nach Implementierung |
| --- | --- | --- |
| Registrierte aktive Payment-Provider | `pp_system_default` | unverändert |
| Österreichische EUR-Testregion | ausschließlich Systemzahlung | unverändert |
| Andere EUR-Region | unverändert lassen | unverändert |
| Bestehende Orders / Order Groups | 4 / 2 | 4 / 2 |
| Payout Accounts / Payouts | 0 / 0 | 0 / 0 |
| Stripe-Testschlüssel im Backend | fehlen | fehlen |

Der bisher erfolgreiche Bestellprozess aus [Schritt 13.1](step13-1-order-completion-verification.md) bleibt erhalten. Dessen Bestätigung wurde mit dem erweiterten BFF erneut lesend geprüft.

## Implementierte Funktionen

- Optionaler vorhandener Medusa-Stripe-Provider, nur mit expliziter Sandbox-Freigabe, Test-Secret-Key und Webhook-Secret. Live-Schlüssel, Produktionsmodus und Bun als API-Laufzeit werden bei aktivierter Sandbox abgewiesen. Systemzahlung bleibt registriert.
- Checkout-Zahlungsmethodenauswahl: Stripe wird nur bei aktivierter Nuxt-Konfiguration, gültigem öffentlichen Testschlüssel und vorhandenem Provider in der tatsächlichen Region angeboten.
- Payment Collection und Payment Session über die bisherigen festen Store-Routen. Wiederholte Initialisierung bei unverändertem Checkout verwendet die bestehende Session. Stripe bleibt bis zur Autorisierung von System-Pending-Zahlungen unterschieden.
- Clientseitiges Stripe Payment Element mit DE/EN, bestehender Gestaltung und `confirmPayment`; erforderliche Authentifizierung und Redirects werden an Stripe.js übergeben. Initiale Integration verwendet manuelle Autorisierung (`capture: false`), keine automatische Abbuchung.
- POST-only-Übergabe des Client Secrets an die zugehörige Browser-Session. Vorher werden Testmodus, EUR, Summen, Session-Metadaten, Intent-Identität, manueller Capture-Modus und Checkout-Revision geprüft. Private API- und Webhook-Schlüssel bleiben ausschließlich im Backend. Das zur Bestätigung erforderliche Intent Client Secret bleibt im lokalen Komponenten-Kontext, außerhalb von SSR-Payload und gemeinsamem Nuxt-State.
- Nach Secret-Übergabe werden Warenkorb-, Adress-, Versand- und Methodenänderungen gesperrt. Eine explizite Stripe-Stornierung verwendet den Standard-Payment-Service, bevor zur Systemzahlung zurückgekehrt wird.
- Separate Return-Seite: sämtliche Query-Parameter werden vor dem SSR entfernt; anschließend wird ausschließlich der Zustand der eigenen BFF-Session abgefragt. Keine Bestellung wird aufgrund eines URL-Parameters behauptet oder erneut abgeschlossen.
- Schmale Backend-Erweiterung für die Wiederaufnahme einer bereits webhookseitig abgeschlossenen eigenen Testbestellung und die Stornierung der zugehörigen Stripe-Session. Testmarker, EUR und Sales Channel der Store-Key-Berechtigung werden geprüft; der Browser kann keine fremde Cart-ID übergeben.
- Bestehende Origin-Prüfung, HttpOnly-Session, feste Upstream-Routen, No-Store und bereinigte Fehlermeldungen bleiben erhalten. Mock-Modus benötigt weiterhin kein Backend und keine Stripe-Schlüssel.

### Webhooks, Completion und Idempotenz

Der Standard-Endpunkt ist `POST /hooks/payment/pp_stripe_stripe`. Der installierte Provider prüft die Stripe-Signatur anhand der unveränderten Rohdaten und des Signing Secrets. Kein eigener unsignierter Callback und kein zusätzlicher Webhook-Subscriber wurden eingeführt.

Mercurs vorhandener Payment-Subscriber kann nach erfolgreicher Autorisierung selbstständig `mercur-process-payment` und anschließend `completeCartWithSplitOrdersWorkflow` ausführen. Deshalb liegt die separate Bestellfreigabe bereits **vor der Ausgabe des Client Secrets**. Die bisherigen serverseitigen Variablen `NUXT_MARKETPLACE_ALLOW_TEST_COMPLETION` und `NUXT_MARKETPLACE_TEST_COMPLETION_CART_ID` müssen ausdrücklich genau den später genehmigten Warenkorb zulassen. Ein Checkout-Button allein wäre kein ausreichender Schutz.

Die Nuxt-Session serialisiert eigene Checkout-Operationen, bindet sie an eine Revision und wiederholt keinen unklaren Completion-Aufruf. Mercur verwendet Cart-Locks und prüft vorhandene Orders/Payments. Der Nuxt-Return-Flow liest nach Webhook-Completion die zugehörige Order Group und sendet keinen zweiten Completion-POST. Signierte doppelte Ereignisse wurden auf Provider-Ebene offline geprüft; die genau einmalige Verarbeitung durch HTTP, Event-Bus, Workflow und Datenbank ist noch im freigegebenen Sandbox-Test nachzuweisen. Es gibt keine neue eigene dauerhafte Event-ID-Tabelle und keine behauptete Exactly-once-Garantie.

## Geänderte Dateien

Frontend:

- `package.json`, `pnpm-lock.yaml`: freigegebenes Stripe.js.
- `nuxt.config.ts`, `.env.example`: private optionale Sandbox-Konfiguration.
- `shared/types/marketplace.ts`: Methoden-, Initialisierungs-, Sperr- und Bestätigungsfelder; gesonderter POST-Vertrag für Stripe.
- `server/utils/mercur-client.ts`, `marketplace-cart.ts`, `marketplace-checkout.ts`, `marketplace-checkout.test.ts`: erlaubte Methoden, Revisionen, Sperre, Übergabe, Stornierung und Recovery.
- `server/api/marketplace/stripe-session.post.ts`, `server/middleware/stripe-return.ts`: geschützte Übergabe und bereinigter Redirect.
- `app/composables/useMarketplaceCheckout.ts`, `app/pages/checkout.vue`, `app/pages/payment-return.vue`, `app/pages/order-confirmation.vue`, `app/components/checkout/StripePayment.vue`: Auswahl, Elements, Return und korrekte Zahlungsart der Bestätigung.
- `i18n/locales/de.json`, `i18n/locales/en.json`: passende deutsche und englische Texte.

Backend, relativ zu `backend/packages/api/`:

- `medusa-config.ts`, `.env.example`: optionaler Standardprovider mit manueller Autorisierung.
- `src/config/stripe-sandbox.ts`, `src/config/stripe-sandbox.test.mjs`: Schutzprüfungen und Tests gegen den tatsächlich installierten Provider.
- `src/api/store/sisterhood/carts/[id]/stripe-state/route.ts`: begrenzte Recovery/Stornierung.

Diese Liste bezeichnet die Änderungen dieses Schritts. Die schon zuvor vorhandenen lokalen Änderungen aus den früheren Schritten wurden nicht zurückgesetzt.

## Lokale Einrichtung nach Bereitstellung der Schlüssel

Keine Schlüssel in Chat, Berichte, Screenshots oder Git kopieren. Die folgenden Dateien sind lokale, ignorierte Konfigurationen; `.env.example` enthält ausschließlich leere Stripe-Platzhalter.

| Lokale Datei | Variable | Zweck |
| --- | --- | --- |
| `D:\Akofa2026\Projects\Sisterhood-PoC-Medusa-Mercur\backend\packages\api\.env` | `STRIPE_SANDBOX_ENABLED` | nach Vorliegen gültiger Testschlüssel auf `true` setzen |
| dieselbe Datei | `STRIPE_SECRET_KEY` | Secret Key mit Testpräfix aus dem gewählten Stripe-Sandbox-Kontext |
| dieselbe Datei | `STRIPE_WEBHOOK_SECRET` | Signing Secret des tatsächlich verwendeten CLI-Listeners oder Dashboard-Endpunkts |
| `D:\Akofa2026\Projects\Sisterhood-Platform\.env` | `NUXT_STRIPE_SANDBOX_ENABLED` | explizit `true` |
| dieselbe Datei | `NUXT_STRIPE_PUBLISHABLE_KEY` | öffentlicher Testschlüssel desselben Sandbox-Kontexts |

Der Marketplace-Modus muss weiterhin explizit `mercur` sein. Die bestehende österreichische EUR-Region und deren weitere Einstellungen bleiben bestehen. Die Completion-Freigabe bleibt bis zur gesonderten Bestellfreigabe gesperrt.

Im Stripe-Dashboard eine Sandbox beziehungsweise Testdaten wählen und das zusammengehörige Schlüsselpaar bereitstellen. Für den ersten Test ausschließlich Kartenzahlung verwenden. Keine Live-Schlüssel, Connect-Konten oder Auszahlungen aktivieren. Der Signing Key muss zum tatsächlichen Test-Webhook passen; ein Dashboard-Secret und ein temporäres CLI-Secret sind nicht austauschbar.

**Laufzeit:** Die synchrone Webhook-Signaturprüfung des installierten Providers scheitert unter Bun am SubtleCryptoProvider. Unter Node 24 wurde sie erfolgreich getestet. Nach Schlüsselbereitstellung die API kontrolliert mit Node aus `backend/packages/api` starten, beispielsweise `node node_modules/@medusajs/cli/cli.js develop`. Bun darf weiterhin Paketmanager sein. Im aktuellen schlüssellosen Zustand war kein manueller Dienstneustart erforderlich.

Beim Start registriert Medusa den Provider. Danach über die bestehende Admin-Region-Verwaltung ausschließlich `pp_stripe_stripe` zusätzlich zur Systemzahlung in der bestehenden AT/EUR-Testregion aktivieren. Die bereits erteilte Freigabe deckt diese Aktivierung ab; derzeit fehlen die Schlüssel. Keine Migration und keine Änderung von Versand, Währung oder der anderen Region sind vorgesehen. Anschließend die Store-Providerliste und beide Zahlungsarten prüfen.

### Lokale Webhooks

Stripe CLI wurde nicht gefunden und nicht installiert. Eine Installation zusätzlicher Werkzeuge erfolgt nur nach Freigabe. Mit verfügbarer CLI kann ein Listener verwendet werden:

```powershell
stripe listen --events payment_intent.amount_capturable_updated,payment_intent.succeeded,payment_intent.payment_failed,payment_intent.canceled,payment_intent.requires_action,payment_intent.processing --forward-to http://localhost:9000/hooks/payment/pp_stripe_stripe
```

Das vom Listener angezeigte Signing Secret ausschließlich privat in der Backend-Umgebung hinterlegen. HTTP-Antworten, Event-Bus-Verarbeitung und den tatsächlichen Bestellzustand gemeinsam prüfen; ein HTTP-2xx allein beweist keine fertige Bestellung. Ungebundene `stripe trigger`-Ereignisse ohne passende Medusa-Session-Metadaten beweisen keine Checkout-Integration. Sie dürfen keine weitere Testbestellung auslösen.

Offizielle Referenzen: [Payment Confirmation und Redirects](https://docs.stripe.com/js/payment_intents/confirm_payment), [Stripe CLI](https://docs.stripe.com/cli), [Testfälle und Testkarten](https://docs.stripe.com/testing).

## Rückweg

1. Vor dem späteren Abschalten eventuell offene Stripe-Intents prüfen und kontrolliert stornieren beziehungsweise ihren Ausgang klären. Derzeit existiert kein in diesem Schritt erzeugter Intent.
2. Beide Sandbox-Flags auf `false` setzen und erforderliche lokale Dienste kontrolliert neu starten. Systemzahlung bleibt vorhanden.
3. Falls die AT-Region später aktiviert wurde, nur die neu hinzugefügte Stripe-Zuordnung über die Admin-Verwaltung entfernen; `pp_system_default` und alle übrigen Regionseinstellungen erhalten.
4. Keine Zahlungs-, Bestell- oder Provider-Datensätze per SQL löschen. Eine registrierte Provider-Zeile darf bestehen bleiben. Die vorherige Konfigurationskopie ist eine Referenz; nicht pauschal über zwischenzeitliche Entwicklungsarbeit kopieren.

## Tatsächliche Prüfung

| Prüfung | Ergebnis / Aussagegrenze |
| --- | --- |
| Frontend Unit-Tests | 126 Tests in 10 Dateien bestanden, einschließlich bestehender Systemzahlung und neuer Stripe-Fälle |
| Frontend Lint / Typecheck / Build | bestanden; abschließender Build in isolierter lokaler QA-Kopie, vorhandenen laufenden Build nicht überschrieben |
| Backend Node-Tests | 5 bestanden: Konfiguration, Testschlüssel-/Laufzeitschutz, Cart-Abgrenzung, gültige/doppelte signierte Ereignisse, falsche Signatur/manipulierte Rohdaten |
| Typecheck der neuen Backend-Dateien und Konfiguration | bestanden |
| Vollständiger Backend-Typecheck | nicht grün: bestehende fehlende Jest-Globals in `integration-tests/http/health.spec.ts` und drei implizite `any` in `src/workflows/hooks/checkout-inventory.ts`; keine Fehler in den neuen Dateien |
| Reales lokales Backend | bestehende System-Bestätigung erneut über BFF in DE/EN gelesen; Provider/Region/Bestellzahlen unverändert |
| Mock-SSR | DE/EN, Return-Bereinigung und fehlende Backend-Schreibzugriffe geprüft |
| Synthetischer Stripe-SSR/BFF | DE/EN, keine Schlüssel/Secrets in SSR, unfreigegebene Secret-Übergabe gesperrt, wiederholte Initialisierung, Cart-Sperre/Stornierung und Webhook-Recovery als Unit-/Vertragstests |
| Stripe Elements und 3D Secure im echten Browser | noch nicht geprüft, Testschlüssel fehlen |
| Erfolgreiche / abgelehnte / abgebrochene externe Testzahlung | vorbereitet, nicht ausgeführt |
| Doppelte HTTP-Webhooks mit Event-Bus und Datenbank | noch nicht ausgeführt; Offline-Providerprüfung ersetzt diesen Nachweis nicht |
| Stripe Order Splitting / Commission / Bestandsänderung | weiterhin nur für Systemzahlung real nachgewiesen; Stripe-Nachweis benötigt gesonderte Bestellung |

## Nächster Freigabepunkt

Zunächst die Testschlüssel lokal bereitstellen; danach Provider und Region innerhalb der bestehenden Freigabe aktivieren und den unveränderten Zustand erneut prüfen. Eine tatsächliche neue Sandbox-Bestellung bleibt bis zur konkreten gesonderten Freigabe gesperrt.

Vorgeschlagenes erstes Szenario: Keramikbecher Sand/Amara einmal zu 29,00 EUR und Leinenschal Salbei/Lena einmal zu 39,00 EUR, je 4,90 EUR Versand nach Graz, Gesamtbetrag 77,80 EUR, erwartete Provision 6,80 EUR, fiktive Adresse und `.invalid`-E-Mail. Stripe-Testkarte, manuelle Autorisierung ohne Capture, keine Auszahlung. Preise, Bestand, Steuer, Versand und Provider vor der Freigabe erneut tatsächlich abgleichen. Nach eindeutiger Autorisierung genau eine Order Group mit zwei Seller Orders prüfen; bei unklarem Ausgang zuerst lesen, niemals blind wiederholen.

Ein erfolgreicher 3D-Secure-Test würde eine weitere Bestellung erzeugen und benötigt ein eigenes genehmigtes Szenario. Ablehnung, Abbruch, wiederholte Initialisierung und erneute Zustellung desselben Events sind getrennt zu planen. Es besteht noch kein externes End-to-End-GO und keine Auswahl von Stripe als internationalem Payout-Provider.

## Git-Status

Frontend weiterhin `feature/mercur-integration`, Backend weiterhin `feature/sisterhood-demo-data-import`. Beide Arbeitsverzeichnisse enthalten die vorhandenen lokalen Änderungen plus die oben genannten Ergänzungen. Kein Branch-Wechsel, Commit, Push oder Deployment; keine Migration, Produkt-/Seller-Änderung oder neue Bestellung.
