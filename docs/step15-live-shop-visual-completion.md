# Schritt 15 – Visuelle Vorbereitung des Live-Shops

Stand: 30.11.2026. Bestehendes Sisterhood-Design erhalten. Keine Änderung an Mercur-Produktstammdaten, Preisen, Beständen, Sellern, Provision, Payment- oder Versandkonfiguration.

## Ergebnis und Bildbedarf

Das vorhandene Mock-Bildinventar wurde geprüft. Es enthält externe Stockbildreferenzen und die lokale Workshop-Illustration, jedoch keine lokalen Produktfotos. Vier relevante Kandidaten wurden heruntergeladen und visuell angesehen: sandfarbene Keramikgefäße, blaue Teller/Schalen, ein helles Hemd und ein abstraktes Motiv. Die beiden letztgenannten Bilder sind trotz ihrer Verwendung bei Mock-Textilien keine geeigneten Fotos eines salbeigrünen Schals. Die Workshop-Illustration eignet sich ebenfalls nicht als Produktfoto.

| Live-Testprodukt | Bildentscheidung | Noch benötigt |
| --- | --- | --- |
| Handgemachter Keramikbecher Sand | Vorhandenes Stockfoto sandfarbener Keramikgefäße als gekennzeichnete PoC-Illustration | Für einen authentischen Produktauftritt später ein Foto des tatsächlichen Bechers |
| Makramee-Wandbehang Natur | Neutraler Fallback mit „Produktfoto folgt“ / „Product photo pending“ | Foto eines naturfarbenen Makramee-Wandbehangs, möglichst vollständig vor ruhigem Hintergrund |
| Leinenschal Salbei | Neutraler Fallback | Foto eines salbeigrünen Schals; keine Hemd-, Servietten- oder abstrakten Textilmotive |
| Canvas-Umhängetasche Schwarz | Neutraler Fallback | Foto einer schwarzen Canvas-Umhängetasche mit erkennbarem Schultergurt |

Es wurden keine weiteren Bilder erzeugt oder ungeprüften Motive zugeordnet. Zusätzliche passende Galerieaufnahmen liegen nicht vor; deshalb wurde keine künstliche Galerie angelegt. Die vollständige visuelle Fertigstellung bleibt von den drei fehlenden Motiven und der Browser-Abnahme abhängig.

### Verwendete Bildquelle

- Ursprünglicher Mock-Datensatz: `prd_wanjiru_tea_cups` in `app/data/seed.ts`.
- Originalreferenz: [Unsplash-Bild](https://images.unsplash.com/photo-1610701596007-11502861dcfa).
- Übernommene Variante: `?auto=format&fit=crop&w=800&q=80`, unverändert lokal gespeichert als `public/images/demo-products/ceramics-sand.jpg`.
- Lizenzgrundlage, am 30.11.2026 abgerufen: [Unsplash License](https://unsplash.com/license), erlaubt kostenlose kommerzielle und nichtkommerzielle Bildnutzung. Das Foto wird nicht selbst verkauft. Keine Hersteller-, Urheber- oder Seller-Identität wird daraus abgeleitet; ein Fotografenname ist nicht verifiziert und wird nicht erfunden.
- Sichtbare Kennzeichnung: „PoC-Illustration · Stockfoto, kein Produktfoto der Anbieterin.“ beziehungsweise englische Entsprechung. Der Alttext beschreibt Keramikgefäße als Illustration, nicht als authentisches Seller-Produktfoto.

Die lokale Kopie vermeidet für diese Illustration einen externen Bildabruf während der Präsentation. Andere unveränderte Mock-Bilder verwenden weiterhin ihre bisherigen externen Quellen.

## Technische Umsetzung

Die feste Präsentationszuordnung in `app/utils/demo-product-images.ts` verwendet ausschließlich die exakte vorhandene Mercur-Produkt-ID des Bechers. Titel, Handles und Mock-IDs lösen keine Zuordnung aus. Der Mock-Store, Mercur-Mapper und öffentliche Commerce-Verträge bleiben unverändert. Später vorhandene gültige Backend-Bilder erhalten Vorrang; die Illustration ist ein zusätzlicher endlicher Fallback. Schlägt auch sie fehl, erscheint der neutrale Platzhalter.

Zum Rückbau genügt das Entfernen des Eintrags und anschließend der nicht mehr referenzierten Bilddatei. Es gibt keine Datenbankänderung und keinen Import. Neue oder ähnlich benannte Produkte erben das Bild nicht automatisch.

`CatalogProductImage` behält den 4:3-Bildbereich, feste Bildmaße, Lazy Loading und die bestehende Fehlerfolge. Die neue Bildunterschrift steht außerhalb des Bildbereichs. Sie erscheint bei der Illustration und bei fehlenden Live-Bildern. Die gleiche Komponente wird in Shop, Live-Detail und Warenkorb verwendet; Galeriethumbnails bleiben beim bestehenden Verhalten.

Manrope, Forest `#243f36`, Porcelain `#faf8f4`, Sage `#dce5da`, Rose Quartz `#eedddc` und Graphite `#292e2b` bleiben erhalten. Keine neue Hero-Gestaltung, Schrift, Animation oder grundlegende Änderung der Karten. Produktkarten behalten Seller, Preis und Verfügbarkeit; Details behalten Beschreibung, Offer-Auswahl, Menge, Warenkorb-Aktion und localeabhängige Navigation. Die bestehende Struktur verwendet ein mobiles einspaltiges Raster, zwei Produktspalten ab `md` und eine zweispaltige Detailansicht ab `lg`; eine reale Prüfung dieser Breakpoints steht noch aus.

Geänderte beziehungsweise neue Dateien dieses Schritts:

- `app/utils/demo-product-images.ts` und `.test.ts`.
- `app/components/catalog/ProductImage.vue`.
- `app/components/products/LiveProductDetail.vue`.
- `app/pages/products/index.vue`, `app/pages/cart.vue`.
- `i18n/locales/de.json`, `i18n/locales/en.json`.
- `public/images/demo-products/ceramics-sand.jpg`.
- Dieser Bericht.

Keine Änderung an Abhängigkeiten oder Lockfile in diesem Schritt. Dort bereits vorhandene Stripe.js-Änderungen stammen aus Schritt 14.1.

## Live-Daten, Kategorien und Sprachen

| Produkt | Seller | Preis | Verfügbar nach Abschluss der Prüfung |
| --- | --- | --- | --- |
| Keramikbecher Sand | Amara | 29,00 EUR | 10 |
| Makramee-Wandbehang Natur | Amara | 49,00 EUR | 6 |
| Leinenschal Salbei | Lena | 39,00 EUR | 13 |
| Canvas-Umhängetasche Schwarz | Lena | 59,00 EUR | 8 |

Alle vier Produkte besitzen derzeit keine Kategorien. Die bestehende Kennzeichnung für fehlende Kategorien bleibt sichtbar; Kategorien werden weder aus Mock-Daten noch aus den Produktnamen erfunden. Suche, Seller-Filter und die bestehende Kategorie-Filterlogik bleiben erhalten. Länder werden weiterhin mangels verifizierter Daten nicht ergänzt.

UI und Bildhinweise stehen in DE und EN zur Verfügung. Originale Backend-Produktnamen und Beschreibungen bleiben auch im englischen Shop erhalten, solange keine verifizierten Übersetzungen vorliegen. Die Startseite verwendet weiterhin ihre getrennten Mock-Vorschauen; diese werden nicht als Live-Produkte in den Warenkorb übernommen.

## Laufender Stand

Der aktuelle Produktionsbuild wurde in `.cache/step15/qa` mit den bereits installierten Abhängigkeiten erstellt und als eigener lokaler Frontend-Prozess gestartet:

- Live-Shop: `http://127.0.0.1:3106/products`.
- Deutscher Live-Shop: `http://127.0.0.1:3106/de/products`.
- Backend: bestehendes `http://127.0.0.1:9000`.

Bestehende Frontend-Prozesse und deren Ausgabeverzeichnisse wurden nicht überschrieben. Der neue Prozess liest den privaten Store-Key nur serverseitig ein; keine Schlüssel stehen in Startargumenten oder diesem Bericht. Stripe und Completion sind im neuen Präsentationsprozess ausdrücklich deaktiviert. Ein Prozessende beendet diese zusätzliche Präsentationsinstanz; es wurde keine dauerhafte Systemdienst-Konfiguration angelegt.

## Aktuelle technische Abnahme

| Prüfung | Tatsächliches Ergebnis |
| --- | --- |
| `pnpm run test` | 127 Tests in 11 Dateien bestanden |
| `pnpm run lint` | bestanden |
| `pnpm run typecheck` | bestanden |
| `pnpm run build` | bestanden, isolierter Produktionsbuild |
| Live-Katalog | vier Produkte, unveränderte leere Commerce-Bildlisten; Illustration ausschließlich in der UI |
| Live-Details | alle vier Produkte in DE und EN über BFF und SSR geprüft; identische Produkt-/Offer-Zuordnung und Originalbeschreibungen |
| Startseite, Shop, Warenkorb, Checkout | jeweils DE-/EN-HTTP-/SSR-Aufruf erfolgreich; kein Nachweis einer visuellen Browser-Abnahme |
| Lokales Bild | HTTP 200, nicht leer; Darstellung und Kennzeichnung im SSR nachgewiesen |
| Reale Warenkorb-Aktionen | genau ein neuer isolierter lokaler Testwarenkorb; zwei Seller und korrekte Offers; 68 EUR, nach Mengenänderung 97 EUR, nach Entfernen 39 EUR; Reload, Entfernen, ungültiges Offer und Session-Isolation geprüft |
| Warenkorb-SSR | beide Seller und lokale Bildzuordnung in DE/EN geprüft; Testwarenkorb danach geleert |
| Checkout | Completion weiterhin gesperrt; keine Payment-Initialisierung, Adress-/Versandänderung oder Bestellung ausgeführt |
| Mock-Modus | Katalog und repräsentatives Mock-Detail in DE/EN ohne Backendzugriff geprüft; keine Live-Bildzuordnung. Zusätzlich Mock-Checkout/Return-SSR und bestehende Unit-Regressionsprüfungen erfolgreich |
| Sicherheit | privater Store-Key nicht in geprüften HTML-/JSON-Antworten; keine Stripe-Skripte auf geprüften Live-Details |
| Backend-Zustand | weiterhin ausschließlich Systemprovider in AT-Region; 4 Orders, 2 Order Groups, keine Payouts |
| Git | Diff-Whitespace-Prüfung bestanden; vorhandene Windows-CRLF-Hinweise, keine Git-Konfiguration geändert |

Die technische Abnahme führte ausschließlich die beschriebenen Cart-Mutationen aus. Keine neue Bestellung, Bestandsreservierung, Produkt-/Seller-Änderung, Stripe-Aktivierung oder sonstige Infrastrukturänderung. Frontend-Checks wurden mit deaktivierter automatischer pnpm-Abhängigkeitsinstallation ausgeführt.

## Browser-Abnahme und verbleibende Schritte

Die Browser-Erweiterungsverbindung war nicht verfügbar. Der zulässige Computer-Use-Zugriff über Chrome wurde versucht, dann aber von der Sicherheitsprüfung beendet: Die aktuelle Browser-URL konnte unter Windows nicht zuverlässig festgestellt werden. Danach wurden keine weiteren UI-Eingaben oder alternativen Browser-Steuerungsverfahren verwendet. Keine neuen Präsentations-Screenshots erstellt.

Nach Wiederherstellung des Browserzugriffs manuell beziehungsweise in einem neuen freigegebenen Browserlauf prüfen:

1. Startseite und Live-Shop bei 1440 px, 390 px und 320 px, jeweils DE/EN: Bildzuschnitt, Kartenhöhe, Abstände und keine horizontalen Überläufe.
2. Alle vier Detailseiten: Illustration beziehungsweise Platzhalter, unveränderte Beschreibung und Seller, Preis/Verfügbarkeit, Menge, Zurück-Link und Warenkorb-Button.
3. Suche und kombinierte Seller-/Kategorie-Filter, kein Treffer und Zurücksetzen; fehlende Live-Kategorien nicht durch Mock-Kategorien ersetzen.
4. Tastaturfokus, Sprachwechsel, SSR-Refresh/Hydration sowie Bildfehler, Lade-, Leer- und Fehlerzustände.
5. Zwei-Seller-Warenkorb und Checkout einschließlich mobiler Formularansicht; **keine Bestellung auslösen**, Stripe bleibt deaktiviert.
6. Screenshots ohne private Konten, Adressen, Zugangsdaten oder Sessions: Shop, vier Details, Warenkorb und Checkout; Homepage als getrennte Demo-Vorschau kenntlich halten.

## Git und Schutz bestehender Arbeit

Frontend weiterhin `feature/mercur-integration`; Backend weiterhin `feature/sisterhood-demo-data-import`. Die bereits umfangreichen lokalen Änderungen aus den vorigen Schritten bleiben erhalten. Das Backend-Repository wurde in diesem Schritt nicht bearbeitet. Kein Branch-Wechsel, Commit, Push, Deployment, Pilotimport, neue Abhängigkeit oder Datenbankmigration.
