# Schritt 14 – Externes Sandbox-Payment und internationale Seller-Auszahlungen

Stand: 30.11.2026. Bestandsanalyse und Integrationsvorbereitung, keine Aktivierung.
Referenz: `docs/step13-1-order-completion-verification.md`.

## 1. Entscheidungsvorlage

Empfohlen wird als erster, eng begrenzter Schritt ein **Stripe-Kundenzahlungstest
mit dem bereits installierten Medusa-Provider**. Das erhält den bewährten
Multi-Seller-Checkout und prüft Kartenautorisierung, 3D Secure und Webhooks.
Es ist noch keine Lösung für Seller-Auszahlungen nach Kenia oder Simbabwe.

Für den vollständigen AT→KE/ZW-Marketplace ist aktuell **kein freigegebener,
vollständig bestätigter Provider-Korridor nachgewiesen**. Ein erfolgreicher
Sandbox-Test ersetzt weder Länderfreigabe noch KYC oder einen echten
Bank-/Mobile-Money-Transfer. Gambia bleibt Phase 2.

Vor einer Implementierung benötigt die Betreiberin folgende Entscheidungen:

1. Stripe zunächst ausschließlich für Kundenzahlungen testen oder vorab eine
   gemeinsame Payment-/Payout-Lösung mit bestätigter Länderabdeckung auswählen.
2. Zugriff auf ein passendes Sandbox-Konto und sichere lokale Bereitstellung
   der Schlüssel; keine Übermittlung der Werte in Chat oder Repository.
3. Freigabe für Providerregistrierung, erforderlichen API-Neustart und zusätzliche
   Sandbox-Provider-Zuordnung in einer Region. Diese Schritte schreiben
   Provider-/Regionsdaten und sind derzeit nicht freigegeben.
4. Freigabe für ein zusätzliches Frontend-Paket, voraussichtlich
   `@stripe/stripe-js`, sowie die notwendigen gezielten BFF-/UI-Erweiterungen.
5. Separater Testauftrag mit begrenzter Anzahl neuer Sandbox-Bestellungen und
   klarer Freigabe für Autorisierung, gegebenenfalls Capture/Refund. Aktuell
   sind **keine weiteren Bestellungen** freigegeben.
6. Voller Connect-Connector erst nach separater Entscheidung über zusätzliche
   Backend-Abhängigkeit, Migrationen, Jobs, Test-Onboarding und Länderpassung.

Es wurden weder Konten angelegt noch Provider aktiviert, Secrets verändert,
Pakete installiert, Dienste neu gestartet oder Zahlungen/Payouts ausgelöst.

## 2. Tatsächlich installierter und aktiver Stand

Backend: **Mercur 2.4.1**, **Medusa 2.22.3**. Maßgeblich für die technischen
Aussagen sind die installierten Dateien, nicht die jeweils neueste Online-Doku.

| Komponente | Installiert | Konfiguriert / aktiv | Tatsächlich nachgewiesen |
| --- | --- | --- | --- |
| Medusa Payment Module | 2.22.3 | Ja | Collection, Session und Systemautorisierung aus Schritt 13.1 |
| System-Payment | Standardprovider | `pp_system_default`, AT-Region | Simuliert autorisiert; kein Capture und kein externes Geld |
| Medusa Stripe-Payment | `@medusajs/payment-stripe` 2.22.3 | Nein | Quellcode/Verträge vorhanden; kein externer Test |
| Medusa Adyen-Payment | `@medusajs/payment-adyen` 2.22.3 | Nein | Quellcode/Verträge vorhanden; kein externer Test |
| Mercur Commission | Core 2.4.1 | Aktive 10-%-Testkonfiguration | Tatsächliche Lines 2,90 / 3,90 EUR aus Schritt 13.1 |
| Mercur Payment-Splitting | Core 2.4.1 | Bestandteil des Checkout-Workflows | Ein gemeinsamer autorisierter Payment für zwei Orders; externer Capture-Split noch ungetestet |
| Mercur Payout Module | Core 2.4.1 | System-Fallback gemäß Loader, kein externer Provider konfiguriert | Tabellen vorhanden; 0 Payout Accounts, 0 Payouts |
| Mercur Stripe-Connect-Connector | In den gebündelten Docs beschrieben | **Nicht installiert** | Keine Transfers, Settlements oder Connect-KYC nachgewiesen |
| Adyen for Platforms / Payout-Adapter | Kein entsprechender Adapter gefunden | Nein | Nicht nachgewiesen |

Aktuelle lesende Prüfung: In `payment_provider` steht ausschließlich
`pp_system_default`, aktiviert; die AT-Store-API liefert ebenfalls nur diesen
Provider. In der lokalen Backend-`.env` sind keine `STRIPE*`-/`ADYEN*`-
Variablen definiert. Das ist keine Aussage über eventuell externe Secret Stores.
Order-Bestand unverändert: **4 Seller Orders, 2 Order Groups**.

Stripe und Adyen sind über die vorhandenen Medusa-Exports
`@medusajs/medusa/payment-stripe` und `.../payment-adyen` erreichbar. Für die
reine Registrierung eines dieser Provider ist keine neue Backend-Payment-
Dependency erforderlich. SDKs in der Bun-Abhängigkeitsstruktur sind kein
Nachweis einer aktivierten Integration.

## 3. Payment- und Marketplace-Architektur

Das installierte `AbstractPaymentProvider` verlangt `initiatePayment`,
`authorizePayment`, `capturePayment`, `cancelPayment`, `refundPayment`,
`updatePayment`, `retrievePayment`, `deletePayment`, `getPaymentStatus` und
`getWebhookActionAndData`. Der Provider übersetzt Medusa-Operationen in externe
API-Aufrufe. Der Storefront-BFF ersetzt dieses Interface nicht.

Vorhandene Standardkette:

`Cart → Payment Collection → Payment Session → Provider-Autorisierung →
Mercur Completion → Order Group + Seller Orders + Commission Lines`.

`completeCartWithSplitOrdersWorkflow` autorisiert die ausgewählte Session und
verwendet `splitCapturedCartPaymentWorkflow` sowie
`refreshOrderCommissionLinesWorkflow`. Vor Capture teilen die Seller Orders
die Cart-Collection. Ein Capture kann anschließend interne Payment-Datensätze
pro Seller Order auf derselben externen Zahlung erzeugen.

Diese interne Aufteilung ist **kein Geldtransfer auf Seller-Bankkonten**.
Ebenso ist eine Commission Line weder eine PSP-Anwendungsgebühr noch ein Payout.
Die Betreiberin muss Gebühren, FX, Refunds und tatsächliche Transfers später
gegen den Provider abstimmen. Es wird keine eigene Split-Engine benötigt.

## 4. Stripe und Adyen im installierten Stand

### Stripe-Payment 2.22.3

- PaymentIntent-basierte Kundenzahlung; normaler Provider bei Registrierung
  mit ID `stripe`: `pp_stripe_stripe`.
- Optionen unter anderem `apiKey`, `webhookSecret`, `capture`,
  `automaticPaymentMethods` und `apiVersion`. Standard-Capture ist manuell.
- Der installierte Code verwendet ohne Override Stripe-API-Version
  `2024-04-10`; SDK- und Webhook-Version müssen bewusst dazu passen. Kein
  ungeprüftes Umstellen auf die aktuelle Dashboard-Version.
- Create, Capture, Cancel und Refund verwenden Kontext-Idempotenzschlüssel.
  Refunds konvertieren die Medusa-Beträge providerseitig in Minor Units.
- Signaturprüfung und Abbildung von PaymentIntent-Ereignissen sind vorhanden,
  darunter Autorisierung, Erfolg, Fehler und weitere Authentifizierung.
- **Kein Connect-Onboarding, Transfer- oder Settlement-Provider durch bloßes
  Aktivieren dieses Payment-Providers.**

Die öffentliche Medusa-Dokumentation beschreibt denselben Registrierungspfad;
der lokal installierte Code bleibt die Versionsreferenz.
[Medusa Stripe-Provider](https://docs.medusajs.com/resources/commerce-modules/payment/payment-provider/stripe).

### Adyen-Payment 2.22.3

- `environment: TEST` ist Standard, Optionen `apiKey`, `merchantAccount`,
  `hmacKey`, `returnUrl`, optional `capture`; Provider-Identifier `adyen`, ID
  `pp_adyen_adyen` bei Registrierung als `adyen`.
- Advanced Checkout mit clientseitigen Payment-Method-Daten und 3DS-Details.
- Installierter Code unterstützt Karten, Apple Pay und Google Pay, keine
  allgemeine Freischaltung aller Adyen-Zahlarten.
- Erste Capture-Anfrage erfasst laut Code den vollen autorisierten Betrag;
  weitere partielle Captures können nur intern verbucht werden.
- `CAPTURE_FAILED`-/Refund-Fehler sind im Code noch nicht vollständig in den
  Medusa-Zustand zurückgeführt; bestimmte externe Dashboard-Aktionen werden
  nicht vollständig synchronisiert. HMAC-Prüfung ist vorhanden.
- Keine nachgewiesene Implementierung von Adyen-Balance-Accounts,
  Platforms-Split-Instructions oder Seller-Bankauszahlungen.

Die aktuelle offizielle Medusa-Doku bezeichnet den Provider als Beta und nennt
diese Zahlungsarten-/Capture-Grenzen ebenfalls. Das macht Adyen für diesen
ersten Test weniger geeignet als Stripe, ohne eine generelle Bewertung des
Adyen-Produkts zu sein.
[Medusa Adyen-Provider](https://docs.medusajs.com/resources/commerce-modules/payment/payment-provider/adyen).

## 5. Minimaler erster Stripe-Sandbox-Schritt

### Konten und Konfiguration

- Sandbox/Testumgebung eines zur österreichischen Betreiberin gehörenden
  Stripe-Kontos. Österreich ist als Stripe-Markt aufgeführt; Konto- und
  Geschäftsmodellfreigaben bleiben separat zu bestätigen.
  [Stripe-Verfügbarkeit](https://stripe.com/global).
- Benötigt werden ein geheimer Test-API-Schlüssel, ein öffentlicher Stripe-
  Testschlüssel für Stripe.js und ein Signaturschlüssel des Payment-Webhooks.
  Konfigurationsnamen beispielsweise `STRIPE_SECRET_KEY`,
  `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET`; nur Namen, keine Werte.
- Provider additiv am bestehenden Payment Module registrieren, zunächst
  `capture: false`; System-Provider und bisheriger Standard bleiben erhalten.
  Die Sandbox-Auswahl muss serverseitig ausdrücklich freigeschaltet sein.
- Provider zusätzlich der genehmigten Testregion zuordnen. Registrierung
  und Regionszuordnung haben Datenbankauswirkungen, auch wenn der reine
  Standardprovider keine neuen fachlichen Tabellen erfordert.
- Lokale Webhook-Weiterleitung mit offiziellen Provider-Werkzeugen oder
  genehmigtem Test-Endpunkt. Keine Forwarder-Installation oder Öffnung eines
  öffentlichen Endpunkts ohne Freigabe. Der Publishable Key von Mercur bleibt
  im BFF; er ist nicht der öffentliche Stripe-Schlüssel.

### Nuxt-BFF und Frontend

Betroffen wären vor allem `server/utils/marketplace-checkout.ts`, private
Runtime-Konfiguration, öffentliche Marketplace-Typen,
`useMarketplaceCheckout`, Checkout-UI und beide Locale-Dateien.

1. Die fest verdrahtete System-Provider-Auswahl durch eine serverseitige
   Allowlist mit unverändertem System-Standard ergänzen. Keine beliebigen
   Provider-, Session-, Collection- oder Cart-IDs aus dem Browser übernehmen.
2. Ein enges separates Payment-Initialisierungs-DTO vorsehen. Nur für die
   eigene Session das für Stripe.js erforderliche PaymentIntent-Clientsecret
   ausliefern; keine rohe `payment_session.data` oder Collection weiterreichen.
   Öffentliches Checkout-GET enthält weiterhin ausschließlich Zustand/Summen.
3. Stripe Payment Element clientseitig in die bestehende Nuxt-UI einbetten,
   voraussichtlich über `@stripe/stripe-js`. Kein React-SDK erforderlich.
   Kartendaten gehen über Stripe-Komponenten direkt zu Stripe und niemals
   durch den Nuxt-BFF oder den Mock-Store.
4. Öffentlicher Stripe-Schlüssel und PaymentIntent-Clientsecret sind eine
   notwendige, eng begrenzte neue Browser-Schnittstelle. Das ist vor Umsetzung
   ausdrücklich abzustimmen. Admin-/Vendor-/Mercur-Zugangsdaten bleiben privat;
   das Clientsecret gehört nicht in SSR-Payload, LocalStorage oder Logs.
5. 3DS, Abbruch, Ablehnung und Provider-Rückkehr behandeln. Beträge, Währung,
   Revision und Payment-Erfolg werden erneut serverseitig aus dem eigenen
   Backend-Zustand geprüft; ein Redirect-Parameter ist kein Zahlungsnachweis.
6. Bestehendes `SameSite=Strict` berücksichtigen: Auf der ersten externen
   Redirect-Rückkehr kann der Cookie fehlen. Eine neutrale Return-Seite muss
   anschließend über eine eigene Same-Origin-Anfrage den Session-Zustand
   wieder laden. Diese Browserfolge ist explizit zu testen; kein stilles
   Abschwächen der Cookie-Regeln. Inline-3DS ist ebenfalls zu testen.
7. Wenn Provider-Redirects sensible Query-Parameter mitbringen, URL vor
   Weiterverarbeitung bereinigen und Access-/Analytics-Logging dafür vorher
   ausschließen. Kein Secret in Screenshots oder Fehlerberichten.
8. Completion-Sperre, Serialisierung und Behandlung unklarer Antworten erhalten.
   Rückkehr/Refresh darf keinen zweiten PaymentIntent oder Kauf erzeugen.

Payment Element ist ein offizielles eingebettetes UI; die Entscheidung für
PaymentIntents statt eines zusätzlichen Checkout-Session-Systems folgt hier
aus dem installierten Medusa-Vertrag.
[Stripe Payment Element](https://docs.stripe.com/payments/payment-element),
[Stripe-Testfälle](https://docs.stripe.com/testing).

### Webhooks, Capture und Refunds

Der Standard-Webhook gehört direkt ins Medusa-Backend:
`POST /hooks/payment/pp_stripe_stripe` beziehungsweise der äquivalente Pfad
ohne `pp_`. Die installierte Route akzeptiert beide Formen. Sie übergibt
Rohbody und Signaturheader an die verzögerte Verarbeitung. Daher beweist ein
HTTP 200 am Eingang allein noch keine erfolgreiche Signatur-/Fachverarbeitung.
Vorhandene Redis-Events/Workflows verwenden, keinen freien Nuxt-Webhook-Proxy.
[Medusa Payment-Webhooks](https://docs.medusajs.com/resources/commerce-modules/payment/webhook-events),
[Stripe-Webhooks](https://docs.stripe.com/webhooks).

Zu prüfen sind korrekte und falsche Signaturen, doppelte/verspätete Events,
andere Event-Reihenfolge, Provider-Timeout und Abgleich mit dem tatsächlichen
PaymentIntent. Stabile Idempotenzschlüssel sind pro fachlicher Operation
beizubehalten, nicht nach Timeout beliebig neu zu erzeugen.
[Stripe-Idempotenz](https://docs.stripe.com/api/idempotent_requests).

Erster genehmigter Test: Kartenautorisierung und 3DS; Capture, Teilstorno,
Refund und wiederholte Webhooks in einer separat genehmigten Testmatrix.
Der Basisprovider allein liefert noch keine Marketplace-Capture-Zeitplanung.
Begrenzte Gültigkeit von Kartenautorisierungen und langlaufender internationaler
Versand sind vor einer späteren Capture-Strategie gegeneinander abzuwägen.

## 6. Mercur-Payouts und Stripe-Connect-Connector

Mercur Core besitzt `PayoutAccount`, Onboarding, `Payout`, `PayoutReversal`,
Provider-Interface, Webhook-Eingang `/hooks/payout` und Workflows wie
`createOrderPayoutsWorkflow` und `createPayoutReversalsWorkflow`.

Das Interface verlangt Kontoanlage/-abruf, Onboarding, Auszahlung,
Auszahlungsumkehr und Webhook-Auswertung. Ein Payout pro Order wird anhand
Order-Summe, Provisionszeilen, Refunds, aktiviertem Payout-Konto, Capture und
Fulfillment-Bedingungen entschieden; nicht bereite Orders bleiben `on_hold`.
Core liefert dafür keine vollständige providerunabhängige Job-Zeitplanung.

**Das Payout-Modul erlaubt genau einen Provider.** Ohne Konfiguration lädt es
`pop_system_default`. Dessen Quellcode erzeugt künstliche IDs und gibt bei
`createPayout` sogar `PAID` zurück, ohne Geld zu bewegen. Ein solcher Status
wäre kein Beleg für Auszahlung. Im aktuellen System existieren ohnehin keine
Payout Accounts oder Payouts. Bankdatenfelder oder interne Abrechnungen allein
bewirken ebenfalls keinen Geldtransfer.

Die gebündelten Mercur-2.4.1-Docs beschreiben
`@mercurjs/stripe-connector-plugin`, Mindest-Core laut Quickstart 2.3.9. Der
Connector ist lokal nicht installiert; seine ausführbare Kompatibilität mit
diesem Projekt ist noch nicht getestet. Dokumentierter Umfang:

- Ein PaymentIntent für den Cart, manuelle Autorisierung und Capture-Steuerung.
- Express-Onboarding/KYC, Transfers pro Seller-Order, Reversals bei Refunds.
- Periodisches Netting/Settlements und Bank-Payouts sowie Admin-/Vendor-Ansichten.
- Provider-Idempotenz je Mercur-Datensatz/Versuch, Jobs und Event-Subscriber.

Eine Stripe-**Transfer**-Buchung vom Plattformkonto auf den Connected-Account-
Saldo und ein Stripe-**Payout** von dort zur Bank sind verschiedene Schritte.

Installation würde neue Backend-Abhängigkeit, Plugin-Tabellen/Migrationen,
Payment-/Payout-Konfiguration und Regionsdaten benötigen. Dokumentierte IDs
sind `pp_stripe-connector_stripe` und `pop_stripe-connect_stripe`; sie sind
nicht mit dem installierten Basisprovider `pp_stripe_stripe` zu verwechseln.
Es werden getrennte Plattform- und Connect-Webhook-Secrets benötigt.

Die Docs verwenden Accounts-v1-/Express-Konzepte. Ein später ausgewählter
Plugin-Release muss auf aktuelle Stripe-API-/Account-Verträge geprüft werden;
kein stiller Austausch durch Accounts v2 und keine ungeprüfte Installation
von `latest`.

Ein Connector-Start kann laut Docs automatisch Seller onboarden, Capture- und
Transfer-Jobs ausführen. Für eine Sandbox wären diese Funktionen zuerst
bewusst zu begrenzen, Notifications extern auszuschalten und alte System-
Bestellungen vor diesen Jobs zu isolieren. Ohne installierten Plugin-Code
ist deren Filterung historischer Bestellungen noch nicht verifiziert.

Lokale Primärquellen: gebündelte Dateien
`content/learn/payouts.mdx` und
`content/resources/integrations/stripe-connect/{architecture,configuration,quickstart}.mdx`
unter `backend/node_modules/@mercurjs/docs/`.

## 7. Länderabdeckung und offene Provider-Bestätigungen

Die österreichische Betreiberin und die Seller müssen jeweils zum konkreten
Provider-Produkt und Geldfluss passen. Herkunftsland einer Person ist kein
Ersatz für den tatsächlichen Unternehmens-/Kontostandort. Keine Länderzuordnung
der bisherigen Test-Seller wird erfunden oder geändert.

| Produkt / Land | Kenia `KE` | Simbabwe `ZW` | Gambia `GM`, Phase 2 |
| --- | --- | --- | --- |
| Stripe Connect, Self-Service aus AT | Durch allgemeine Cross-Border-Doku nicht gedeckt | Nicht gedeckt | Nicht gedeckt |
| Adyen for Platforms | Nicht in veröffentlichter Onboarding-Länderliste | Nicht gelistet | Nicht gelistet |
| Stripe Global Payouts | Empfängerland KES gelistet, Wire dokumentiert | Nicht in geprüfter Empfängerliste | Empfängerland GMD gelistet, Wire dokumentiert |
| Mercur-Adapter für Global Payouts / Mobile Money | Nicht vorhanden | Nicht vorhanden | Nicht vorhanden |

Stripe nennt für Self-Service-Connect-Cross-Border US, UK, EWR, Kanada und
Schweiz als miteinander unterstützte Regionen. Die Pilotländer liegen
außerhalb; Alternativen bedürfen Sales-/Produktfreigabe.
[Stripe Connect Cross-Border](https://docs.stripe.com/connect/connect-cross-border-payouts).

Global Payouts ist ein anderes Produkt: US/UK sind allgemein als Sender
aufgeführt, Österreich nur unter anfragbarem Private Preview. Die Empfängerliste
gilt ausdrücklich für die unterstützten Sender; KE/GM-Einträge beweisen deshalb
keinen freigegebenen österreichischen Korridor. ZW wurde in der geprüften Liste
nicht gefunden. Eine hypothetische AT-Preview ersetzt auch keinen Mercur-Adapter.
[Global-Payouts-Verfügbarkeit](https://docs.stripe.com/global-payouts),
[Empfängerländer](https://docs.stripe.com/global-payouts/recipient-countries),
[Empfängeranforderungen](https://docs.stripe.com/global-payouts/recipient-requirements).

Adyens veröffentlichte Platforms-Liste führt Österreich auf, die drei
Seller-Pilotländer jedoch nicht. Eine gewöhnliche Adyen-Kundenzahlung oder
weltweite Kartenakzeptanz belegt keine Plattform-Seller-Auszahlbarkeit.
[Adyen Platforms](https://docs.adyen.com/platforms),
[Adyen Onboarding](https://docs.adyen.com/platforms/onboard-users/).

Als Prüfspur für einen separaten Mobile-Money-Adapter dokumentiert Flutterwave
KES/M-Pesa-Payouts samt Senderdaten. Die dortige Liste bestätigt weder einen
österreichischen Marketplace-Sendevertrag noch ZW/GM-Auszahlungen. Das ist
eine zu prüfende Option, keine Empfehlung als bereits passende Gesamtlösung.
[Flutterwave Mobile-Money-Payouts](https://developer.flutterwave.com/docs/payout-outflow/mobile-money-transfer).

Für **jedes** Pilotland schriftlich beim konkret gewählten Provider bestätigen:

- Darf eine österreichische Marketplace-Betreiberin kommerzielle Seller-
  Erlöse in dieses Land auszahlen? Vertrag, zulässiger Geldfluss und mögliche
  individuelle Produktfreischaltung; keine Schlussfolgerung aus Kartenakzeptanz.
- Einzelperson oder Unternehmen: erlaubte Rechtsform, Wohn-/Geschäftssitz,
  Identitäts-/Adressnachweise, gegebenenfalls Vertreter und wirtschaftlich
  Berechtigte; welche KYC-Stati tatsächlich Transfers und Payouts erlauben.
- KE: Bank versus M-Pesa, unterstützte KES-/FX-Korridore, Kontoinhaber-
  beziehungsweise Wallet-Namensabgleich, Telefonnummer und erforderliche Senderdaten.
- ZW: explizite Zusage für Bank beziehungsweise gewünschten Wallet-Betreiber,
  unterstützte Auszahlungswährung, Kontoformat, FX/Settlement und mögliche
  Einschränkungen. Keine EcoCash-/Bank-Verfügbarkeit ohne Providerbeleg behaupten.
- GM: Phase-2-Freigabe für konkrete Bank-/Wallet-Schiene und Währung statt
  Übernahme der KE-/ZW-Regeln.
- Mindest-/Höchstbeträge, Gebühren, Ankunftszeiten, Rückläufer, Refund-/Reversal-
  Verfahren, Salden-/Finanzierungsanforderungen und Testdaten pro Korridor.

## 8. Umsetzungspakete, Aufwand und Risiken

Schätzungen in Entwicklungstagen nach Kontozugang/Freigaben, keine verbindlichen
Liefertermine und ohne Wartezeit für Provider-Verträge oder KYC:

| Paket | Konkreter Inhalt | Aufwand |
| --- | --- | --- |
| A: Stripe-Kundenzahlung | additive Backend-Registrierung, enge BFF-Payment-Verträge, Elements, DE/EN, 3DS/Return, Webhooks, Regressions- und genehmigte Sandbox-Tests | 3–5 Tage |
| B: Adyen alternativ | Advanced-Flow-/Details-Anbindung, Drop-in, HMAC, Berücksichtigung der installierten Provider-Grenzen, entsprechende Tests | 4–7 Tage; nicht zusätzlich zu A nötig |
| C: Mercur Connect | kompatibler Plugin-Release, isolierte Migrationen, Test-Onboarding, Jobs/Capture/Transfers/Settlement/Refunds und Rollenabnahme | zusätzlich 5–10 Tage, **nur bei bestätigtem Länder-Fit** |
| D: separater Payout-Adapter | Mercur-Provider-Interface, providerabhängiges KYC/Bank/Mobile Money, Webhooks, Idempotenz, Reconciliation, Rückläufer und Länderabnahme | grob 10–20 Tage; ohne Providervertrag noch nicht belastbar |

Wesentliche Risiken: nicht freigegebene AT→KE/ZW-Korridore; Verwechslung von
Kundenzahlung und Seller-Auszahlung; Adyen-Capture-/Webhook-Grenzen; alte
System-Orders in neuen automatischen Jobs; autorisierte, aber nicht eingezogene
Kartenzahlungen bei langem Versand; Gebühren/FX versus interne Seller-Anteile;
Cookie-Rückkehr und In-Memory-Verlust; API-/SDK-/Account-Versionen sowie
doppelte oder unklare externe Operationen.

Vor dem ersten externen Sandbox-Zahlungstest müssen Konto/Schlüssel,
Provider-Registrierung und Testregion ausdrücklich genehmigt sein. Ebenso
Frontend-SDK, Webhook-Erreichbarkeit, Testmodusprüfung, .invalid-Kontakte,
konkrete Testfälle und Zahl neuer Testbestellungen. Bestehende bestätigte
Bestellungen bleiben unangetastet; System-Payment und Mock-Modus müssen ihre
Regressionstests bestehen. Ein reiner Autorisierungstest ist getrennt von
Capture, Refund, Fulfillment und Auszahlung abzunehmen.

Für ein späteres Connect-Experiment ist eine getrennte Testumgebung zum Schutz
des erfolgreichen PoC sinnvoll; deren Einrichtung, Datenkopie und Migrationen
wären ein neuer Freigabegegenstand und wurden hier nicht vorgenommen.

## 9. Nachweise und Arbeitsstand

Lokale Prüfung: `medusa-config.ts`, API-`package.json`, installierte Provider-
Pakete/Typen, `AbstractPaymentProvider`, Mercur-Payout-Loader/-Interface,
Completion-/Payment-Split-/Payout-Workflows, Store-Payment-Session-Verträge und
Webhook-Routen. DB-Abfragen ausschließlich in `BEGIN READ ONLY`; keine
Provider-Methode wurde gegen Stripe/Adyen aufgerufen.

Nur dieses Analysedokument wurde neu im Repository angelegt. Keine Anwendung,
Abhängigkeit, lokale Secret-Datei oder Backend-Konfiguration wurde geändert.
Aktuelle Statusabfrage ohne Secrets liegt ignoriert unter
`.cache/step14/readonly-status.json`. Keine Tests/Builds wiederholt, da keine
Anwendungsänderung vorliegt. Git-Diff/Status geprüft; vorhandene Arbeiten bleiben
erhalten, keine Commits, Pushes, Deployments oder Branch-Wechsel.

Online-Quellen wurden am 30.11.2026 geprüft. Länderlisten und Preview-Zugänge
sind vor Implementierung und vor einem späteren Live-Betrieb erneut zu prüfen.
