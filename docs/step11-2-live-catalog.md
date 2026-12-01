# Schritt 11.2 – Nuxt-BFF und lokaler Live-Katalog

Stand: 27.11.2026 (Europe/Berlin).
Nur lokale Frontend-Integration; kein Commit, Push oder Deployment.

## Git-Basis

Branch: `feature/mercur-integration`, Basis
`1ce4ca1b3c3e982e0449f1cd6b8d088b291686d5` (`origin/main`).
Backend-Referenz unverändert `b7871d8cd5bfc0a1abb342cd5f40365f0f88d957`.

Das vollständige Analysedokument aus 11.1 wurde gelesen und beim Branchwechsel
mit identischem SHA-256 erhalten. Es bleibt zusätzlich uncommittiert vorhanden.
`git fetch origin` aktualisierte nur Remote-Tracking-Referenzen:

- Lokales `release/V1`: `a90c237`; Remote: `a1bbff5` (nur Umordnung der
  Runtime-Konfiguration für Lint).
- Lokales `main`: `2b0b788`; Remote: `1ce4ca1`.
- Remote-main enthält den gesamten Release (`a1bbff5` ist gemeinsame Basis),
  anschließend `e9d36ce` (Passwortschutz beim Prerender-Build) und `1ce4ca1`
  (Entfernung von Homepage-Prerender, das den Passwortschutz umgehen konnte).

Deshalb wurde die vorläufige Empfehlung „Release als Basis“ aus 11.1 durch
den nachweislich vollständigeren main-Stand mit Sicherheitskorrekturen ersetzt.
Kein lokaler Release-/main-Branch wurde zurückgesetzt oder überschrieben.
Der neue lokale Branch wurde von `origin/main` erstellt; noch kein Remote-
Integrationsbranch. Der tatsächliche Doris-Deployment-Branch bleibt mangels
Vercel-Projektmetadaten unbestätigt. Keine Änderung an Vercel, Domainalias,
Passwortschutz oder Remote-Branches. Vor einem späteren Push bleibt die
Preview-/Production-Deployment-Zuordnung separat zu klären.

## Architektur und Dateien

Browser/SSR → `GET /api/marketplace/products` → explizite Mercur-Store-GETs.
Kein freier Proxy, keine Admin-/Vendor-API, keine Weitergabe von Browser-
Authorization, Cookies oder `x-seller-id`. BFF setzt nur Publishable Key und
Accept. Der Key bestimmt den einen erlaubten Sales Channel. Ein zusätzlicher,
vom Browser frei wählbarer Channel wird nicht angeboten.

Neue Dateien:

- `.env.example`: ausschließlich Platzhalter und Mock-Standard.
- `shared/types/marketplace.ts`: separates öffentliches Katalogmodell.
- `server/utils/mercur-client.ts`: lokale Origin-Allowlist, Modusprüfung,
  feste GET-Pfade, 8-Sekunden-Gesamtbudget, keine Redirects/automatischen Retries.
- `server/utils/marketplace-mapper.ts`: Laufzeitvalidierung, Identitätsprüfung,
  erlaubtes DTO, keine Rohweitergabe.
- `server/api/marketplace/products.get.ts`: BFF, `Cache-Control: no-store`,
  bereinigte Fehlercodes statt interner Antworten.
- `app/composables/useMarketplaceCatalog.ts`: SSR-fähiges `useFetch` mit
  Payload-Hydration und gemeinsamem serverbestimmtem Datenquellenmodus.
- `app/utils/marketplace-catalog.ts`: getrennte Mock-/Live-Präsentation und
  testbare Such-/Filterlogik; kein Schreiben in den Mock-Store.
- `server/utils/marketplace.test.ts`: synthetische Unit-/Client-/Fehlertests.
- Dieses Dokument. `docs/step11-1-integration-analysis.md` wurde mitgenommen.

Geändert: `nuxt.config.ts` (nur zusätzliche private Runtime-Schlüssel),
`vitest.config.ts` (Server-Tests einschließen), `i18n/locales/en.json` und
`de.json` (neue Katalogtexte), `app/pages/products/index.vue` (isolierte
Katalogdarstellung). Keine Dependency-/Lockfile-/Versionsänderung.

Homepage, Navigation, Community, Mock-Auth, Studio, bestehender Mock-Store,
`useProducts`, `useMakers`, Detailseiten und Passwort-Middleware sind gegenüber
der gewählten Basis unverändert. Merkmal des bestehenden Prototyps bleibt:
Mock-Accounts sind keine echten Customer-Konten.

## APIs und Mapping

Der BFF verwendet ausschließlich:

```text
GET /store/products?limit=100&region_id=<configured-region>
GET /store/offers?limit=100&region_id=<configured-region>&fields=+inventory_quantity,+in_stock
```

Der Publishable Key wird serverseitig hinzugefügt, nie als Querystring.
Die Plus-Expansion erhält erforderliche Standardbeziehungen für Preisberechnung.
Beide vollständigen Listen werden über Produkt-/Variant-/Offer-IDs verbunden.
Dieser erste PoC unterstützt maximal 100 Produkte und 100 Offers. Stimmen
`count` und gelieferte Länge nicht überein, wird abgelehnt statt unvollständige
Seiten zusammenzufügen. Größere Kataloge brauchen ein eigenes Paging-Konzept.

Mapping: Produkt-ID, Handle, Originaltitel/-beschreibung, erlaubte HTTP(S)-
Bild-URLs, echte Kategorien und Varianten; pro Offer dessen ID, Varianten-ID,
Seller-ID/-Name, berechneter Preis/Währung/Tax-Inclusive-Flag und berechnete
Verfügbarkeit. Seller-/Produkt-/Variant-Widersprüche, doppelte IDs, ungültige
Preise oder Bestände werden abgelehnt. Fehlende Preise/Bestände bleiben null.
Keine internen Inventory-Links, Lager-IDs, privaten Sellerfelder oder Metadata
im öffentlichen DTO. Ein Produkt mit mehreren Offers ergibt getrennte Karten
je Offer; keine willkürliche Sellerwahl.

Medusa-Beträge werden unverändert in Hauptwährungseinheiten übernommen:
`29` bedeutet hier `29 EUR`, keine Division/Multiplikation mit 100.
Die Originaltexte dienen in DE und EN als dokumentierter Fallback, nicht als
behauptete englische Übersetzung. Fehlende Bilder/kaputte Bild-URLs haben einen
übersetzten Hinweis. Keine Kategorie wird erfunden; derzeit alle „nicht
zugeordnet“. Sellerorte fehlen, deshalb kein Länderfilter im Live-Modus.
Die erste Kategorie eines Produkts wird als Kartenkategorie/Filter verwendet;
Mehrfachkategorien benötigen später eine gezielte UI-Erweiterung.

Live-Karten haben **keine Detailnavigation**, bis echte Detailseiten in
Schritt 11.4 freigegeben und umgesetzt sind. Bestehende Mock-Karten verlinken
weiter auf ihre unveränderten Mock-Detailseiten. Kein Kauf-/Cart-/Inquiry-
Schreibvorgang für Mercur-Produkte.

## Runtime und lokale Startanleitung

Alle neuen Schlüssel sind privat, nicht `runtimeConfig.public`:

| Variable | Bedeutung |
| --- | --- |
| `NUXT_MARKETPLACE_MODE` | Standard `mock`; nur explizit `mercur` aktiviert das Backend |
| `NUXT_MERCUR_BASE_URL` | Für diesen Meilenstein ausschließlich lokales HTTP-Origin (`localhost`, `127.0.0.1`, `::1`), keine Credentials/Unterpfade |
| `NUXT_MERCUR_PUBLISHABLE_KEY` | Vorhandener lokaler Store-Key, genau einem Sisterhood-Channel zugeordnet |
| `NUXT_MERCUR_REGION_ID` | Bestehende AT-Region |

Ungültiger Modus oder fehlende Live-Konfiguration wird abgelehnt. Bei
Upstream-Ausfall HTTP 502, bei Timeout 504, bei fehlender Konfiguration 503;
die Seite zeigt einen übersetzten Fehler mit „Erneut versuchen“. Kein stiller
Wechsel auf Mock-Produkte. Standard-Mock benötigt keine Backend-Verbindung.

Getrennte PowerShell-Fenster verwenden. Für Entwicklung (keine Installation):

```powershell
Set-Location D:\Akofa2026\Projects\Sisterhood-Platform
# Fenster 1: unveränderter Demo-Datenpfad
$env:NUXT_MARKETPLACE_MODE = 'mock'
pnpm.cmd run dev --host 127.0.0.1 --port 3100
```

```powershell
Set-Location D:\Akofa2026\Projects\Sisterhood-Platform
# Fenster 2: nur eigene laufende PoC-API; Key wird nicht ausgegeben
$env:NUXT_MARKETPLACE_MODE = 'mercur'
$env:NUXT_MERCUR_BASE_URL = 'http://localhost:9000'
$env:NUXT_MERCUR_REGION_ID = 'reg_01M857VBFQ3YCGQ7H7XEZ2R7BF'
$keyFile = 'D:\Akofa2026\Projects\Sisterhood-PoC-Medusa-Mercur\.cache\step6\publishable-api-key.json'
$env:NUXT_MERCUR_PUBLISHABLE_KEY = (Get-Content $keyFile -Raw | ConvertFrom-Json).token
pnpm.cmd run dev --host 127.0.0.1 --port 3101
```

Keine Schlüsselwerte kopieren/ausgeben. Die Datei ist die bereits vorhandene
lokale Backend-Keyablage, nicht Teil dieses Frontend-Repositories. Alternativ
die Platzhalter aus `.env.example` in einer ignorierten `.env` lokal setzen;
niemals den echten Key einchecken. Keine Vercel-Variablen setzen.

Bereits laufende Abnahmeserver nicht doppelt starten. Für die technische
Abnahme wurde `pnpm.cmd run build` und dann in beiden Fenstern mit denselben
jeweiligen Modusvariablen `node .output/server/index.mjs` verwendet; dazu
`$env:HOST='127.0.0.1'` und `$env:PORT='3100'` bzw. `'3101'` setzen.
Diese Produktionsserver lesen keine `.env` automatisch, sondern Prozess-
Umgebungsvariablen. Je Prozess Strg+C zum Stoppen; danach gegebenenfalls neue
Shell verwenden, damit Live-Variablen nicht versehentlich weitergelten.

## Ergebnisse und Tests

| Live-Produkt | Seller | EUR | Bestand |
| --- | --- | ---: | ---: |
| Handgemachter Keramikbecher Sand | Amara | 29,00 | 11 |
| Makramee-Wandbehang Natur | Amara | 49,00 | 6 |
| Leinenschal Salbei | Lena | 39,00 | 14 |
| Canvas-Umhaengetasche Schwarz | Lena | 59,00 | 8 |

Alle vier kommen tatsächlich aus dem Backend; keine Produktliste im Client
hardcodiert. Verfügbarkeit ist eine Momentaufnahme, keine Reservierung.

- **73 Tests bestanden**: 47 bestehende Frontendtests und 26 neue Katalogtests
  (einschließlich parametrisierter Fälle). Mapping/Einheiten/Seller-/Varianten-
  Scope, fehlende Inhalte, Bilder, Bestände, vollständige Listen, Mehrfachoffers,
  Mock-Default, kein Upstream im Mock-Modus, feste GETs, Region/Key-Header,
  Origin-Allowlist, Fehlerbereinigung, 8-s-Abbruch, Quellentrennung und Filter.
- **Lint, Typecheck und Produktionsbuild bestanden.** Build meldet Hinweise
  zu Plugin-Laufzeiten und einer entfernten `NO_SIDE_EFFECTS`-Annotation;
  keine Buildfehler und kein Versionsupdate als Workaround.
- Beide BFF-Modi und `/products`, `/de/products` per lokalem GET geprüft.
  Live-SSR enthält die vier Produkte; keine falschen Live-Detail-Links.
- Isolierter Fehlerlauf auf 3102 mit unerreichbarem synthetischem Ziel:
  BFF 502, beide Sprachseiten kontrollierter Alert/Retry, keine Mock-Karten.
  Der echte Backendprozess wurde dafür nicht gestoppt; Testserver beendet.
- 79 öffentliche Build-Textdateien sowie Live-SSR und BFF-DTO auf den
  tatsächlich verwendeten Key geprüft: **0 Treffer**. Keine private Runtime-
  Konfiguration oder Inventory-Links im geprüften öffentlichen DTO/HTML.
  Die vorhandenen öffentlichen Demo-Anmeldedaten bleiben Teil des unveränderten
  Mock-Prototyps; sie sind keine Backend-Zugangsdaten.
- `.env` und Prüfprotokolle unter `.cache/step11-2/` sind Git-ignoriert.
  Keine Backend-Geschäftsdaten geändert: der neue Client kann nur zwei GET-
  Routen ausführen; keine Backend-Schreibaufrufe oder Aktionshelper ausgeführt.

### Noch offene Browserabnahme

Der Browser-Access-Host war nicht verfügbar; auch der lokale Computer-Use-
Node-Runtime-Start scheiterte mit fehlendem Pfad. Deshalb **keine visuelle
Browserabnahme und kein nachgewiesener clientseitiger Hydration-/Konsolentest**.
SSR-HTML und reine Logiktests ersetzen diese Abnahme nicht.

Manuell öffnen:

- Mock: `http://127.0.0.1:3100/products` und `/de/products`.
- Mercur: `http://127.0.0.1:3101/products` und `/de/products`.

Prüfliste: vier Karten und richtige Preise/Seller/Bestände, Sellerfilter je
zwei Produkte, Suche nach Becher/Schal oder Seller, keine Treffer bei Unsinn,
Sprachwechsel/Refresh ohne Hydrationwarnungen, Bildhinweise und deaktivierte
Live-Detailnavigation, Mobilansicht ohne Überlauf. Im Mock-Modus Detail-Links,
Kategorien/Länder und gespeicherte Demo-Änderungen prüfen. Homepage, Community,
Login/Studio müssen ihre bisherigen Daten/Abläufe behalten. Keine Bestellung
oder Zahlung zur Katalogabnahme nötig.

## Grenzen und nächster Schritt

Nur lokaler, lesender Katalog. Kein Checkout, Cart, Customer-Login, Seller-
Dashboard oder Community-Identitätsmapping hinzugefügt. Keine Server-Sessions
und kein Stripe. Fehlende Produktinhalte werden nicht automatisch ergänzt;
die 0-%-Teststeuer bleibt Backend-Testkonfiguration. Keine produktive Freigabe.
Zeitgleiche Katalogänderungen zwischen den zwei GETs sind keine atomare
Momentaufnahme; inkonsistente Beziehungen werden konservativ abgelehnt.
Für späteres Hosting muss die lokale Origin-Allowlist gezielt überarbeitet und
das Backend sicher erreichbar gemacht werden; kein Vercel-Zugriff auf Windows-
localhost. Zuerst manuelle Browserabnahme und separat Git-Sicherung freigeben;
danach öffentliche Seller-/Offer-Darstellung und echte Produktdetails planen.
