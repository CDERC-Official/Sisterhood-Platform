# Schritt 13 – Checkout, Versand und simulierte Zahlung

Stand: 30.11.2026. Lokaler PoC, kein Commit/Push/Deployment.

## Implementierter Umfang

`/checkout` übernimmt den Live-Warenkorb. Gastkontakt und österreichische
Liefer-/Rechnungsadresse werden validiert und im Backend-Warenkorb gespeichert.
Eine separate Rechnungsadresse ist möglich. Für diesen lokalen Test werden
ausschließlich E-Mail-Adressen unter `.invalid` angenommen. Keine Verbindung
zwischen Demo-Auth und Commerce-Kundendaten; für den geprüften Gastpfad ist kein
Customer-Login nötig.

Mercur liefert Versandoptionen gruppiert nach Seller. Der BFF veröffentlicht
nur passende Optionen des vorhandenen `manual_manual`-Providers. Er validiert
eine Auswahl je Seller erneut gegen Mercur und speichert sie mit dem
Standardworkflow. Versandpreise, Steuern und Gesamtsummen kommen aus Mercur;
im Frontend sind keine Versandtarife hinterlegt.

Payment Collection und Payment Session verwenden ausschließlich
`pp_system_default`. Die UI bezeichnet sie als simulierte Testzahlung.
`pending` bedeutet vorbereitet, nicht bezahlt. Ein Hash des aktuellen
Backend-Warenkorbs, der Kontaktangaben und Versandauswahl verhindert die
Verwendung einer veralteten Bestellübersicht. Warenkorb-, Adress- und
Versandänderungen invalidieren die lokale Payment-Freigabe. Ungespeicherte
Formularänderungen sperren die nächsten Schritte in der UI.

Die Completion-Anbindung und `/order-confirmation` sind implementiert, aber
der tatsächliche Abschluss ist gesperrt. Zwei private Runtime-Konfigurationen
müssen nach gesonderter Freigabe zusammenpassen:

- `NUXT_MARKETPLACE_ALLOW_TEST_COMPLETION`: Standard `false`.
- `NUXT_MARKETPLACE_TEST_COMPLETION_CART_ID`: Standard leer; bindet eine
  spätere Freigabe an genau den geprüften serverseitigen Testwarenkorb.

Diese Werte wurden nicht aktiviert. Ein Browserparameter kann die Sperre nicht
aufheben. Mock bleibt der Standardmodus; es gibt keinen stillen Live-zu-Mock-Fallback.

## APIs und Standardworkflows

| Zweck | Mercur-/Medusa-Endpunkt | Wiederverwendung |
| --- | --- | --- |
| Warenkorb laden | `GET /store/carts/{id}` mit expliziten Positions-, Versand- und Payment-Feldern | Cart-Modul, Backend-Summen |
| Kontakt/Adresse | `POST /store/carts/{id}` | Update-Cart-Workflow |
| Versandoptionen | `GET /store/shipping-options?cart_id=...` | `listSellerShippingOptionsForCartWorkflow` |
| Versand auswählen | `POST /store/carts/{id}/shipping-methods`, Array aus `option_id` | `addSellerShippingMethodToCartWorkflow` |
| Payment Collection | `POST /store/payment-collections` | Medusa Payment-Collection-Workflow |
| Payment Session | `POST /store/payment-collections/{id}/payment-sessions` | `createPaymentSessionsWorkflow`, System-Provider |
| Abschluss, derzeit gesperrt | `POST /store/carts/{id}/complete` | `completeCartWithSplitOrdersWorkflow` |
| Seller-Bestelldetails nach Abschluss | `GET /store/orders/{id}` | `getOrderDetailWorkflow`, ausschließlich IDs aus eigener Completion |
| Provision nach Abschluss | interner Mercur-Workflow | `refreshOrderCommissionLinesWorkflow` |

Nuxt stellt nur `GET/POST /api/marketplace/checkout` zusätzlich bereit. Die
Aktionen sind `contact`, `shipping`, `payment`, `complete`. Alle unbekannten
Felder, insbesondere Preise, Provider-, Warenkorb- und Bestell-IDs, werden
abgewiesen. Bestellzugriff erfolgt über die eigene Session und nicht über
einen frei wählbaren Bestellparameter.

Eigenentwicklungen beschränken sich auf BFF-Orchestrierung, Eingabe-/DTO-
Validierung, Session- und Wiederholungsschutz, DE-/EN-UI und Tests. Es gibt
keine eigene Split-, Versandpreis- oder Provisionsberechnung.

## Abschluss- und Fehlersicherheit

Pro Session werden Cart- und Checkout-Operationen serialisiert. Der installierte
Split-Workflow ist als `idempotent: false` deklariert. Deshalb wird unmittelbar
vor dem Completion-Aufruf ein unsicherer Zustand gesetzt. Bei Netzwerkfehler
oder ungültiger Antwort bleiben weitere Mutationen und Abschlussversuche
gesperrt. Ein Operator muss den tatsächlichen Backend-Zustand prüfen; es gibt
keinen automatischen Retry und keine automatische Entsperrung.

Eine HTTP-200-Antwort vom Typ `cart` mit Payment-Fehler wird als Fehler
behandelt. Eine erfolgreiche `order_group` muss zum eigenen Cart, seinen
Sellern und seiner Summe passen. Erst dann werden die Seller-Order-IDs in
der Session gespeichert. Wiederholte erfolgreiche Anfragen lesen diese
Bestellungen, statt erneut abzuschließen. Die Bestätigung übernimmt die
tatsächlichen Seller-Order-Summen und Zahlungsstatus aus der Store API.

Der BFF gibt keine Payment-Session-Daten, Collections, Backend-Cart-IDs,
Provider-Geheimnisse, privaten Seller-Informationen oder Upstream-Fehlertexte
aus. Cookies bleiben HttpOnly/SameSite Strict; bei HTTPS wird Secure gesetzt.
Origin-/JSON-Prüfung, feste lokale Upstream-Origin und No-Store gelten auch
für Fehlerantworten. Zugriff auf bestätigte Bestellungen ist an die eigene
Session gebunden.

Wichtige Backend-Grenze: Die installierte Standardroute
`GET /store/orders/{id}` ist selbst nicht kundenauthentifiziert. Unser BFF
akzeptiert keine frei vorgegebenen IDs. Vor einem externen Betrieb muss auch
der direkte Backend-Zugriff passend abgesichert werden.

## Tatsächlich durchgeführte Prüfungen

- Schritt-12-Abschlusslauf: 103 Unit-Tests erfolgreich.
- Neuer vollständiger Unit-Lauf: 114 Tests in 10 Dateien erfolgreich.
- Synthetische Tests: Gastvorbereitung, Backend-Summen, manipulierte Eingaben,
  fremde Versandoptionen, private DTO-Grenzen, fehlende Sessions, Freigabesperre,
  veraltete Revision, Payment-Fehler bei HTTP 200, doppelte Completion,
  falsche Order-Group-Zuordnung und unsicheres Netzwerkergebnis.
- Reale Prüfung gegen die laufende lokale API über den gebauten Nuxt-BFF:
  zwei Produkte/Seller, fiktiver Gastkontakt in Graz, zwei Versandmethoden,
  68 EUR Warenwert, 9,80 EUR Versand, 0 EUR Steuer, 77,80 EUR Gesamtbetrag.
- System-Payment-Session erfolgreich vorbereitet, Status `pending`.
  Erneute Initialisierung des unveränderten Checkouts erzeugt keinen weiteren
  Payment-Aufruf.
- Ungültiger Kontakt, Preis-Overposting, vertauschte Seller-Versandoptionen,
  veraltete Revision und fremde Origin wurden abgewiesen.
- Session-Isolation sowie verlorene Zuordnung nach einem neuen Serverprozess
  tatsächlich geprüft: keine Cart-Zuordnung und leere Bestätigungsdaten.
- DE-/EN-SSR für Checkout und leere Bestätigungsseite erfolgreich. Kein
  Publishable Key oder Backend-Cart-/Payment-Identifier im HTML/DTO gefunden.
- Mock-Checkout und Bestätigungsseite ohne Backend-Aufruf erfolgreich.
- Abschlussversuch bei geschlossener Sperre: HTTP 403; **null Upstream-
  Completion-Aufrufe**. Produktbestände unverändert.
- Lint, Typecheck und Produktionsbuild erfolgreich. Build und Nitro-Prüfung
  erfolgen in einer ignorierten Quellkopie unter `.cache/step13/qa` mit
  vorhandenen Dependencies; keine Installation und keine neue Dependency.

Das sind reale API-/BFF-/SSR-Integrationstests und synthetische Completion-Tests,
kein erfolgreich abgeschlossener realer Bestelltest. Visuelle Browser-Abnahme,
Mobile, Tastatur, Hydration und Seller-Portal-Prüfung neuer Bestellungen bleiben
offen. Die Browser-Abnahme aus Schritt 12 wurde vom Nutzer abgebrochen.

## Konkrete Freigabevorlage für eine Testbestellung

| Seller | Produkt | Menge | Warenwert | Versand | Erwartete Provision | Warenanteil nach Provision |
| --- | --- | --- | --- | --- | --- | --- |
| Amara | Handgemachter Keramikbecher Sand | 1 | 29,00 EUR | 4,90 EUR | 2,90 EUR | 26,10 EUR |
| Lena | Leinenschal Salbei | 1 | 39,00 EUR | 4,90 EUR | 3,90 EUR | 35,10 EUR |
| Gesamt | | 2 | 68,00 EUR | 9,80 EUR | 6,80 EUR | 61,20 EUR |

Aktuelle Steuern: 0 EUR. Erwartete Bestellsumme: **77,80 EUR**.
Rechnerische Seller-Anteile einschließlich Versand: Amara 31,00 EUR,
Lena 40,00 EUR, zusammen 71,00 EUR vor weiteren Gebühren. Dies sind Erwartungen,
keine bereits verbuchten Erlöse oder Auszahlungen. Die aktuelle 10-%-Rate ist
eine PoC-Testkonfiguration und kein beschlossenes Geschäftsmodell.

Die Rate wurde in einer `BEGIN READ ONLY`-Transaktion erneut geprüft:
aktiv, Default, `percentage`, Wert 10, `include_tax=false`,
`include_shipping=false`. Tatsächliche neue Commission Lines können erst nach
dem freigegebenen Abschluss geprüft werden; es wurde keine eigene Logik ergänzt.

Fiktive Testdaten: Sisterhood Testperson, Fiktive Testgasse 13, 8010 Graz,
Österreich; `sisterhood-checkout@example.invalid`. Liefer- und Rechnungsadresse
sind im vorbereiteten Test identisch.

Erwartete Auswirkungen eines später freigegebenen Abschlusses:

- Ein Cart wird abgeschlossen, eine Order Group und zwei Seller Orders entstehen.
- Je Produkt wird eine Einheit reserviert; verfügbarer Bestand sinkt um eins.
  Der physische On-Hand-Bestand wird durch Reservierung allein nicht versandt.
- Die vorbereitete System-Payment-Session wird autorisiert; ein simulierter
  Payment-Datensatz entsteht. Kein echter Einzug, keine Auszahlung, kein
  expliziter Capture-Aufruf. Der installierte System-Provider autorisiert ohne
  externen Zahlungsdienst.
- Mercur erzeugt die Provisionsdaten über seinen Standardworkflow; erwartet
  werden 2,90 EUR und 3,90 EUR für die beiden Warenpositionen.
- Kein Fulfillment-/Label-Aufruf durch den Checkout; daher keine neuen
  Versandaufträge. Cart-Shipping-Methods sind keine Fulfillments.
- `order.placed`, `order_group.created` und Payment-/Workflow-Ereignisse können
  lokale Subscriber auslösen. Der registrierte Notification-Provider ist
  ausschließlich `local`; kein externer Mail-Provider ist in der Projekt-
  konfiguration registriert. Lokale Notifications/Logs bleiben möglich;
  sämtliche verwendeten E-Mail-Adressen sind absichtlich nicht zustellbar.

Vor dem Abschluss wurden zwei bestehende Orders, eine bestehende Order Group
und zwei bestehende Fulfillments lesend festgestellt. Diese gehören nicht
zum neuen Test und wurden nicht verändert.

Vorbereitungsprüfungen haben neue isolierte Testwarenkörbe, Adressen,
Shipping Methods und Payment-Collections/-Sessions angelegt. Keine Bestellung
wurde abgeschlossen, keine Testdaten wurden gelöscht. Der zuletzt vorbereitete
Cart ist nur in `.cache/step13/pending-cart.json` als private operative Referenz
vermerkt; die Datei enthält keinen Session-Cookie oder Auth-Token. Sie stellt
keine persistente Anwendungssession bereit. Nach Testprozess-Ende muss eine
spätere Freigabe den Cart zunächst erneut verifizieren und kontrolliert
zuordnen oder einen neuen identischen Testcart vorbereiten. Bestands- und
Preisänderungen erfordern vor Abschluss eine aktualisierte Freigabevorlage.

## Nächste Abnahme nach ausdrücklicher Freigabe

1. Exakten isolierten Testcart, zwei Mengen, Region, Preise, Versand und Rate
   erneut lesen; keine Stammdatenänderung und kein Pilotimport.
2. Nur diesen Cart für den simulierten Abschluss freigeben; unveränderte
   Übersichtsrevision und Payment-Zustand prüfen; genau einmal abschließen.
3. Order Group, beide Seller Orders und Summenkonsistenz prüfen.
4. Commission Lines, Reservierungen und erwartete Seller-Anteile lesend prüfen.
5. Seller-Portal-Bestellungen und Zahlungsstatus lesend abnehmen; keine
   Annahme-, Fulfillment-, Versand-, Capture- oder Auszahlungsaktion auslösen.
6. Temporäre Completion-Freigabe wieder schließen. Eine spätere Stornierung,
   Reservierungsfreigabe oder Bereinigung benötigt eine eigene Freigabe.

## Weitere Voraussetzungen

Die In-Memory-Zuordnung bleibt eine lokale, kurzlebige PoC-Lösung. Neustart,
Mehrprozess-/Serverless-Betrieb, persistente Gastbestellbestätigung und Recovery
nach unklarem Abschluss sind nicht produktionsreif gelöst. Pro Session wird
der abgeschlossene Testcart gesperrt; ein weiterer Kauf benötigt eine neue
Session. Es wurden keine Customer-Accounts oder Login-Flows ergänzt.

Für einen externen Payment-Sandbox-Test fehlen Providerentscheidung,
Testzugangsdaten, Freigabe der gegebenenfalls erforderlichen Dependency und
Region-/Provider-Konfiguration, sichere Webhooks sowie Redirect-/3DS-,
Fehler-, Doppelaufruf-, Capture- und Refund-Abnahme. Keine Aktivierung erfolgt.

Für internationale Shipping-Provider fehlen ein freigegebener Carrier mit
Sandbox, Seller-Absender-/Lagerdaten für Kenia und Simbabwe (Gambia in Phase 2),
Zielzonen, Paket-/Gewichts-/Zolldaten, Währungen/Tarife und getrennte Tests für
Angebotsabfrage versus verbindliche Label-/Versandbuchung. Bestehende manuelle
AT-Tarife wurden nicht geändert. Keine tatsächliche Versandbuchung erfolgt.

## Dateien und Git

Neu: `app/pages/checkout.vue`, `app/pages/order-confirmation.vue`,
`app/components/checkout/AddressFields.vue`,
`app/composables/useMarketplaceCheckout.ts`, `shared/utils/checkout.ts`,
`server/utils/marketplace-checkout.ts`, zugehöriger Unit-Test,
`server/utils/marketplace-mutation.ts`, `server/api/marketplace/checkout.get.ts`
und `.post.ts` sowie dieses Dokument und der Schritt-12-Abschlussbericht.

Erweitert: `shared/types/marketplace.ts`, `server/utils/marketplace-cart.ts`,
`server/utils/mercur-client.ts`, Cart-POST-Route, `app/pages/cart.vue`, beide
Locale-Dateien, private Runtime-Konfiguration und `.env.example`.

Frontend bleibt auf `feature/mercur-integration`; alle vorherigen lokalen
Änderungen bleiben erhalten. Backend bleibt auf
`feature/sisterhood-demo-data-import` mit seinen bereits vorhandenen
unversionierten Importskripten/Tests; keine Backend-Quellcodeänderung.
Kein Branch-Wechsel, Commit, Push, Deployment, Seed, Migration, Pilotimport,
neue Dependency oder Änderung der Währungs-/Versandkonfiguration.
