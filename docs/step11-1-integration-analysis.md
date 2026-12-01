# Schritt 11.1 – Nuxt-/Mercur-Integrationsanalyse

Stand: 27.11.2026. Nur Analyse, lesende Abfragen und dieses Dokument.
Keine Branch-Erstellung, kein Commit/Push, keine funktionalen Änderungen,
keine Dienste gestartet, keine fachlichen Backend-Mutationen.

## 1. Ergebnis und Entscheidung

Empfohlen wird ein **Nuxt-Server-API/BFF mit getrenntem Marketplace-Lesemodell**.
Der erste Meilenstein bindet ausschließlich die bestehende Produktübersicht an
die vier echten Mercur-Produkte an. Der Standard bleibt `mock`; `mercur` wird
zunächst ausschließlich lokal und ausdrücklich aktiviert. Community, Mock-Auth,
Studio, Anfragen und Startseite bleiben unverändert. Kein globaler Austausch
des gemeinsam genutzten Mock-Stores und kein Admin-/Vendor-Token im Frontend.

`release/V1` ist anhand des lokalen Inhalts die geeignete **vorläufige** Basis,
aber vor Implementierung muss der neuere Remote-Stand geprüft werden.
Vorschlag: anschließend `feature/mercur-integration` vom geprüften Release-Stand,
vorzugsweise in einem eigenen Worktree. Dieser Branch wurde nicht angelegt.

## 2. Git- und Deployment-Ausgangslage

| Gegenstand | Nachgewiesener Zustand |
| --- | --- |
| Frontend-Arbeitsbaum vor Analyse | Sauber, ausgecheckt `release/V1` |
| Frontend lokaler HEAD | `a90c2378011971771cb51fd2ee4440a588f53f4f` – Add password protection |
| Frontend lokales `main` | `2b0b788` – Setup project |
| Lokaler Branchvergleich | `main...release/V1`: 0/26 Commits; Release enthält Design, Community, Produktseiten und Preview-Schutz |
| GitHub `main`, aktuell per `git ls-remote` | `1ce4ca1b3c3e982e0449f1cd6b8d088b291686d5` |
| GitHub `release/V1`, aktuell per `git ls-remote` | `a1bbff5e58fe334c8049198287bc042a6080b317` |
| Backend lokal und GitHub `main` | `b7871d8cd5bfc0a1abb342cd5f40365f0f88d957`, Arbeitsbaum sauber |

Die lokalen `origin/*`-Referenzen sind gegenüber den tatsächlich abgefragten
Remote-Hashes veraltet. Das saubere `git status` war deshalb **kein** Nachweis
aktueller Synchronität. Es wurde kein Fetch/Pull/Merge/Checkout ausgeführt.
Inhalt und Abstammung der neueren Remote-Commits sind hier nicht geprüft;
eine Fast-forward-Möglichkeit wird nicht vorausgesetzt.

Relevante lokale/zwischengespeicherte Feature-Branches wurden mit `git branch
-avv` und den aktuellen Remote-Namen abgeglichen: Layout, Homepage, Community,
About, Products, Inquiries und Mock-Auth. Auf GitHub existieren außerdem die
Mock-Auth-/Profile-Feature-Branches. Einige ältere lokale Remote-Referenzen zu
Typen, Seeds, i18n und Account-Navigation erscheinen nicht mehr in der aktuellen
Remote-Liste. Sie sind keine verlässliche Integrationsbasis. Ein Branch
`release_v1` ist in der aktuellen Remote-Liste nicht vorhanden; der Name lautet
exakt `release/V1`, getrennt von `main`.

### Vercel: nicht nachgewiesen

Keine `vercel.json` und keine `.vercel/project.json` lokal gefunden. Die CI
führt Lint/Typecheck/Tests aus, enthält aber keinen expliziten Vercel-Deployjob.
Der README-Deploybutton ist ein generischer Starter-Link. `nuxt.config.ts` und
`server/middleware/site-password.ts` belegen HTTP-Basic-Preview-Schutz über
`NUXT_SITE_PASSWORD`, aber weder Projektzuordnung noch Deployment-Branch.
Es steht kein Vercel-Projektzugriff mit bestätigten Deployment-Metadaten zur
Verfügung. **Der tatsächlich für Doris eingesetzte Branch bleibt unbekannt.**

Vor einem späteren Push/Deploy rein lesend im richtigen Vercel-Projekt prüfen:
Git-Repository/Production-Branch, dem Doris-Domainalias tatsächlich zugeordnetes
Deployment mit Git-SHA/Branch, Preview-Deployregeln und Umgebungszuordnung.
Ein promotetes Deployment kann die bloße Production-Branch-Einstellung als
Nachweis unzureichend machen. Auch ein Feature-Push kann Preview-Builds auslösen.
Bis zur Klärung keine Veröffentlichung oder Änderung von Vercel-Variablen,
Domains oder Passwortschutz. Die neue Analyse liegt nur lokal im Release-
Arbeitsbaum; vor späterem Branchwechsel gezielt übernehmen, nicht blind pullen.

## 3. Frontend-Bestand und Mock-Abhängigkeiten

Nuxt laut Manifest `^4.6.3`, Nuxt UI `^4.12.0`, i18n `10.6.0`, pnpm
`12.15.0`; keine neue SDK-Abhängigkeit für den ersten GET-Meilenstein nötig.
Die Angaben sind Manifestwerte, keine neu installierten Versionen.

| Bereich / Dateien | Aktuelle Datenabhängigkeit | Integrationsfolge |
| --- | --- | --- |
| `app/composables/useProducts.ts` | Gemeinsamer Mock-State plus synchrones Create/Update/Delete aus `app/data/mock-store.ts` | Nicht global ersetzen; separates lesendes `useMarketplaceCatalog` vorsehen |
| `useMakers.ts` | Join `users` + `makerProfiles` über `userId`; Profiländerungen lokal | Seller ist kein Mock-User; separates öffentliches Seller-Modell |
| `useMockStore.ts` | `useState`, Seed beim SSR, Hydration nach Mount aus `localStorage` | Unverändert für Community/Demo erhalten; Mercur-Daten nicht in diesen Snapshot schreiben |
| `app/pages/products/index.vue` | Produkte + Maker; Such-, Kategorien-, Länder- und Makerfilter; EUR/KES-Formatierung | Layout/Karten/Filterdesign erhalten, Datenzugriff isolieren und Lade-/Fehlerzustände ergänzen |
| `app/pages/products/[id].vue` | Mock-ID-Lookup, Galerie, Maker-Join, Mock-Auth und `createInquiry` | Später echte Detailabfrage; Mercur-IDs nicht an Mock-Inquiry-Schreibfunktionen übergeben |
| `app/pages/index.vue` | Featured Products aus Produkten der Featured Mock-Members; Autoren aus Mock-Users; Previewdialoge | In 11.2 unverändert. Einfaches Ersetzen von Produkten würde die Member-Joins leeren |
| `useAuth.ts`, `auth.vue`, `account/index.vue`, Middleware `auth.ts`/`maker.ts`, Header | Lokale Registrierung/Anmeldung, Profil/`isMaker`, lokale Passwörter | Keine echte Customer-Session und keine Seller-Berechtigung; nicht mit Commerce-Auth gleichsetzen |
| `account/studio/**`, `studio/ProductForm.vue` | Mock-Produkt-CRUD, Besitz über `makerId` | Weiter Mock; keine Store-API für Seller-Schreibaktionen und keine Vendor-Tokens einführen |
| `useMembers.ts`, `members/**`, Header/Home-Memberkarten | Mock-User/Profile; Memberdetail zeigt Mock-Produkte | Community-Mitglieder von Handels-Sellern getrennt halten |
| `useInquiries.ts`, `account/inquiries/**`, `account/inbox/**`, Thread/List-Komponenten | Lokale Nutzer-/Produkt-IDs und Nachrichten | Kein automatischer Transport nach Mercur; Identitäts-/Produktreferenzbrücke fehlt |
| `useCommunity.ts`, `community/index.vue`, PostCard | Gemeinsamer Mock-State, lokale Posts/Replies/Users | Unverändert; keine implizite Migration durch Marketplace-Anbindung |
| `shared/types/index.ts` | `Product.makerId = User.id`, `LocaleString {en,de}`, feste Kategorieunion, `Price.amount` | Adaptermodell erforderlich; keine erfundenen User/Passwörter zum Erfüllen alter Typen |
| `app/data/seed.ts`, `app/data/mock-store.ts` und Tests | Seed/Mutation/Persistenz aller obigen Domänen | Vollständig erhalten; Reset löscht ausschließlich Demo-Snapshot |

Warenkorb, Checkout, Bestellübersicht und echte Commerce-Authentifizierung sind
im untersuchten Frontend nicht implementiert. Produktdetails bieten Anfragen,
keinen Kaufprozess. Das ist auch im MVP-Scope ausdrücklich ausgeschlossen.

### Design und Zweisprachigkeit

App-Shell, Header/Footer, CSS, Nuxt-UI-Komponenten, Hero, MemberPortrait,
HomeProductImage/ImagePlaceholder und DE/EN-Routing können erhalten bleiben.
Englisch ist unpräfixiert, Deutsch `/de`; Browser-Spracherkennung ist aus.
UI-Texte stehen in `i18n/locales/{en,de}.json`; Home/Layout haben eigene Copy-
Dateien. Neue Status-/Fehlertexte später in beiden Sprachen ergänzen.
`resolveLocaleString` wählt derzeit die Sprache, fängt aber leere Übersetzungen
nicht inhaltlich ab. Mercur liefert aktuell einfache deutsche Titel und
Beschreibungen ohne nachgewiesene englische Übersetzungsfelder. Der Adapter
muss fehlende Übersetzungen explizit auf den Originaltext zurückfallen lassen;
kein stilles Übersetzen und keine DE/EN-Vollständigkeit behaupten. Eine spätere
Übersetzungsstruktur ist separat festzulegen und anhand der installierten
Translation-Unterstützung zu prüfen. Heute keine Backend-Metadaten ändern.

## 4. Backend-Verträge: Quellen und aktuelle GET-Nachweise

Versionsbasis Mercur 2.4.1 / Medusa 2.22.3. Geprüft wurden die gebündelten
`@mercurjs/docs`-Seiten `learn/products`, `offers`, `order-groups`, `references/
api/store` und die **installierte** Implementierung unter
`backend/packages/api/node_modules/@mercurjs/core/.medusa/server/src/api/store/`.
Medusa-Auth-/Customer-/Order-Quellen unter `@medusajs/medusa/dist/api` wurden
ebenfalls gelesen. Die Dateien wurden nicht verändert. Frühere PoC-Berichte
sind historische Nachweise, nicht automatisch ein aktueller API-Test.

Alle heutigen HTTP-Aufrufe waren GET an die bereits laufende lokale API
`http://localhost:9000`; nur der vorhandene Publishable Key wurde intern gelesen.
Keine Login-/Session-/Checkout-POSTs, keine Admin-/Vendor-Authentifizierung.
Response-Inhalte wurden auf öffentliche Katalog-/Vertragsmerkmale reduziert;
keine Schlüssel, Passwörter oder Kundenadressen in dieses Dokument übernommen.

| Gegenstand | Vertrag / Ergebnis | Nachweisgrenze |
| --- | --- | --- |
| Health | `GET /health` → 200 | Heute live |
| Produkte | `GET /store/products?limit=20&region_id=<AT>` → `{products,count,offset,limit}`, count 4 | Heute live; veröffentlichte Produkte, je eine Variante |
| Produktdetail | `GET /store/products/{id}?region_id=<AT>` → `{product}` | Heute live für den Becher; übrige Details nicht einzeln abgerufen |
| Offers | `GET /store/offers?limit=20&region_id=<AT>` → `{offers,count,estimate_count,offset,limit}`, count 4 | Heute live; IDs, `seller_id`, `product_id`, `variant_id`, Seller-Kurzprofil, berechnete Preise |
| Seller | `GET /store/sellers` → zwei öffentliche Seller, `GET /store/sellers/{id}` → `{seller}` | Liste und Amara-Detail heute live; kein privates Vendor-Profil |
| Region | `GET /store/regions` → DE und AT, beide EUR | Heute live; AT-ID `reg_01M857VBFQ3YCGQ7H7XEZ2R7BF` |
| Sales Channel | Vorhandener Key lokal einem Channel zugeordnet | ID aus lokaler Key-Konfiguration; Inventory-Helper verlangt einen eindeutigen Channel-Kontext; kein öffentlicher `/store/sales-channels`-Vertrag vorausgesetzt |
| Kategorien/Bilder | `GET /store/product-categories` → count 0; vier Produkte jeweils ohne Bilder/Kategorien | Heute live; keine Kategorien oder Fotos erfinden |
| Offer-Bestand | `GET /store/offers?region_id=<AT>&fields=+inventory_quantity,+in_stock` | Heute live: 11/6/14/8, alle `in_stock: true`; explizite Expansion nötig |
| Bestehender Cart | `GET /store/carts/{id}?fields=+items.offer.*` | Heute live, zwei Positionen, beide Seller, total 77.8, nicht abgeschlossen; nur historischer Testcart gelesen |
| Versand | `GET /store/shipping-options?cart_id={id}` → Objekt mit Seller-IDs als Schlüsseln und Optionsarrays | Heute live: zwei Optionen à 4.9, beide `insufficient_inventory: false` |
| Kundenkonto | `GET /store/customers/me` ohne Customer-Session → 401 | Nur Ablehnung bestätigt, keine positive Customer-Anmeldung getestet |
| Order Groups | `GET /store/order-groups` ohne Customer-Session → 401 | Nur Auth-Grenze live; Source filtert Liste/Detail nach authentifiziertem `customer_id` |
| Publishable-Key-Pflicht | Produktliste ohne Key → 400 | Heute live; Publishable Key ist kein Kunden-/Admin-Login |

### Vier Produkte: aktuell bestätigte Zuordnung

| Produkt | Seller | Berechneter EUR-Preis | Verfügbar |
| --- | --- | ---: | ---: |
| Handgemachter Keramikbecher Sand | Amara | 29,00 | 11 |
| Makramee-Wandbehang Natur | Amara | 49,00 | 6 |
| Leinenschal Salbei | Lena | 39,00 | 14 |
| Canvas-Umhaengetasche Schwarz | Lena | 59,00 | 8 |

Beträge sind in dieser Installation EUR-Haupteinheiten, **29 ist 29 EUR,
nicht 0,29 EUR**. Aktuelle Preisantworten melden tax-inclusive; die Teststeuer
bleibt künstlich 0 %. Frontend zeigt Backendpreise und berechnet keine Steuern
oder verbindlichen Summen selbst.

### Wichtige Implementierungsdetails

- Masterprodukt ≠ Verkäuferin: Mercur unterstützt mehrere Offers verschiedener
  Seller je Produkt/Variante. Echte Handelszuordnung über Offer, nicht über
  Ersteller oder einen frei erfundenen `makerId`-Join.
- Produkte liefern mit Region `variants.offer_id` und
  `variants.calculated_price` aus dem günstigsten Offer. Beim Kauf muss das
  tatsächlich gewählte Offer erhalten bleiben; eine Varianten-ID allein genügt
  nicht. Für den aktuellen PoC ist je Produkt ein Offer vorhanden.
- Standard-Offer-DTO enthält keine berechnete Bestandszahl. `fields` als reine
  enge Ersetzung kann erforderliche Preisbeziehungen abschneiden: Ein Test mit
  nur IDs und berechneten Feldern lieferte Bestand, aber keinen berechneten
  Preis. **Bestätigte Kombination:** `fields=+inventory_quantity,+in_stock`
  mit Standardfeldern und AT-Region liefert Preis UND Bestand. Im BFF danach
  auf ein kleines erlaubtes DTO reduzieren; keine Lager-Rohdaten durchreichen.
- Bestand gehört zum Offer; `variant.manage_inventory: false` im Masterprodukt
  ist kein Beweis unbegrenzten Seller-Bestands. Verfügbarkeit ist eine
  Momentaufnahme; Backend-Validierung/Reservierung bleibt maßgeblich.
- Öffentliches Sellerprofil enthält Name/Handle/Beschreibung/Logo/Banner/
  Metadata. Amara hat Beschreibung, aber kein Logo; Metadaten nur PoC-Marker.
  `place`, Portrait und Community-User-Verknüpfung sind nicht nachgewiesen.

### Schreibverträge nur analysiert – heute nicht ausgeführt

| Funktion | Offizieller Pfad / Nutzlast |
| --- | --- |
| Cart erstellen/aktualisieren | `POST /store/carts`, `POST /store/carts/{id}` |
| Offer hinzufügen | `POST /store/carts/{id}/line-items`, strikt `{offer_id, quantity}` mit positiver ganzer Menge |
| Menge/Entfernen | `POST /store/carts/{id}/line-items/{line_id}`, `DELETE` desselben Pfads |
| Seller-Versand wählen | `POST /store/carts/{id}/shipping-methods`, `{option_id}` |
| Customer registrieren | `POST /auth/customer/emailpass/register`, anschließend `POST /store/customers` mit Identity-Token; actorlose Registrierung ist noch kein fertiges Customer-Konto |
| Login / Session | `POST /auth/customer/emailpass`, optional `POST /auth/session`; Logout `DELETE /auth/session` |
| Payment Collection/Session | Medusa-Store-Routen `/store/payment-collections`, `/store/payment-collections/{id}/payment-sessions`; ausschließlich spätere separat freigegebene lokale System-Testintegration |
| Abschließen | `POST /store/carts/{id}/complete` → diskriminierte Antwort `type: order_group` oder `type: cart` mit Fehler; HTTP 200 allein reicht nicht |
| Bestellungen | `GET /store/order-groups[/{id}]`, `GET /store/orders[/{id}]` im Customer-Kontext |

Für Bestellung/Tracking sind `fulfillment_status` und `payment_status` im
Order-Group-DTO getrennt enthalten. Default-Group-Felder enthalten keine
Trackinglabels. Medusas Order-Detail erlaubt `fulfillments` als Expansion;
welche Trackingfelder die konkrete Customer-Response tatsächlich freigibt,
muss in einem späteren authentifizierten GET-Vertragstest bestätigt werden.
Keine Admin-/Vendor-API als Ersatz für fehlende öffentliche Felder verwenden.
Die positive Sichtbarkeit vorhandener Gast-Testorders ist nicht bestätigt:
Customer-Scope kann Orders ohne passenden `customer_id` nicht einfach anzeigen.

## 5. Zielarchitektur

### BFF gegenüber direkten Browser-Aufrufen

| Ansatz | Vorteile | Nachteile / Entscheidung |
| --- | --- | --- |
| Browser → Mercur | Weniger Servercode, Publishable Key darf grundsätzlich öffentlich verwendet werden | Cross-Origin-Cookies/CORS, Basic-Auth-Headerkonflikte, Backend-DTO-Kopplung; hier nicht bevorzugt |
| Browser/SSR → Nuxt `/api/marketplace/*` → Mercur Store | Gleiche Origin, kontrollierte DTOs, zentraler Kontext/Timeout/Fehler, Customer-Session serverseitig kapselbar | Zusätzliche schlanke Schicht; empfohlen |

BFF ausschließlich mit festem konfiguriertem Backend-Origin und expliziten
Store-Routen. Kein generischer URL-/Methoden-Proxy, keine weitergereichten
Client-Admin-/Vendor-/`x-seller-id`-Header. Eingaben, Paging und IDs validieren.
Upstream-Fehler in erlaubte fachliche Codes übersetzen: 400 Validierung/Bestand,
401 Customer-Login, 404 nicht vorhanden, 429 begrenzen, 502/504 Backend/Timeout.
Keine Tokens, Rohantworten, Passwörter oder internen Stacktraces protokollieren.
Nur sichere GETs begrenzt wiederholbar; Schreibaktionen niemals blind retryen.

### Runtime, SSR und Hydration

Vorgeschlagene, **noch nicht angelegte** private Runtime-Schlüssel:
`marketplaceMode` (Standard `mock`), `mercurBaseUrl`,
`mercurPublishableKey`, `mercurRegionId`. Entsprechende Overrides
`NUXT_MARKETPLACE_MODE`, `NUXT_MERCUR_BASE_URL`,
`NUXT_MERCUR_PUBLISHABLE_KEY`, `NUXT_MERCUR_REGION_ID` nur in ignorierter lokaler
Umgebung. Region/Channel-IDs sind keine Secrets; der Key bleibt beim BFF dennoch
serverseitig. Keine Admin-/Vendor-Zugangsdaten in Nuxt konfigurieren.

Gleiche serverbestimmte Datenquelle für SSR und Client verwenden; der Browser
kann dafür einen nicht sensitiven Mode aus dem BFF-DTO beziehen. Kein separates
Client-Flag mit abweichendem SSR-Standard. `useFetch`/`useAsyncData` auf relativen
BFF-Pfaden nutzen und Payload zur Hydration übernehmen; kein initiales
Mock-Rendering mit anschließendem heimlichen Austausch gegen echte Produkte.
Cachekeys nach Quelle, Region, Locale und Query trennen; kein globaler
reaktiver Zustand mit Customerdaten über Requests. Fehler im Mercur-Modus
anzeigen, nicht stillschweigend Mock-Produkte als echte Ergebnisse ausliefern.

`routeRules['/'].prerender = true` bleibt für den unveränderten Prototyp erhalten.
Echte Featured Products später ausdrücklich dynamisch planen; keine lokalen
Mercur-Abfragen beim Vercel-Build oder eingebrannten Live-Snapshots. Ein
Vercel-Server kann das Windows-`localhost:9000` nicht erreichen. Hosting/TLS
des Backends und ein getrennt freigegebenes Preview sind spätere Arbeitspakete.

### CORS, Preview-Schutz und Customer-Sessions

Aktuell gelesen: Store-CORS `http://localhost:3000`; Auth-CORS zusätzlich
7000/7001/9000. Kein CORS geändert. Server-zu-Server-BFF benötigt keine
Browser-CORS-Freigabe, während direkte Browser-Integration einen exakten
Origin-Abgleich einschließlich `localhost` versus `127.0.0.1` benötigen würde.

Bestehende Basic-Auth-Middleware unverändert lassen. Der Browser kann bereits
einen `Authorization: Basic ...`-Header für den Preview-Schutz senden; diesen
nie als Customer-Bearer zum Backend weiterleiten. Bevorzugt später eine
serverseitige Customer-Session mit opaker HttpOnly-Cookie-ID und begrenzter
Lebensdauer; Customer-Bearer bleibt im serverseitigen Session-Speicher. Kein
Token im Mock-Store, localStorage, Seitenpayload oder öffentlich lesbaren
Cookie. Cookie `Secure` unter HTTPS, `SameSite=Lax` und geeigneter Path;
lokale HTTP-Ausnahme ausdrücklich nur Entwicklung. Sessions nicht in einem
globalen flüchtigen Serverless-Objekt speichern. Wahl eines persistenten
Session-Speichers ist noch offen und benötigt ein eigenes Arbeitspaket.

Cookie-authentifizierte Mutationen benötigen Origin-/CSRF-Prüfung. Nur
freigegebene eigene Cookies kontrolliert weitergeben; kein blindes Proxying
aller Browsercookies/Authorization-Header oder fremder `Set-Cookie`-Attribute.
Login, Logout, Expiry und SSR-Refresh müssen separat geprüft werden. Der
Publishable Key identifiziert den Store-Kontext, nicht die Kundin.

### Typmapping und fehlende Inhalte

Vorschlag: eigenes `MarketplaceProduct`/`MarketplaceOffer`/`MarketplaceSeller`
in `shared/types/marketplace.ts` und reiner Adapter im Serverbereich.
`productId`, `variantId`, `offerId`, `sellerId` getrennt erhalten; Preis samt
Währung/Tax-Inclusive-Kontext, Verfügbarkeit und Übersetzungsfallback abbilden.
Kein API-DTO als Mock-`User` mit `password` tarnen. Listenansicht darf einen
kompatiblen Präsentationstyp erhalten, ohne den gemeinsamen `Product`-Typ
und dessen Mock-Schreibregeln umzudeuten.

Fehlende Bilder: bestehende Fallback-Gestaltung wiederverwenden, kein erfundenes
Produktfotoversprechen. Fehlende Kategorie: optional/„nicht zugeordnet“ statt
zufälliger Union-Kategorie; spätere Zuordnung redaktionell bestätigen.
Fehlender Ort: Länderfilter zeigt keine erfundene Heimat; unbekannten Ort
übersetzt kenntlich machen oder fehlenden Filterwert auslassen. Länderfilter
ist heute aus `place` abgeleitet, nicht aus einem belastbaren Country-Code.
Seller-Namen aus bestätigten Offers sind bereits im ersten Katalogmeilenstein
nötig; vollständige Sellerseiten/Community-Verknüpfung folgen getrennt.

Community-Mitglied, Customer und Seller-Member sind drei Rollen/Identitäten.
Keine automatische Zuordnung über Name oder E-Mail und kein Mock-Account-
Upgrade zu Vendor. Die künftig gewünschte Brücke zwischen Community-Profil,
Anfragen und Seller ist eine explizite Produkt-/Autorisierungsentscheidung.

## 6. Arbeitspakete und Abnahme

| Schritt | Umfang | Abnahme / Regression |
| --- | --- | --- |
| 11.2 Katalog | Lokaler Modus, schlanker GET-BFF, Adapter, bestehende Produktübersicht | Genau vier echte Produkte, 29/49/39/59 EUR, jeweils korrekter Seller; keine 100-fache Preisverschiebung; kein POST; Bild/Kategorie/Ort fehlen darf nicht crashen; SSR/Refresh DE/EN; Timeout/401/400/Leerliste getrennt; Mock-Default und Community unverändert |
| 11.3 Seller + Details | Öffentliche Selleransicht/Offerwahl, Detail-GET, vorhandene Galerie/Typografie erhalten | Richtige Seller-/Offer-/Variant-Zuordnung, 404, mehrere Offers/Varianten synthetisch, Übersetzungsfallback, kein fehlgeleiteter Mock-Inquiry-Schreibzugriff; bestehende Member-/Studioseiten unverändert |
| 11.4 Cart + Versand | Neue Commerce-Cart-Composables/BFF, opaker Cart-Bezug, Sellergruppen | Ein-/Zwei-Seller-Cart, Menge/Entfernen, echte Bestandsgrenze, 4.9 je Seller, 77.8 gemischt, Neuberechnung; Region/Channel konsistent; kein Checkout; keine globale Customerdaten-Caches |
| 11.5 Customer-Sitzung | Getrennte echte Customer-Auth, Registrierung/Logout/Expiry/CSRF | HttpOnly, keine Tokens im Payload/Storage, keine Basic-Header-Weitergabe, fremde Cart-/Order-Zugriffe abgelehnt; Community-Login bleibt bewusst getrennt bis zur Identitätsentscheidung |
| 11.6 Checkout + Orders | Explizit freizugebender lokaler System-Testcheckout, Order-Group-/Status-/Tracking-UI | Voraussetzung positive Customer-GET-Verträge; Complete-Union korrekt, keine blinden Retries, Sellerorders/Kommissionen serverseitig; Fremdzugriff/fehlender Versand/Bestand; keine neuen Finanzaktionen ohne eigenen Auftrag |

Die bestehende Store-Versandkorrektur und der Checkout-Inventory-Hook müssen
weiter geladen sein. Browserseitige Verfügbarkeit ersetzt diese Schutzlogik
nicht. Keine Abschwächung für ein funktionierendes UI. Stripe Connect, Capture,
Refunds/Payouts bleiben zurückgestellt. Die bereits gespeicherten alten Orders
und Zahlungen werden für Frontend-Entwicklung nicht erneut mutiert.

## 7. Konkreter Vorschlag für Schritt 11.2

1. Nach Freigabe aktuellen Remote-Release-Inhalt lesen und Branch-/Deployment-
   Basis klären. Erst dann separaten `feature/mercur-integration` anlegen;
   keine Arbeit auf `main`/Release veröffentlichen. Dieses Dokument übernehmen.
2. Ohne Versionsupdate private Runtime-Konfiguration und Beispielumgebung ohne
   echten Key ergänzen. Nur lokal `mercur` aktivieren; Mock bleibt Standard.
3. Vorgeschlagene neue Dateien: `server/utils/mercur-client.ts`,
   `server/utils/marketplace-mapper.ts`, `server/api/marketplace/products.get.ts`,
   `shared/types/marketplace.ts`, `app/composables/useMarketplaceCatalog.ts`
   und reine Adapter-/Vertragstests. Pfade sind Plan, heute nicht implementiert.
4. BFF liest Produkte und Offers in AT-Kontext, verbindet über Produkt-/Variant-
   und Offer-IDs, übernimmt Preise und Sellerkurzprofile. Zunächst begrenzte,
   validierte Pagination; bei später mehr Daten nicht zwei unpassende erste
   Seiten joinen. Fehlende/mehrdeutige Offers nicht einer beliebigen Sellerin
   zuweisen. Keine hardcodierten vier Produktdatensätze oder lokalen Admin-
   Credentials in Code übernehmen.
5. Ausschließlich `products/index.vue` auf den separaten Lesepfad vorbereiten;
   Karten/Design erhalten. Mock-Modus verwendet bisherigen Pfad. Mercur-Modus
   bekommt korrekte Sellerfilter, Fallbacks, Lade-/Fehlerzustände. Detailrouting
   bewusst begrenzen: bestehende Mock-Detailseite versteht echte IDs noch nicht.
   Bis 11.3 dort keine kaputten Detail-Links/Mock-Anfragen anbieten; keine
   vermeintlich funktionierende Kaufaktion darstellen.
6. Reine Fixtures für vier aktuelle Produkte plus Mehr-Offer-/fehlende Inhalte/
   fehlerhafte Preise; BFF-Tests mit gemocktem Upstream. Bestehende pnpm-Tests,
   Typecheck und Lint ausführen. Echte Katalogabnahme nur GET; keine Befüllung,
   Zahlung oder Bestellung. Desktop/Mobil und beide Sprachen visuell abnehmen.

Erster sichtbarer Erfolg: bestehende Nuxt-Produktübersicht zeigt lokal vier
Mercur-Produkte mit korrekten EUR-Preisen und Seller-Namen. Startseite, Community,
Account/Studio und Doris' Vercel-Demo behalten ihre bisherigen Daten und Abläufe.

## 8. Restrisiken und Quellen

- Neuere Remote-Frontend-Commits noch nicht inhaltlich geprüft; Analyse bezieht
  sich auf den ausdrücklich genannten lokalen HEAD, nicht unbesehen auf GitHub.
- Deployment-Branch/aktiver Doris-Alias ungeklärt; kein automatischer Deploy.
- Customer-Login/Order-Tracking-Verträge noch nicht positiv live geprüft.
- Kein produktives Steuer-/Payment-/Refund-/Session-Betriebskonzept abgenommen.
- Fehlende Produktbilder, Kategorien, Übersetzungen und Seller-Orte brauchen
  Fallbacks oder spätere Pflege, keine erfundenen Backenddaten.
- Heute keine Browserabnahme, keine Regressionstest-Ausführung erforderlich:
  ausschließlich Dokumentation geändert; die 96 Backendtests sind der zuletzt
  gesicherte Meilenstein, keine neu ausgeführten Frontendtests.

Primärquellen zusätzlich zu den oben benannten lokalen, versionsgebundenen
Quellen (am 27.11.2026 gelesen; aktuelle Online-Dokumentation ist nicht per se
ein Beleg für jedes Feature der installierten Version):

- [Nuxt Runtime Config](https://nuxt.com/docs/4.x/guide/going-further/runtime-config): private/public Trennung und Runtime-Overrides.
- [Nuxt useFetch](https://nuxt.com/docs/4.x/api/composables/use-fetch): SSR-Daten und Hydration über den Nuxt-Payload.
- [Vercel Git Deployments](https://vercel.com/docs/git): branchabhängige Deployments und Production-Branch.
- [Vercel Deploymentverwaltung](https://vercel.com/docs/deployments/managing-deployments): aktive Deployments/Promotions prüfen.

**Nächster Schritt:** 11.2 als separaten lokalen, lesenden Katalogmeilenstein
freigeben, einschließlich Prüfung des neueren Release-Stands. Keine automatische
Freigabe von Cart-/Auth-/Checkout-Mutationen aus dieser Analyse ableiten.
