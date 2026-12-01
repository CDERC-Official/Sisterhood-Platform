# Schritt 11.3.2 – Produktbilder, Kategorien und Filter

Stand: 30.11.2026 (Europe/Berlin). Lokale Frontend-Weiterentwicklung.
Keine Backend-Code-, Produkt-, Datenbank- oder Infrastrukturänderungen. Keine
Uploads, Downloads, neuen Abhängigkeiten, Commits, Pushes oder Deployments.

## Ausgangszustand und Git

Frontend: `feature/mercur-integration`, HEAD `1ce4ca1`, Upstream `origin/main`.
Bereits vor diesem Schritt geändert: `app/pages/products/index.vue`, beide
Locale-Dateien, `nuxt.config.ts`, `vitest.config.ts`. Bereits unversioniert:
`.env.example`, `AGENTS.md`, `useMarketplaceCatalog.ts`,
`marketplace-catalog.ts`, beide Berichte zu 11.1/11.2, BFF-Route, Mercur-Client,
Marketplace-Mapper/-Tests und `shared/types/marketplace.ts`.
Diese lokalen Arbeiten werden erweitert und bleiben erhalten.
Backend: `main`, HEAD `b7871d8`, sauber; bleibt unverändert.
Keine Aktualisierung von Remote-Referenzen, kein Branchwechsel.

Geltend: Frontend-`AGENTS.md`, Backend-`backend/AGENTS.md` und ergänzende
Backend-Guides. Die Frontend-Design-Anleitung wurde angewandt: bestehende
Manrope-Typografie, Forest/Porcelain/Sage-Farben, 4:3-Bildfläche, Karten,
Abstände und responsive Raster erhalten; keine neue visuelle Richtung.

## Fehlerursachen und aktueller Live-Bestand

Die bereits laufende Store API und der Live-BFF liefern vier Produkte.
Alle vier haben `thumbnail=null`, keine Bilder und keine Kategorien. Die
vorherige lesende Datenbankprüfung bestätigte null Produktbilder, null
Kategorien und null Kategorie-Produkt-Verknüpfungen. Schritt 7 dokumentiert
ausdrücklich, dass keine Bilder hochgeladen wurden. Das sind fehlende
Testdaten, keine durch das Nuxt-Mapping verschwundenen Produktbilder.

Unabhängige Frontend-Probleme waren: nur `categories[0]` wurde dargestellt und
gefiltert; nach dem Ladefehler des ersten Bildes wurde kein weiteres versucht.
Beide Punkte werden in diesem Schritt korrigiert.

| Produkt | Seller | EUR | verfügbarer Bestand |
| --- | --- | ---: | ---: |
| Handgemachter Keramikbecher Sand | Amara | 29 | 11 |
| Makramee-Wandbehang Natur | Amara | 49 | 6 |
| Leinenschal Salbei | Lena | 39 | 14 |
| Canvas-Umhaengetasche Schwarz | Lena | 59 | 8 |

Diese Werte sind eine vorhandene Momentaufnahme, keine Reservierung.
Keine Produktbezeichnung wird in diesem Schritt redaktionell geändert.

## Mock-Prototyp und Wiederverwendung

`app/data/seed.ts` enthält 28 Produkte von sieben fiktiven Maker-Profilen.
Mock-Lena ist eine Unterstützerin ohne eigene Seed-Produkte. Mock-Amara und
Mercur-Amara sind kein nachgewiesener gemeinsamer Account. Weder gleiche
Vornamen noch ähnliche Produkttypen belegen eine Identitäts- oder Bildzuordnung.
Keines der vier Mercur-Produkte besitzt ein eindeutig identisches Mock-Produkt.

Wiederverwendet werden `UContainer`, `UCard`, `UBadge`, `UInput`, `USelect`,
`UButton`, `UEmpty`, die bestehende Kartenstruktur, `useLocaleText`, Nuxt-i18n
und der neutrale `HomeImagePlaceholder` (`tone="porcelain"`).
Die kleine neue `CatalogProductImage`-Komponente koordiniert lediglich die
Fallback-Reihenfolge. `home/ProductImage.vue`, Homepage, Mock-Detailgalerie,
`studio/ProductForm.vue`, Mock-Daten und Demo-Schreibfunktionen bleiben unverändert.

Mock-Details (`app/pages/products/[id].vue`) lesen weiterhin Mock-IDs und bieten
deren Galerie/Anfrageablauf. Live-Karten sind weiterhin keine Detail-Links.
Die Suche bleibt bei Produkttitel und Anbieterinnenname; sie durchsucht keine
Beschreibungen, Länder oder Kategorien. Filter sind miteinander UND-verknüpft.

## Vorhandene Bilder und Rechte

Die Produktdaten enthalten 29 Bildreferenzen: 28 Unsplash-Referenzen und eine
Pexels-Referenz. Die URLs verlangen typischerweise 1200 Pixel Breite. Das ist
eine URL-Transformation, kein Nachweis der tatsächlichen Auflösung.
Unsplash verwendet `auto=format`; das konkrete ausgelieferte Dateiformat ist
ohne Abruf unbekannt. Die Pexels-URL benennt JPEG, ebenfalls ohne heutige
Prüfung der Bilddatei. Es wurden keine dieser Dateien heruntergeladen.

Unter `public/images/` liegt nur `home/workshop-hero.png`: die in
`docs/homepage.md` dokumentierte KI-Illustration des Workshops. Sie ist kein
Produktfoto und wird keinem Mercur-Produkt zugeordnet. Lokale Produktoriginale
sind im Repository nicht vorhanden. Ein Beleg individueller Nutzungsrechte,
Urheber-/Lizenznachweise oder einer fachlichen Fotoabnahme ist für die externen
Produktreferenzen nicht hinterlegt. Der Hostname ersetzt keinen Rechtebeleg.

**Konkret benötigte Uploaddateien:** Für jedes der vier Mercur-Produkte fehlt
ein bestätigtes, lokal vorhandenes und freigegebenes Original. Daher kann noch
kein belastbarer lokaler Uploadpfad benannt werden. Erst Bildidentität und
Rechte bestätigen, dann vorhandene Originaldateien bereitstellen. Kein
automatischer Download und kein Übernehmen eines Bildes allein nach Titelähnlichkeit.
Das vollständige Quelleninventar folgt am Ende dieses Berichts.

## Produkt-, Bild- und Kategoriezuordnung

Alle Zeilen sind **Vorbereitung, keine freigegebene Zuordnung**. Die genannten
Mock-Produkte sind höchstens Vergleichskandidaten. Deren Mock-Land gehört zum
fiktiven Maker-Profil und wird ausdrücklich nicht auf Mercur übertragen.

| Mercur-ID | Mercur-Name | Mock-ID / Name | vorhandene Bildquelle | bestehende Mock-Kategorie | Mock-Land | Übereinstimmung | offene Frage |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `prod_01M8575V4MZJ5CM81FFQQVT1FA` | Handgemachter Keramikbecher Sand | kein identisches Produkt; Vergleich: `prd_wanjiru_tea_cups` / Vier Teeschalen | Unsplash `photo-1610701596007-11502861dcfa` (Inventar unten) | Ceramics | Kenya, nur beim Vergleichsprofil | lediglich ähnliche Produktfamilie; anderer Artikel/Maker/Menge | Passendes Originalfoto und Rechte fehlen; keine Bildfreigabe |
| `prod_01M8575VZS59M1GJ40ZS6C9RXY` | Makramee-Wandbehang Natur | kein entsprechendes Mock-Produkt | keine bestätigte Quelle | keine bestehende Produktzuordnung; Fiber & Basketry nur Taxonomievorschlag | nicht belegt | keine bestätigte Übereinstimmung | Kategorie fachlich bestätigen; passendes Original fehlt |
| `prod_01M8575WV4HXJWFGVN6XEA8HG4` | Leinenschal Salbei | kein identisches Produkt; Vergleich: `prd_amara_indigo_cloth` / Indigotuch für den Tag | Unsplash `photo-1558171813-4c088753af8f`, `photo-1528459801416-a9e53bbf4e17` | Textiles | Kenya, nur beim Vergleichsprofil | lediglich Textilie; anderes Material/Farbe/Produkt | Kein bestätigtes Schalfoto; keine automatische Zuordnung |
| `prod_01M8575XEHSAPDEP5DJ4A0NM88` | Canvas-Umhaengetasche Schwarz | kein entsprechendes Mock-Produkt | keine bestätigte Quelle | keine bestehende Produktzuordnung; Textiles nur Taxonomievorschlag | nicht belegt | keine bestätigte Übereinstimmung | Passendes Taschenfoto fehlt; Kategorie bestätigen |

## Sisterhood-Taxonomie

Mock-Kategorien sind flache stabile Stringschlüssel in `shared/types/index.ts`,
keine separaten Kategorie-IDs oder Hierarchien. Übersetzungen stehen bereits
in `i18n/locales/{en,de}.json`. Jedes Mock-Produkt besitzt genau einen Schlüssel.

| Mock-Schlüssel / EN | DE | vorgeschlagener Mercur-Handle |
| --- | --- | --- |
| Ceramics | Keramik | ceramics |
| Textiles | Textilien | textiles |
| Jewelry | Schmuck | jewelry |
| Wood | Holz | wood |
| Print & Paper | Druck & Papier | print-paper |
| Food & Preserve | Essen & Konserven | food-preserve |
| Fiber & Basketry | Faser & Korbflechterei | fiber-basketry |
| Care & Beauty | Pflege & Schönheit | care-beauty |

Die Handles sind Vorschläge für spätere Standard-Datenpflege, keine heute
erstellten Kategorien. Keine neue Taxonomie und keine Hierarchie erforderlich.
Mercur generiert eigene stabile IDs; der Live-Filter benutzt ausschließlich
diese IDs, nicht übersetzte Namen und nicht die Mock-Schlüssel.

## Mercur-/Medusa-Standardfunktionen und Rollen

Installierte Grundlage: Mercur 2.4.1, Medusa 2.22.3; gebündelte Dokumentation
`learn/products`, `learn/sellers` und installierte Store-/Vendor-Routen.
Masterprodukte enthalten Thumbnail, Bilder und mehrere Kategorien. Offers
binden Seller/Varianten an ihre berechneten Preise und Bestände.

- Admin verwaltet die globale Taxonomie über vorhandene Standardfunktionen.
- Vendor sieht verfügbare Kategorien und kann Produkte bestehenden Kategorien
  zuordnen, abhängig von `product_categories`-/Produktberechtigungen.
- Das untersuchte Vendor-Produktorganisationsformular wählt eine Hauptkategorie.
  Das Backendmodell unterstützt dennoch mehrere Kategorien.
- Die untersuchten Vendor-Kategorierouten bieten Lesen und Produktverknüpfung,
  keine belastbare vollständige Taxonomie-CRUD-Verwaltung. Mitgelieferter
  Organize-Code referenziert einen POST auf eine hier nur lesende Route;
  darauf wird keine eigene Lösung aufgebaut.
- Produktmedien: Vendor-Medienformular mit Upload, Sortierung und Thumbnail.
  `/vendor/uploads` verlangt passende Produkt-/Store-Rechte.
- Produktänderungen durch Seller laufen über den Change-Request-Workflow;
  ein Upload allein veröffentlicht die Produktänderung nicht.
- Die Store-Kategorieliste beschränkt sich auf aktive, nicht interne Kategorien.

## Umgesetzter Frontend-Datenfluss

Browser/SSR → `GET /api/marketplace/products` → zwei feste Store-GETs für
Produkte und Offers → validierender Mapper → Marketplace-DTO →
`catalogCards` → bestehende Produktübersicht.

`shared/utils/product-images.ts` verwirft ungültige/relative URLs, andere
Protokolle als HTTP(S), eingebettete Zugangsdaten und Steuerzeichen. Es lädt
keine Datei. Der Mapper ordnet Thumbnail vor Galerie und entfernt Duplikate.
Die neue Katalogbildkomponente verwendet den ersten noch nicht fehlgeschlagenen
Kandidaten: Thumbnail → gültige Produktbilder in Reihenfolge → neutraler
Sisterhood-Platzhalter. Jeder Kandidat wird je unveränderter Liste höchstens
einmal versucht; geänderte Listen setzen den Fehlerzustand zurück.
Ein Mount-Check erkennt bereits vor Hydration fehlgeschlagene Bilder.
Alternativtext und Platzhalterbeschriftung verwenden den lokalisierten Titel.

`CatalogCard` übernimmt jetzt sämtliche Kategorien. Die Seite zeigt alle
zugeordneten Kategorien; der Filter dedupliziert nach ID und berücksichtigt
auch eine zweite Kategorie. Fehlende Kategorien bleiben „Nicht zugeordnet“.
Live-Namen bleiben Backend-Originale; keine Mock-Übersetzungszuordnung.
Ein lokalisierter „Filter zurücksetzen“-Button löscht Suche, Kategorie,
Anbieterinnen- und Länderfilter zusammen. Kategoriebuttons erhalten
`aria-pressed`. Mock-Kategorien und Länderfilter funktionieren weiter.

Preis, Bestand, Seller-/Offer-/Variantenidentität, BFF-Vertrag und
Quellenauswahl bleiben erhalten. Kein Live-Fallback auf Mock-Daten.
Die Begrenzung auf **100 Produkte und 100 Offers bleibt bewusst bestehen**.
Keine Pagination und keine zusätzlichen Store-Felder oder Backend-Routen.

## Anleitung zur Testdatenpflege – erst nach gesonderter Freigabe

1. Vorhandenen Admin unter `http://localhost:9000/dashboard` oder Seller unter
   `http://localhost:9000/seller` öffnen. Zugangsdaten ausschließlich aus der
   vorhandenen privaten Ablage nutzen; keine Werte in Chat/Protokolle kopieren.
   Keine Dienste doppelt starten. Die Pfadnamen in Backend-AGENTS sind vertauscht;
   die hier genannten entsprechen der tatsächlichen Konfiguration.
2. Die vier vorhandenen Produkte anhand obiger IDs und Titel identifizieren.
   Keine Duplikate anlegen; Preis, Bestand, Angebote und Seller nicht ändern.
3. Pro Produkt zuerst das passende Original und den Rechtebeleg bestätigen.
   Die Zuordnungstabelle enthält noch keine freigegebenen Uploadbilder.
   Wenn kein Original vorliegt, diesen Produkt-Bildschritt auslassen und offen
   dokumentieren. Ähnliche Mock-Bilder nicht ersatzweise verwenden.
4. In der Produkt-Medienverwaltung die bereits vorhandene lokale Originaldatei
   auswählen und hochladen. Keine Bildquelle aus dem Netz herunterladen und
   keine neue Bilddatei generieren. Das erfolgt erst unter entsprechender Freigabe.
5. Das freigegebene Hauptbild als Thumbnail markieren; bei mehreren Bildern
   weitere bestätigte Originale hinzufügen und die Reihenfolge prüfen.
6. Im Admin die obige Sisterhood-Taxonomie anlegen beziehungsweise bereits
   vorhandene passende Kategorien auswählen. Namen/Handles bewusst festlegen,
   Kategorien aktiv und öffentlich setzen; keine unnötige neue Taxonomie.
7. Die fachlich bestätigten Kategorien am richtigen bestehenden Produkt
   auswählen. Keramik/Textilien/Faser-Korb sind zunächst Vorschläge, keine
   heimlich bereits angewandten Live-Zuordnungen.
8. Falls das konkrete Formular nur eine Hauptkategorie erlaubt, zunächst diese
   verwenden. Mehrfachzuordnung bei Bedarf über die vorhandene Standard-Admin-API
   durch die Technik nach Freigabe pflegen; kein SQL und kein eigener Editor.
9. Seller-Änderungen speichern/einreichen und im Admin regulär freigeben.
   Erst veröffentlichte Produktinformationen sind Abnahmegrundlage.
10. Technik prüft lesend `/store/products?limit=100&region_id=<lokale Region>`:
    Thumbnail, Bilder und Kategorien des richtigen Produkts. Der vorhandene
    Publishable Key bleibt in privater Konfiguration und wird nicht in URLs
    oder Screenshots kopiert. Bild-URLs separat im Browser ohne Backend-Token
    auf öffentliche Erreichbarkeit prüfen. Eventuelle Backend-Caches abwarten,
    nicht Dienste stoppen oder Daten erneut anlegen.
11. `http://localhost:3101/api/marketplace/products` prüfen: `source=mercur`,
    richtige IDs, `imageUrls` und sämtliche Kategorien; keine privaten Daten.
12. Beide Live-Sprachseiten öffnen, Bild/Kategorien/Suche/Sellerfilter und
    Kombinationen vergleichen. Die neuen Frontend-Artefakte müssen dafür erst
    nach genehmigtem Neustart/Start eingesetzt werden; die derzeit laufenden
    Produktionsprozesse zeigen weiterhin den bisherigen Build.

## Länderintegration: fachlich vorbereitet, nicht implementiert

Aktualisierte Pilotländer: **Gambia (GM), Kenia (KE), Südafrika (ZA), Togo (TG)**.
Kenia ersetzt Namibia. Keine feste technische Begrenzung auf diese vier Länder.

| Code | DE | EN laut Pilotvorgabe | FR, spätere Erweiterung |
| --- | --- | --- | --- |
| GM | Gambia | The Gambia | Gambie |
| KE | Kenia | Kenya | Kenya |
| ZA | Südafrika | South Africa | Afrique du Sud |
| TG | Togo | Togo | Togo |

Mock hat nur `MakerProfile.place` als Freitext: Kenya, Germany, Austria,
Switzerland werden aus dem letzten Kommaabschnitt abgeleitet. Keine gespeicherten
ISO-Codes, Übersetzungstabelle oder Flaggenstruktur; die Länder sind nicht am
Produkt gespeichert. Diese Daten und der vorhandene Mock-Filter bleiben unverändert.

Empfehlung zur Freigabe: den bisherigen Profilstandortfilter nicht stillschweigend
in einen Versandfilter umdeuten. Bei einem künftigen Versandfilter klar
„Versand aus“ verwenden und den tatsächlichen Offer-/Lagerort heranziehen.
Dieser bedeutet weder Herkunft der Anbieterin noch lieferbare Zielländer.

- `businessCountryCode`: Standard-Seller-Adresse als Datenquelle; nur bewusst
  freigegebenen Ländercode veröffentlichen, keine Privatadresse.
- `shippingCountryCode`: Lagerort/Offer/Fulfillment-Kontext, möglicherweise mehrere
  Versandorte je Angebot; Singular erst nach fachlicher Festlegung verbindlich.
- `originCountryCode`: in dieser Planung **Herstellungsland des Produkts**,
  vorzugsweise `product.origin_country` beziehungsweise Variantenfeld. Nicht mit
  der persönlichen Herkunft einer Anbieterin verwechseln. Dafür gegebenenfalls
  später ein separat benanntes freiwilliges öffentliches Profilfeld entscheiden.

Seller-Adresse mit `country_code` und Stock-Location-Adresse sind Standardmodelle.
Bei beiden Test-Sellern fehlen Adressen, bei beiden Lagerorten Länder; auch
Produktursprung ist leer. Store-Seller geben diese privaten Adressen nicht frei.
Das heutige Nuxt-Seller-DTO enthält nur ID/Name, Live-`place` bleibt leer.
Keine neue Länderfunktion, DTO-Erweiterung oder Migration in diesem Schritt.
Später ISO-3166-1-Alpha-2 normalisieren, validieren und fehlend als null behandeln;
DE/EN-Namen etwa über `Intl.DisplayNames`, mit expliziter Pilot-Schreibweise
„The Gambia“, falls erforderlich. Keine Länderzuordnung aus Name, Währung,
Region oder Mock-Profil. Noch keine Implementierung dieser Vorschläge.

## Mehrsprachigkeit vorbereiten

DE/EN-Routing und Locale-Dateien bleiben erhalten. Neu ist nur der übersetzte
Filter-Reset. Produkt-/Kategorienamen bleiben verlässliche Backend-Originale;
der aktuelle Mapper verwendet diese als Fallback für beide Sprachen.
Medusa-Modelle markieren Titel/Beschreibung und Kategorienamen als übersetzbar.
Ein betriebsfähiger Übersetzungsprozess ist noch nicht bestätigt.
Separates Arbeitspaket: Standardübersetzungen, redaktionelle Texte, expliziter
BFF-Locale-Kontext, localeabhängige `useFetch`-Keys und Hydration bei Sprachwechsel
prüfen. Keine eigene Übersetzungsdatenbank, keine externe API und keine
Translation-Migration. Französisch bleibt spätere Planung, keine neue App-Locale.

## Sicherheit und Produktionsmedien

Mercur-Client, feste lokale Origin-Allowlist, zwei GET-Routen, private Konfiguration,
Timeout, deaktivierte Redirects/Retries und bereinigte Fehler bleiben erhalten.
Kein serverseitiger Bilddownload/-proxy, keine Weitergabe von Browsercookies oder
Authorization, keine Admin-/Vendor-Zugangsdaten im Frontend. Bilder sind direkt
öffentlich vom konfigurierten Medienhost ladbar; kein Commerce-Browser-API-Zugriff.
Die URL-Prüfung ist keine Host-Allowlist oder Bildinhaltsprüfung. Ein späteres
Produktionskonzept muss vertrauenswürdige Medienhosts und HTTPS festlegen.

Lokal reicht der bereits konfigurierte Medusa-`file-local`-Provider. Er speichert
standardmäßig im `static`-Ordner des API-Arbeitsverzeichnisses und erzeugt URLs
unter der konfigurierten `FILE_BACKEND_URL`. Keine Speicherlösung geändert.
Für Produktion: dauerhafter Standardspeicher, HTTPS-/CDN-Auslieferung, stabile
öffentliche URLs statt localhost, authentifizierte Uploadrechte, Typ-/Inhalts-
und Größenprüfung, Bildoptimierung, Datensicherung und Wiederherstellung vorsehen.
Der lokale Provider ist kein privater Dokumentenspeicher. Uploaddateien können
schon vor Produktfreigabe öffentlich sein. Die untersuchte Vendor-Uploadroute
prüft MIME/Dateiendung; eine explizite Größenbegrenzung ist dort nicht gesetzt.
Providerinstallation und Cloud-Einrichtung sind separat freizugeben.

## Verifikation und offene visuelle Abnahme

Tests/Typecheck/Build werden in `.cache/step11-3-2-qa` mit denselben Quellen,
Manifesten und bereits installierten Abhängigkeiten durchgeführt. Die vorhandenen
Frontend-Prozesse auf 3100/3101 verwenden `.output/server/index.mjs`; ihre
Ausgabedateien werden deshalb nicht durch einen neuen Build überschrieben.
Keine Umgebungsdatei wird in die Prüfumgebung kopiert; Mock ist dort Standard.
pnpm-abhängige automatische Installation wird für die Prüfläufe deaktiviert.
Der erste Versuch davor scheiterte an der Store-Locksperre; keine Installation
erfolgreich ausgeführt. Ein zu früh gestarteter Testlauf hatte noch keine Nuxt-
Typkonfiguration; nach Typgenerierung wurde die vollständige Suite wiederholt.

Aktuelle Ergebnisse auf dem finalen Anwendungscode:

| Paket-Skript | Ergebnis |
| --- | --- |
| `pnpm run test` → `vitest run` | 93 Tests in 8 Dateien bestanden; vorher 73, jetzt 20 zusätzliche Fälle |
| `pnpm run lint` → `eslint .` | bestanden nach Korrektur zweier Stil-/Regex-Befunde |
| `pnpm run typecheck` → `nuxt typecheck` | bestanden, auch nach finaler Komponentenänderung wiederholt |
| `pnpm run build` → `nuxt build` | Produktionsbuild bestanden |

Der abschließende Build meldet Plugin-Timing-/Annotation-Hinweise und die
Auflösung der vorhandenen Manrope-URL erst zur Laufzeit. Die Schriftdatei ist
im öffentlichen Build enthalten und wurde danach mit dem in-process
Produktionshandler erfolgreich (200, nicht leer) abgerufen. Dafür musste der
isolierte Prüfadapter dieselbe Entry-URL setzen wie der echte Nitro-Einstieg;
seine anfänglich abweichende Assetbasis war kein Anwendungsfehler.

Aufruf jeweils mit sitzungsbezogen deaktivierter automatischer
Abhängigkeitsinstallation (`npm_config_verify_deps_before_run=false` und
`--config.verify-deps-before-run=false`); keine Paketmanagerdatei geändert.
Gezielte Tests decken Thumbnail/Galerie-Priorität, unsichere/leere URLs,
endliche Ladefehlerfolge/Platzhalter, alle Kategorien/IDs, kombinierte Filter,
Mock-Länderfilter, Quellentrennung sowie unveränderte Preise/Bestände/Seller ab.

Zusätzlich wurde der neue Produktionsbuild über Nitros `localFetch` **im selben
Prüfprozess ohne HTTP-Listener oder Dienststart** gerendert. Acht SSR-Prüfungen
bestanden: EN/DE jeweils mit Mock, echtem lesendem Mercur-Katalog, synthetischem
Zwei-Kategorien-/Galerie-Fixture und synthetischem Upstream-Ausfall. Die Fixtures
wurden ausschließlich im Prüfprozess in den Transport eingespeist, nicht in
Mercur oder den Mock-Store geschrieben. Geprüft: BFF 200 beziehungsweise 502,
`no-store`, echte Live-Titel/neutraler Platzhalter, beide synthetischen
Kategorien, Galerie nach ungültigem Thumbnail, Fehleralert ohne Mock-Karten,
keine Live-Detaillinks und kein verwendeter Key im SSR-HTML. Ein erster
zusätzlicher SSR-Check suchte fälschlich nach einer Icon-CSS-Klasse statt der
tatsächlichen SVG-/Textausgabe; nach Korrektur der Prüfbedingung bestanden alle
acht Prüfungen. Das ist keine visuelle Browser- oder Hydration-Abnahme.
80 öffentliche Build-Textdateien wurden zusätzlich im Speicher auf den
vorhandenen lokalen Publishable Key geprüft: null Treffer. Quell-/Prüfkopie
wurden per SHA-256 verglichen; die angefassten Dateien haben LF und finalen
Zeilenumbruch. Git meldet wegen seiner vorhandenen Windows-Konfiguration
Hinweise zu einer möglichen späteren CRLF-Konvertierung; sie wurde nicht geändert.

Die `.output/server/index.mjs` der bestehenden Server hat weiterhin den
unveränderten UTC-Dateizeitpunkt vom 27.11.2026. Browserprüfung des geänderten
Builds wurde nicht durch Start/Neustart eines Servers erzwungen. Die vorhandenen
Server bleiben beim bisherigen Build. Vollständige Live-Abnahme von Bildern und
Kategorien ist wegen noch nicht freigegebener Datenpflege ausdrücklich ausstehend.

Nach Freigabe des Testserverstarts und der Datenpflege prüfen:

- `http://localhost:3100/products`, `/de/products` (Mock).
- `http://localhost:3101/products`, `/de/products` (Live).
- Desktop 1440 px, mobil 390 und 320 px; unverändertes Raster/Typografie,
  4:3-Bilder, keine horizontalen Überläufe.
- Echtes Thumbnail, Gallery-Fallback nach 404, vollständiger Bildfehler,
  leere/ungültige Bildliste, geänderte URL-Liste und vor Hydration gecachte Fehler.
- Alle Kategorien, insbesondere zweite Kategorie, Suche/Seller/Kategorie zusammen,
  keine Treffer, Reset aller Filter und sichtbarer ausgewählter Zustand.
- Tastatur, Fokus, verständliche Alt-/Fallbacktexte, DE/EN-UI und Originaltextfallback.
- Refresh/Sprachwechsel, keine Hydrationwarnung oder Konsolenfehler; Loading/Error/Retry
  mit freigegebener Browser-Netzwerksteuerung ohne Stoppen des Backends.
- Mock-Land/Kategorie/Details, vorhandene gespeicherte Demo-Daten lesend prüfen;
  keine Live-Inquiry-/Detailverknüpfungen und keine Backend-Schreibaktionen.

## Geänderte Dateien dieses Schritts

- `app/components/catalog/ProductImage.vue` (neu).
- `shared/utils/product-images.ts` (neu).
- `app/utils/product-images.test.ts` (neu).
- `app/utils/marketplace-catalog.ts`, `app/pages/products/index.vue` (erweitert).
- `server/utils/marketplace-mapper.ts`, `server/utils/marketplace.test.ts` (erweitert).
- `i18n/locales/en.json`, `i18n/locales/de.json` (Filter-Reset).
- Dieser Bericht (neu). Keine Änderung an Abhängigkeiten, Mock-Seed/Bildern,
  Mercur-Transport, Konfiguration, Infrastruktur oder Backend-Repository.

## Quelleninventar des vorhandenen Mock-Katalogs

Die folgende Liste wird direkt aus dem unveränderten Seed übernommen; sie ist
ein Herkunfts-/Prüfinventar und keine Freigabe für die Mercur-Produkte.

| Mock-ID | Name DE | Kategorie | Mock-Profilort | bestehende Bildreferenzen |
| --- | --- | --- | --- | --- |
| `prd_amara_indigo_cloth` | Indigotuch für den Tag | Textiles | Nairobi, Kenya | [Quelle](https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=1200&q=80), [Quelle](https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=1200&q=80) |
| `prd_amara_marigold_napkins` | Ringelblumen-Servietten, vier Stück | Textiles | Nairobi, Kenya | [Quelle](https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80) |
| `prd_amara_brass_collar` | Collier aus Messing und Glas | Jewelry | Nairobi, Kenya | [Quelle](https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80) |
| `prd_amara_sisal_basket` | Sisal-Marktkorb | Fiber & Basketry | Nairobi, Kenya | [Quelle](https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?auto=format&fit=crop&w=1200&q=80) |
| `prd_wanjiru_serving_bowl` | Servierschale vom Seeufer | Ceramics | Kisumu, Kenya | [Quelle](https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=1200&q=80) |
| `prd_wanjiru_tea_cups` | Vier Teeschalen | Ceramics | Kisumu, Kenya | [Quelle](https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80) |
| `prd_wanjiru_water_jar` | Unglasierter Wassertopf | Ceramics | Kisumu, Kenya | [Quelle](https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80) |
| `prd_wanjiru_soap_dish` | Seifenschale aus Ton | Care & Beauty | Kisumu, Kenya | [Quelle](https://images.unsplash.com/photo-1565191999001-551c187427bb?auto=format&fit=crop&w=1200&q=80) |
| `prd_achieng_cowrie_cuffs` | Kauri-Ohrmanschetten | Jewelry | Lamu, Kenya | [Quelle](https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=80) |
| `prd_achieng_mangrove_ring` | Silberring, Mangrove | Jewelry | Lamu, Kenya | [Quelle](https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80) |
| `prd_achieng_jasmine_oil` | Kokosöl mit Jasmin | Care & Beauty | Lamu, Kenya | [Quelle](https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=80) |
| `prd_achieng_waist_beads` | Taillenperlen aus Glas und Kauri | Jewelry | Lamu, Kenya | [Quelle](https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=80) |
| `prd_njeri_olive_spoons` | Olivenholzlöffel, ein Paar | Wood | Nakuru, Kenya | [Quelle](https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80) |
| `prd_njeri_cypress_board` | Schneidebrett aus Zypresse | Wood | Nakuru, Kenya | [Quelle](https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=80) |
| `prd_njeri_low_stool` | Niedriger Hocker | Wood | Nakuru, Kenya | [Quelle](https://images.unsplash.com/photo-1611486212557-88be5ff6f941?auto=format&fit=crop&w=1200&q=80) |
| `prd_njeri_sisal_tray` | Tablett aus Sisal und Holz | Fiber & Basketry | Nakuru, Kenya | [Quelle](https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=80) |
| `prd_greta_canal_linocut` | Linolschnitt, Kanal | Print & Paper | Leipzig, Germany | [Quelle](https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80) |
| `prd_greta_plant_cards` | Pflanzenpostkarten, drei Stück | Print & Paper | Leipzig, Germany | [Quelle](https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=1200&q=80) |
| `prd_greta_thistle_towel` | Geschirrtuch, Distel | Textiles | Leipzig, Germany | [Quelle](https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=1200&q=80) |
| `prd_greta_night_market` | Nachtmarkt, Probedruck | Print & Paper | Leipzig, Germany | [Quelle](https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80) |
| `prd_maren_breakfast_bowl` | Frühstücksschale, gesprenkelt | Ceramics | Graz, Austria | [Quelle](https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80) |
| `prd_maren_apricot` | Marillenmarmelade, 2026 | Food & Preserve | Graz, Austria | [Quelle](https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1200&q=80) |
| `prd_maren_pouring_jug` | Ausgusskrug | Ceramics | Graz, Austria | [Quelle](https://images.pexels.com/photos/5705491/pexels-photo-5705491.jpeg?auto=compress&cs=tinysrgb&w=1200) |
| `prd_maren_elderflower` | Holunderblütensirup | Food & Preserve | Graz, Austria | [Quelle](https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1200&q=80) |
| `prd_elise_ash_comb` | Taschenkamm aus Esche | Wood | Bern, Switzerland | [Quelle](https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1200&q=80) |
| `prd_elise_hand_balm` | Handbalsam aus Bienenwachs | Care & Beauty | Bern, Switzerland | [Quelle](https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1200&q=80) |
| `prd_elise_oak_box` | Salzdose aus Eiche | Wood | Bern, Switzerland | [Quelle](https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80) |
| `prd_elise_linden_buttons` | Lindenknöpfe, sechs Stück | Wood | Bern, Switzerland | [Quelle](https://images.unsplash.com/photo-1611486212557-88be5ff6f941?auto=format&fit=crop&w=1200&q=80) |

Lokale Workshop-Illustration: `public/images/home/workshop-hero.png`, PNG 1672 ? 941 Pixel. Keine lokale Produktbilddatei.
