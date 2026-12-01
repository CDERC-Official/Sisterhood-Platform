# Schritt 11.3.3 – Kontrollierte Mock-Datenübernahme vorbereiten

Stand: 30.11.2026, Europe/Berlin. **Planung, kein Import.** Ausschließlich dieser
Frontend-Bericht wurde erstellt. Keine Produkt-/Seller-/Datenbankänderung, kein
Importskript, keine Downloads/Uploads, Migration, Installation, Funktionsänderung,
Neustarts, Docker-Aktion, Branchwechsel, Commit, Push oder Deployment.

## 1. Empfehlung und Freigabegrenzen

Die sieben Mock-Maker und 28 Produkte als **eigenen versionierten Demo-Datensatz**
über unterstützte Mercur-/Medusa-APIs und Workflows übernehmen. Ein später separat
freizugebendes Operationsskript soll einen schreibfreien Vorabplan, stabile
Quellschlüssel, ein geschütztes Importjournal, Prüfungen und gezielte
Wiederaufnahme bieten. Jetzt wurde weder dieses Skript noch ein ausführbarer
Importdatensatz erzeugt. Kein Ersatz oder Aktivieren des gesperrten Seed-Skripts.

Empfohlener Umfang: alle 28 Inhalte als Masterprodukte erhalten; zunächst
unveröffentlicht, bis Preise, Bestände, Medienrechte, Währungskontext und
Übersetzungen fachlich entschieden und technisch geprüft sind. **28 vorhandene
Texte bedeuten nicht 28 sofort verkaufsfertige Angebote.** Kein Preis/Bestand
wird erfunden. Ein Artikel ohne Preis oder mit ausdrücklichem Nichtverkaufsinhalt
wird nicht automatisch als kostenloses/verfügbares Offer angelegt.

Die vier bisherigen Testprodukte unverändert als technische Referenz behalten.
Erst nach erfolgreicher neuer Datenabnahme und separater Freigabe aus dem
sichtbaren Demokatalog nehmen; keine Löschung und keine Umdeutung alter IDs.

## 2. Quellen, Regeln und Ausgangszustand

- Frontend `feature/mercur-integration`, HEAD `1ce4ca1`, Upstream `origin/main`.
- Backend `main`, HEAD `b7871d8`, sauber. Installiert Mercur 2.4.1 / Medusa 2.22.3.
- Frontend-`AGENTS.md`, Backend-`backend/AGENTS.md`, ergänzender API-Guide,
  `docs/step11-3-2-product-images-categories.md`, Schritt 7 und gebündelte
  Mercur-Dokumentation zu Products/Offers/Sellers/Seller Members berücksichtigt.
- Vor Beginn bestanden fünf versionierte Frontend-Änderungen und 15 unversionierte
  Dateien aus früheren Schritten. Sie bleiben vollständig erhalten.
- Vollständiges Inventar unten aus `app/data/seed.ts`; Domänentypen aus
  `shared/types/index.ts`, Kategorienübersetzungen aus den bestehenden Locale-Dateien.
- Erfasst ist der **kanonische Seed**, nicht beliebige benutzerspezifische
  Browseränderungen. `localStorage`-Snapshots (`sisterhood.mock-store`, Version 1)
  wurden weder gelesen, exportiert noch zurückgesetzt. Ein späterer Import solcher
  Änderungen braucht eine eigene geprüfte Quelle/Freigabe; keine Snapshot-Passwörter
  oder Nachrichten in einen Commerce-Import übernehmen.

Vorhanden außerhalb des Migrationsumfangs: acht Mock-Users einschließlich einer
Unterstützerin ohne Maker-Profil, vier Community-Posts, eine Inquiry samt
Nachrichten. Diese bleiben Mock. Keine Customer-Konten, Login-Identitäten,
Passwörter, Community-Inhalte oder Inquiry-Verknüpfungen werden mitmigriert.

93 Unit-Tests und acht SSR-Prüfungen aus 11.3.2 sind historische Nachweise des
Frontend-Schritts, heute nicht erneut ausgeführt. Dokumentation erfordert keine
erneuten App-Tests/Builds. Der Quellstand und die Integrität vorhandener Dateien
werden am Ende lesend kontrolliert.

## 3. Inventar: vorhanden, fehlend, abgeleitet

| Gegenstand | Nachweis / Einordnung |
| --- | --- |
| Produkte | 28, je vier pro Maker |
| Texte | Alle 28 Titel und Beschreibungen vollständig in DE und EN vorhanden |
| Preise | 21 vorhanden: zwölf KES, neun EUR; sieben Produkte ohne Preis |
| Bestand | Bei allen 28 fehlend; weder null noch unbegrenzt ableiten |
| Kategorien | Acht bestehende Schlüssel, ein Schlüssel je Produkt, keine Hierarchie |
| Produktbilder | 29 Referenzen, 28 eindeutige vollständige URLs; keine lokalen Originale |
| Profile | Sieben; ID, Anzeigename, Freitextort, Bio DE/EN und Portraitreferenz |
| Länder | Nur aus dem Freitextort abgeleitet; keine gespeicherten ISO-Codes |
| Weitere strukturierte Produktfelder | `createdAt`; keine SKU, Variante, Handle, Größe, Material, Gewicht oder Versandklasse |

Maße/Material/Mengen werden zum Teil im Text erwähnt. Diese Texte bleiben erhalten,
sind aber keine bereits validierten strukturierten Attribute. Sets bleiben
jeweils ein Produkt; z. B. vier Teeschalen nicht automatisch in vier
Inventarpositionen aufteilen. Seed-Zeitpunkte werden als Quellprovenienz erhalten,
nicht als neue Mercur-Systemzeitstempel gesetzt.

## 4. Entitätenmapping und Pflichtangaben

| Quelle | Ziel / Beziehung | Pflichtangaben und offene Entscheidungen |
| --- | --- | --- |
| Maker-User-ID + Profil | Eigenständiger Seller | Admin-Validator verlangt Name, Kontakt-E-Mail, Währung und Member-E-Mail. Handle/external_id ausdrücklich setzen. Neue freigegebene Testkontakt-/Member-Konfiguration nötig; keine Seed-Zugangsdaten übernehmen. |
| Anzeigename, Bio, Portrait | Seller-Name, Beschreibung, optional Logo | Portrait ist keine verifizierte Identität. Rechte/Freigabe prüfen; nicht automatisch als echtes Verkäuferinnenfoto ausgeben. Bio nur über geprüfte Standardsprachpflege vollständig zweisprachig veröffentlichen. |
| `place` | Seller-/Standortmodell nach Fachentscheidung | Keine vollständige Geschäfts-/Versandadresse vorhanden. Freitext nicht automatisch in Adressfelder zerlegen. |
| Produkt-ID, Titel/Beschreibung | Master Product | Admin-Validator verlangt Titel; technische Publikationsvoraussetzungen zusätzlich prüfen. `external_id`, stabiler Handle, Kategorien und Seller-Selling-Eligibility ausdrücklich setzen. |
| Produkt ohne Variantenmodell | Eine technische Default Variant | Varianten-Titel erforderlich. Vorschlag „Standard“ als technische Ableitung freigeben; SKU/Optionen deterministisch planen. Keine erfundenen Farben/Größen. |
| Preis + Maker-Zuordnung | Offer an genau dieser Variante/Seller | Vendor-CreateOffer verlangt SKU, variant_id, shipping_profile_id, mindestens ein Preis und mindestens eine Inventory-Item-Angabe. Price amount ist positiv, Währung explizit. Seller ergibt sich aus dem authentifizierten Kontext. |
| fehlender Bestand | Offer-eigenes Inventory Item/Level am richtigen Lagerort | Lagerort und Bestandsstrategie vor Freigabe festlegen. Stocklevel benötigt location_id und nichtnegative ganze Menge. required_quantity ist positiv, Standard 1. Kein Defaultbestand erfinden. |
| Kategorie-String | Product Category und Produktrelation | ID von Mercur; Namen/Handles aus bestehender Taxonomie. Aktiv/öffentlich bewusst freigeben; Mehrfachrelationen möglich, nicht aus Beschreibung erfinden. |
| `imageUrls` | Product Image `url` | Reihenfolge erhalten, Rechte/Erreichbarkeit prüfen. Für kontrollierte lokale Medien später freigegebene Downloads und Standarduploads. Keine Bildbytes im Product-Datensatz. |
| erstes freigegebenes Bild | Product Thumbnail | Vorschlag aus vorhandener Reihenfolge, kein nachgewiesenes „Hauptbild“-Flag im Seed. Quelle durch freigegebene neue öffentliche Medien-URL ersetzen. |

Die Angaben unterscheiden API-Schemapflicht von fachlicher Importvollständigkeit.
Dass ein Feld im Validator optional ist, macht ein Produkt nicht automatisch
sichtbar oder verkaufsbereit. Produkt, Variante, Offer, Seller und Inventory
besitzen getrennte IDs. Preise gehören beim Mercur-Marktplatz zum Offer,
Bestände zum Offer-Inventar, nicht zum gemeinsamen Variantenbestand.

### Seller-Anlage, Identität und Währung

Sieben neue, explizit markierte Demo-Seller statt Namens-Joins mit den bestehenden
PoC-Sellern vorsehen. Damit bleiben vorläufig neun Sellerkonten einschließlich
der alten Amara/Lena erhalten. Mock-Lena ist keine Makerin und wird nicht als
achtes Profil importiert. Mock-Amara hat KES-Preise, die bestehende PoC-Amara EUR;
das allein verbietet eine ungeprüfte Wiederverwendung. Mercur sieht eine Währung
pro Sellerkonto vor. Auch Elise behält ihre vorhandenen EUR-Preise; der Schweizer
Profilort begründet keine Umrechnung nach CHF.

Admin-Standardanlage ist vorhanden (`POST /admin/sellers` → createSellersWorkflow).
Alternativ dokumentierter Member-/Seller-Onboardingprozess mit anschließender
Admin-Freigabe. Jedes Konto braucht den korrekt zugeordneten Member-Kontext.
Ein kontrollierter Operations-Member kann technisch mehrere Seller verwalten;
das ist separat zu entscheiden, kein automatisches Upgrade von Mock-Usern.
Zufällige Zugangsdaten ausschließlich privat und außerhalb des Inventars halten.

### Produkte, Freigabe und Kontexte

Mercur-Admin-Produktanlage benutzt den eigenen createProductsWorkflow und
unterstützt `seller_ids`, Kategorien und Varianten. Die Seller-Zuordnung ist
Selling-Eligibility, keine Produkteigentümerschaft. Vendor-Anlagen/Änderungen
verwenden Proposal-/Change-Request-Prozesse; Betreiberfreigabe beibehalten.
Admin-Import ausdrücklich mit `draft` vorbereiten und nach Prüfungen kontrolliert
publizieren. Sales-Channel-Zuordnung, Key-Kontext, Seller-Region und
Lagerort-/Channel-Verknüpfung sind gesondert erforderliche Voraussetzungen.

Ein deterministischer Quellschlüssel kann z. B. in vorhandenen `external_id`-
Feldern für Seller/Produkte stehen. Variante/Offer über stabile SKU, die
festgehaltenen Ziel-IDs und ein privates Journal auflösen. Offer hat einen
eindeutigen `(seller_id, sku)`-Index. Beliebige Metadaten sind kein Ersatz für
eine Eindeutigkeitsprüfung und kein Ort für Geheimnisse; Seller-Metadaten sind
teilweise öffentlich. Keine IDs per Namen oder E-Mail stillschweigend zusammenführen.

## 5. Preise, Bestände und tatsächliche Publikationsblocker

Sieben preislose Artikel sind im Detailinventar markiert. Insbesondere der
Nachtmarkt-Probedruck beschreibt ausdrücklich einen nicht verkauften Probedruck.
Diese Artikel zunächst als Inhalt/Draft erhalten. Weder Nullpreis noch ein
ausgedachter Preis darf das Schema erfüllen. Eine künftige Anfrage-/Quote-Funktion
für Live-Produkte ist eigenes Scope und heute nicht implementiert.

Auch für die 21 bepreisten Produkte ist kein Bestand vorhanden. Erst nach
Freigabe einer ausdrücklich fiktiven Testbestandsliste könnten Offers mit
manage_inventory/allow_backorder-Strategie angelegt werden. „0“ bedeutet
ausverkauft, nicht unbekannt; `manage_inventory=false` bedeutet eine andere
Bestandsstrategie, nicht die Übernahme vorhandener Daten.

Aktuelle lesende Store-Abfrage bestätigt DE- und AT-Regionen, beide EUR. Es ist
keine KES-Region nachgewiesen. Der Nuxt-BFF benutzt eine serverseitig gewählte
Region. KES-Preise dürfen nicht zu EUR umetikettiert/umgerechnet werden. Vor
Veröffentlichung aller zwölf KES-Angebote ist ein separat freizugebendes
Store-/Regions-/Preiskonzept nötig. Eine KES-Region allein löst noch keinen
gleichzeitigen zweifachen Preiskontext im heutigen BFF. Erhaltene Quellpreise
sind noch kein Nachweis berechneter Store-Preise in diesem Kontext.

## 6. Bestehende vier Mercur-Testprodukte

Aktueller BFF-GET bestätigt die unveränderten vier Produkte und Bestände 11/6/14/8.
Ein früher Abruf in dieser Sitzung schlug vorübergehend fehl (Store nicht
erreichbar, BFF 502); spätere Health-/Katalogabfragen waren erfolgreich. Es wurde
kein Prozess gestartet/gestoppt. Ursache des vorübergehenden Zustands ungeprüft.

| Variante | Vorteil | Nachteil / Bewertung |
| --- | --- | --- |
| Dauerhaft zusätzlich behalten | Bestehende technische Referenzen bleiben sichtbar | Gemischte Demoerzählung und potenziell irreführend ähnliche Sellernamen; nur vorübergehend empfohlen |
| Später fachlich archivieren / depublizieren | Historie/IDs bleiben erhalten, sichtbare Demo wird konsistent | Separat freizugebende Änderung und Prüfung der bestehenden Cart-/Order-/Inventory-Bezüge erforderlich; empfohlen nach Abnahme |
| Ersetzen/überschreiben | Scheinbar weniger Datensätze | Keine bestätigte Artikelidentität; zerstört die Bedeutung alter IDs/Referenzen. Nicht empfohlen |

„Archivieren“ ist hier eine fachliche Zielsetzung, kein behaupteter Mercur-
Status `archived`: dokumentiert sind draft/proposed/published/rejected.
Geeignete Depublikation/Statusänderung erst versionsspezifisch prüfen und
genehmigen lassen. Keine pauschale Datenlöschung, kein Bestandsreset, keine
Order-/Payment-Aktion. Alte Seller nicht automatisch schließen.
Während des kontrollierten Übergangs maximal 32 Masterprodukte und bei später
vollständig freigegebenen Angeboten maximal 32 Offers; weiterhin unter 100.
Die tatsächliche publizierte Anzahl hängt von den Freigaben ab, nicht zwingend 28.

## 7. Bilder: Quellen, Technik und Rechte

29 vorhandene Referenzen entsprechen 28 eindeutigen URLs: 27 eindeutige
Unsplash-URLs und eine Pexels-URL. Die Unsplash-Quelle
`photo-1611486212557-88be5ff6f941` wird für `prd_njeri_low_stool` und
`prd_elise_linden_buttons` verwendet. Das ist ein fachlicher Medienprüfpunkt,
kein Beweis, dass dasselbe Foto beide Artikel korrekt zeigt.

Die vollständigen 29 Verwendungen mit stabilen Inventarkennungen stehen unten.
Keine Quelle wurde als Bild heruntergeladen oder visuell neu abgenommen.
CDN-Adressen sind absolut und HTTP(S)-geeignet für Medusa-Bild-URLs und das BFF.
Das beweist weder heutige Erreichbarkeit noch tatsächlichen Bildinhalt oder
Dateityp. Unsplash `auto=format` wählt das Format dynamisch; `w=1200` ist eine
Transformationsanforderung, keine verifizierte Originalauflösung. Pexels benennt
JPEG. Direkte externe URLs wären technisch möglich, schaffen aber zusätzliche
Verfügbarkeits-/Datenschutzabhängigkeit und sind kein kontrollierter Dateibestand.

### Lizenzprüfung, ausschließlich verfügbare Textquellen

Am 30.11.2026 wurden die offiziellen [Unsplash-Lizenzbedingungen](https://unsplash.com/license)
und [Pexels-Lizenzbedingungen](https://www.pexels.com/license/) gelesen. Beide
beschreiben eine breite kostenlose Nutzung; das ersetzt nicht die Zuordnung
eines konkreten CDN-Bildes zu seinem Original und dessen Nutzungsbedingungen.
Pexels nennt u. a. Grenzen bei unverändertem Weiterverkauf und behaupteter
Unterstützung durch dargestellte Personen/Marken. Unsplash weist zusätzlich auf
andere Rechte an dargestellten Personen, Gegenständen und Marken hin
([Releases and Trademarks](https://help.unsplash.com/en/articles/2612329-releases-and-trademarks)).
Der versuchte Abruf der Pexels-Fotoseite zu ID 5705491 war über das Lesewerkzeug
nicht zugänglich; es wurde kein Foto heruntergeladen.

**Nachgewiesen:** Referenz im bestehenden Seed, jeweiliger CDN-Host,
verfügbare allgemeine Plattformbedingungen. **Nicht nachgewiesen:**
Original-Fotoseite/Urheber je Quelle, konkrete Rechtekette/Releases,
Bildinhalt passend zum Artikel, etwaige besondere Lizenz und Freigabe für diese
Demo-Verwendung. Alle 28 eindeutigen Produktquellen bleiben daher im Status
„Einzelbildprüfung offen“. Keine pauschale Freigabe aufgrund des Hostnamens.
Die sieben Portraitreferenzen sind zusätzlich inventarisiert und benötigen eine
eigene Prüfung; ein Stockportrait darf nicht als Nachweis einer echten Anbieterin
erscheinen.

Für spätere kontrollierte Medienübernahme: nach Freigabe je eindeutiger Quelle
eine geeignete vorhandene/zulässig bezogene Originaldatei, Quelle/Urheber,
Lizenzstand, Zweckfreigabe und Dateihash festhalten. Für alle beibehaltenen
Produktbilder wären höchstens 28 Downloads/Standarduploads für 29 Verwendungen
einzuplanen; die doppelte Quelle erst fachlich entscheiden. Keine Änderung der
Originale. Über Medusas Standard-Medienprovider hochladen und die resultierenden
öffentlichen URLs in der ursprünglichen Produktreihenfolge referenzieren.
Keine eigene Bildverwaltung und keine Übernahme der Workshop-Illustration.

## 8. Kategorienmapping

Die bestehenden acht flachen Sisterhood-Kategorien sind maßgeblich. Keine neue
Hierarchie nötig. Mehrfachkategorien unterstützt das Zielmodell; im Seed gibt
es je Produkt genau eine. Weitere Zuordnungen nur nach redaktioneller Freigabe.
Die nachfolgenden Handles sind Vorschläge, keine heute erzeugten Backend-IDs.
Filter verwenden später Mercur-IDs. Mehrsprachige Anzeigenamen sind keine IDs.

| Quellschlüssel | EN vorhanden | DE vorhanden | Handle-Vorschlag | Produkte | Ziel-ID |
| --- | --- | --- | --- | ---: | --- |
| Ceramics | Ceramics | Keramik | `ceramics` | 5 | erst bei genehmigter Anlage/Auflösung |
| Textiles | Textiles | Textilien | `textiles` | 3 | erst bei genehmigter Anlage/Auflösung |
| Jewelry | Jewelry | Schmuck | `jewelry` | 4 | erst bei genehmigter Anlage/Auflösung |
| Wood | Wood | Holz | `wood` | 6 | erst bei genehmigter Anlage/Auflösung |
| Print & Paper | Print & Paper | Druck & Papier | `print-paper` | 3 | erst bei genehmigter Anlage/Auflösung |
| Food & Preserve | Food & Preserve | Essen & Konserven | `food-preserve` | 2 | erst bei genehmigter Anlage/Auflösung |
| Fiber & Basketry | Fiber & Basketry | Faser & Korbflechterei | `fiber-basketry` | 2 | erst bei genehmigter Anlage/Auflösung |
| Care & Beauty | Care & Beauty | Pflege & Schönheit | `care-beauty` | 3 | erst bei genehmigter Anlage/Auflösung |

Admin verwaltet die Taxonomie; Vendor kann verfügbare Kategorien zuordnen und
Produktänderungen einreichen. Das untersuchte Vendor-Produktformular bietet
eine Hauptkategorie; globale Anlage und Mehrfachzuordnung deshalb nicht blind
über dieses Formular automatisieren. Standard-Admin-Funktion/API nutzen.
Aktive/öffentliche Kategoriekennzeichen prüfen. Vorhandene passende Kategorien
über kontrollierte ID-Zuordnung wiederverwenden; Namensgleichheit allein genügt
nicht. EN-/DE-Bezeichnungen über Standardübersetzungen erhalten.

## 9. Länder: Bestand und Vorschlag getrennt

| Mock-Profil | Vorhandener Ort | abgeleiteter bestehender Code | empfohlene erste Übernahme | rein fiktive alternative Pilotplanung |
| --- | --- | --- | --- | --- |
| Amara Okello | Nairobi, Kenya | KE | KE als noch zu bestätigender Profil-/Geschäftsstandort | KE beibehalten |
| Wanjiru Mwangi | Kisumu, Kenya | KE | KE, gleiche Einschränkung | KE beibehalten |
| Achieng Otieno | Lamu, Kenya | KE | KE, gleiche Einschränkung | KE beibehalten |
| Njeri Kamau | Nakuru, Kenya | KE | KE, gleiche Einschränkung | KE beibehalten |
| Greta Hoffmann | Leipzig, Germany | DE | DE erhalten | GM als redaktioneller Entwurf, keine vorhandene Tatsache |
| Maren Keller | Graz, Austria | AT | AT erhalten | ZA als redaktioneller Entwurf, keine vorhandene Tatsache |
| Elise Brunner | Bern, Switzerland | CH | CH erhalten | TG als redaktioneller Entwurf, keine vorhandene Tatsache |

Die alternative Zuordnung der letzten drei Profile dient allein einer möglichen
Abdeckung aller Pilotländer durch sieben fiktive Demoprofile. Sie beruht auf
keinem Namen-/Foto-/Herkunftsschluss und ist **nicht die empfohlene automatische
Migration**. Bestehende Bios und mehrere Produkttexte nennen ausdrücklich
Leipzig/Graz/Bern bzw. örtliche Bezüge. Vor einer solchen fiktiven Neufassung
müssten sämtliche betroffenen DE-/EN-Texte, Orte und Währungsentscheidungen
redaktionell abgestimmt werden. Keine neuen Städte oder Adressen wurden erfunden.
Empfehlung: zunächst Inhalte/Orte unverändert erhalten, Pilotumgestaltung separat
freigeben. Damit ist vorerst nur KE aus den vier Pilotländern abgedeckt.

Pilotvorgabe bleibt **GM Gambia / The Gambia / Gambie; KE Kenia / Kenya / Kenya;
ZA Südafrika / South Africa / Afrique du Sud; TG Togo / Togo / Togo**.
Namibia ist kein Pilotland. Das Datenmodell bleibt auf weitere ISO-3166-1-Alpha-2-
Codes erweiterbar, keine Whitelist nur dieser vier Länder.

- Unternehmensstandort: Standard-Seller-Adresse, erst nach Bestätigung. Ein
  Profilort allein ist keine vollständige geschäftliche Adresse.
- Versandursprung: tatsächlicher Offer-/Lager-/Fulfillment-Ort, bisher unbekannt.
  Mehrere Versandorte sind möglich; Ziellieferländer sind ein anderes Konzept.
- Herstellungsland: `product.origin_country` bzw. Variantenfeld, bisher unbekannt.
  Nicht automatisch aus Profilort oder persönlicher Herkunft ableiten.
- Persönliche Herkunft: eigener freiwilliger öffentlicher Profilbegriff, falls
  gewünscht; weder Geschäftsland noch Produktursprung.

Keine dieser fehlenden Informationen wird aus den Pilotvorschlägen befüllt.
Vorhandene Mock-Länderfilter bleiben Freitext-Standortfilter. Ein künftiger
„Versand aus“-Filter braucht ein eigenes fachliches und öffentliches API-Konzept;
keine privaten Adressen im DTO. Keine Länderfunktion in diesem Schritt.

## 10. DE/EN-Texte verlustfrei erhalten

Alle 56 Titel und 56 Beschreibungen sind unten vollständig aus dem Seed
übernommen, dazu sieben Bios je Sprache. Diese Dokumentation und die unveränderte
Quelldatei sind eine lesbare Bestandsaufnahme, keine eigene Übersetzungsdatenbank.

Installierte Standardfunktionen: Produkt-/Kategorienfelder sind `translatable`;
Medusa hat `/admin/locales`, `/admin/translations` und
`POST /admin/translations/batch` mit `reference`, `reference_id`, `locale_code`
und Feldwerten. Das Feature `translation` ist laut installierter Definition
standardmäßig aus; Umgebungsname `MEDUSA_FF_TRANSLATION`. Die Konfiguration
enthält keine explizite Aktivierung. Operative Verfügbarkeit/Migrationen sind
nicht nachgewiesen, daher nicht einfach Importbereitschaft behaupten.

Vorschlag für später: nach gesonderter Standardfeature-Freigabe EN als
Mastertext (Frontend-Standardsprache) und DE als Standardtranslation pflegen;
Zielreferenzen nach tatsächlicher ID-Anlage prüfen. Für Seller-Bio erst
Unterstützung der Standard-Translation-Entity/-Felder verifizieren, nicht bloß
aus Product-Unterstützung ableiten. Keine Texte in ein einziges Feld konkatenieren
und keine zweite Sprache überschreiben. Bis zur Standardlösung bleiben nicht
publizierte Inhalte und beide Quellsprachen vollständig im genehmigten
Importplan; eine vorläufige Originaltextanzeige braucht eigene Abnahme.

Die heutige BFF-Kopie von Originaltext nach `en`/`de` ist ein Fallback und würde
auch nach Backend-Textpflege keine vollständige Locale-Integration beweisen.
Später expliziten BFF-Locale-Kontext, regionale Preiswahl, localeabhängige
`useFetch`-Keys, Originaltextfallback und SSR-Sprachwechsel prüfen. Französisch
ist spätere Erweiterung; keine Texte erfinden und keine externe Translation-API.

## 11. Importstrategien im Vergleich

| Kriterium | Manuell Dashboard | Standard-CSV-Import | Kontrollierte APIs/Workflows |
| --- | --- | --- | --- |
| Vorbereitung | niedrig, danach viel repetitive Pflege | mittel: CSV/Mapping/Uploads | höher: separat freizugebende Umsetzung/Tests |
| Wiederholbarkeit | gering | mittel, IDs/Format entscheidend | hoch mit stabilen Quellschlüsseln und Journal |
| Datenqualität | übersichtlich je Datensatz, Eingabefehler möglich | gute Produktstruktur, Marketplace-Beziehungen nicht vollständig nachgewiesen | gezielte Gesamtvalidierung für Seller/Offer/Stock/Sprachen |
| Fehlerbehandlung | manuell nachprüfen | Summary, Transaktion/Bestätigung; keine globale Rückabwicklung voraussetzen | stufenweise Stop-/Resume-Strategie, explizite Soll-/Ist-Prüfung |
| Duplikate | hohes Risiko bei Wiederholung | vorhandene Ziel-IDs richtig pflegen | eindeutige Schlüssel, Konfliktabbruch, zweiter Lauf ohne neue Entitäten |
| Sicherheit | rollenabhängige UI, keine freigegebenen Masseneingriffe | autorisierter Dateiupload/Import; CSV nicht ungeprüft übernehmen | private Operationskontexte, keine Credentials im Browser/Artefakt |
| Wartung | fachlich einfach, auf Dauer teuer | Format-/Versionsabhängigkeit | überschaubar bei kleinem auf Standardfunktionen begrenztem Tool |
| Neue Testumgebungen | schlecht reproduzierbar | teilweise geeignet | beste Eignung bei freigegebenen Defaults und konfigurierbaren Ziel-IDs |

**Standardimport ist tatsächlich installiert:**
`POST /admin/products/imports` startet `importProductsAsChunksWorkflow` mit
Dateischlüssel und Originalnamen; Bestätigung über
`POST /admin/products/imports/{transaction_id}/confirm`. Der ältere
`POST /admin/products/import` ist im installierten Code als deprecated markiert.
Die CSV-Verarbeitung besitzt einen Bestätigungsschritt, ist aber kein garantiert
schreibfreier Dry-run: Upload/Workflowzustand werden bereits erzeugt. Deshalb
wurde auch keine „Vorschau“ gestartet. Ein kompletter sieben-Seller-/Offer-/Stock-
Import über diesen Produktimport ist nicht nachgewiesen. Er ersetzt nicht die
Mercur-Produktworkflow-, Eligibility- und Offer-Kontexte. Einen passenden
kleinen CSV-Vertragstest erst gesondert in einer freigegebenen Testumgebung planen.

**Empfehlung:** begrenztes Operationsskript, das vorhandene Admin-Produkt-/Seller-
Workflows über unterstützte APIs und Vendor-Offer-/Inventory-Funktionen mit
korrektem Verkäuferinnenkontext orchestriert. Kein generischer Browserproxy,
kein Nuxt-Schreib-BFF, keine direkten SQL-Inserts und keine Änderungen an
installierten Paketen. Admin bietet Offer-Aufsicht; Vendor ist der geprüfte
Anlageweg. Ob dedizierte Token je Seller oder ein erlaubter gemeinsamer Member
verwendet werden, ist vor Implementierung festzulegen. Das Skript selbst ist
ein späterer separater Auftrag, kein bereits freigegebener Bestandteil hier.

## 12. Validierung, Idempotenz und Rückabwicklung

### Vor dem ersten Schreiben

1. Quellversion und Prüfsumme festhalten; genau sieben Profile/28 eindeutige
   Produkt-IDs, alle Maker-Joins, vollständige Texte und acht erlaubte
   Kategorien prüfen. Keine Benutzerpasswörter oder Authdaten im Importmanifest.
2. Fachlich entscheiden: preislose/nicht verkaufte Artikel, Testbestände,
   Länderplan, Währungen, Bilder/Rechte, Hauptbilder und Sprachpflege.
3. Ziel rein lesend erfassen: eigene lokale Origin/DB, Versionen, bereits
   existierende Sourcekeys/Handles/SKUs, Channel, Regionen, Lagerorte,
   Versandprofile und relevante Referenzen. Nicht anhand Titel überschreiben.
4. Read-only-Plan mit je Datensatz „neu / unverändert / geprüfte Änderung /
   Konflikt / gesperrt“ ausgeben. Bei mehrfachen Quellschlüsseln, fehlender
   Währung, unbekanntem Bestand oder falschem Ziel abbrechen. Keine vermeintliche
   Transaktions-Vorschau mit Backend-Schreibeffekten als Dry-run bezeichnen.
5. Gesonderte Datenfreigabe und genehmigte Sicherungs-/Wiederherstellungsstrategie
   vorlegen. Backup ist kein Ersatz für Journal und berechtigt nicht zu einem
   pauschalen Restore der gemeinsam genutzten PoC-Datenbank.

### Kontrollierter Ablauf nach Freigabe

1. Acht Kategorien auflösen/anlegen; Quellschlüssel → Ziel-ID journalisieren.
2. Sieben Demo-Seller und berechtigte Member/Regionen auflösen/anlegen; Orte
   und Währungen nach freigegebenem Plan, keine Kontoübernahme durch Namensgleichheit.
3. Ein Seller mit zwei repräsentativen Produkten als Pilot: eines mit Preis,
   eines ohne Preis. Drafts, Defaultvariante, Kategorie, Medien und Texte prüfen.
4. Erst nach positivem Piloten restliche Masterprodukte/Varianten als Drafts.
   Produkt-/Seller-Eligibility und Sales-Channel-Verknüpfung explizit prüfen.
5. Freigegebene Medien dedupliziert hochladen und zuordnen; lokale Dateihashes,
   neue Medien-IDs/URLs und Wiederverwendungen protokollieren.
6. Nur freigegebene Offers mit Originalpreisen und genehmigtem Inventory anlegen.
   Lager-/Versandprofil-Zuordnung prüfen. Keine Zahlungen/Orders zum Datenimport.
7. Standardtranslations nach separater technischer Freigabe und Soll-/Ist-Abgleich.
8. Über Admin/Store/BFF kontrollieren, dann separat publikationsfähig freigeben.
   Zweiten unveränderten Lauf testen: keine neuen Seller/Produkte/Varianten/Offers,
   keine erneute Bestandsaddition und keine unnötigen Medienuploads.
9. Erst nach Abnahme Umgang mit den alten vier Produkten separat freigeben.

### Fehler und Rückabwicklung

Privates Journal enthält Zielumgebung, Run-ID, Quellhash, Zeitpunkt, Sourcekey,
Ziel-IDs, Aktion/Status, Vorherwerte genehmigter Änderungen und bereinigte Fehler;
keine Token/Passwörter oder unnötige personenbezogene Daten. Es ist kein
öffentlicher API-Payload. Nach Timeout zuerst lesend prüfen, ob die Entität
bereits angelegt wurde; keine blinden POST-Retries. Größenbegrenzung von 100
Produkten/100 Offers weiter prüfen, keine Pagination implementieren.

Bei Teilfehlern an der letzten bestätigten Stufe stoppen. Workflowkompensation
gilt nicht automatisch für die gesamte mehrstufige Migration. Neu erstellte
Drafts können nach gesonderter Freigabe wieder depubliziert/gezielt bereinigt
werden; bestehende Entitäten nie pauschal löschen. Medien nur entfernen, wenn
sie dem Lauf gehören und keine andere Referenz haben. Bestandsänderungen über
Originalwerte/Bewegungen gezielt kompensieren, nicht wiederholt addieren. Bei
zwischenzeitlichen Orders/Reservierungen oder fremden Änderungen automatische
Rückabwicklung stoppen und manuell prüfen. Keine globalen Resets/Reseeds,
kein `down -v`, keine Wiederherstellung über fremde aktuelle Arbeiten.

## 13. Neu geprüften Frontend-Build lokal bereitstellen – nur Plan

Die laufenden Prozesse auf 3100/3101 verwendeten zuletzt den älteren
`.output/server/index.mjs`-Build (Dateistand 27.11.2026). Der neue geprüfte
Build liegt unter `.cache/step11-3-2-qa/.output/`; er wurde nicht automatisch
aktiviert. Vor Freigabe erneute lesende Prüfung der Portinhaber und Build-
Prüfsummen: nicht jeden Node-Prozess beenden und keinen Backendprozess anfassen.

Nach expliziter Neustartfreigabe:

1. Zwei getrennte vorhandene Frontend-Terminals/Prozesse identifizieren und
   jeweils Modus, HOST/PORT, Buildpfad sowie private Konfigurationsquelle
   festhalten, ohne geheime Werte auszugeben. Alten Build als Rollback behalten.
2. Einen unveränderlichen, vollständigen neuen Build einschließlich Abhängigkeiten
   und public-Assets auswählen. Nicht die Dateien unter laufenden Prozessen
   überschreiben. Bei abweichendem Sourcehash neu isoliert bauen und prüfen.
3. Zuerst ausschließlich Mock auf 3100 geordnet über sein Terminal beenden.
   In sauberer Shell `NUXT_MARKETPLACE_MODE=mock`, `HOST=127.0.0.1`, `PORT=3100`
   setzen; Node mit dem neuen absoluten Server-Entry starten. Keine Live-Key-
   Konfiguration nötig. Keine Backenddienste starten/stoppen.
4. `/api/marketplace/products` muss `source=mock` liefern; `/products` und
   `/de/products`, Mock-Kategorie/Land/Details, bestehende lokale Demo-Daten und
   Quellentrennung prüfen. Kein Zurücksetzen des Demo-Snapshots.
5. Erst nach positivem Mock-Check Live auf 3101 geordnet ersetzen. Eigene Shell
   mit `NUXT_MARKETPLACE_MODE=mercur`, HOST/PORT und den vorhandenen privaten
   `NUXT_MERCUR_*`-Variablen verwenden. Produktions-Node liest keine `.env`
   automatisch. Keine Tokens in Befehlsausgabe/Logs kopieren.
6. Health des bereits laufenden Backends, BFF `source=mercur`, Fehlerbereinigung,
   Preise/Währungen, Seller und Bestände prüfen. Vor dem Import sind weiterhin
   die vier alten Produkte mit neutralen Bild-/Kategoriefallbacks zu erwarten.
7. DE/EN auf beiden Ports; Desktop 1440 px, Mobil 390/320 px; Suche + Seller +
   mehrere Kategorien, Leerzustand, Filterreset, Tastatur/Fokus, 4:3-Bilder,
   defektes Thumbnail/weitere Bilder, SSR-Refresh/Sprachwechsel, Hydration und
   Browserkonsole. Keine externen Bilder für diese Abnahme neu herunterladen.
8. Bei Fehlern nur den betroffenen Frontendprozess nach Freigabe zurück auf
   alten Build und dessen ursprüngliche private Konfiguration setzen. Backend,
   Docker und Datenbank bleiben unberührt. Ergebnisse und Version dokumentieren.

Die endgültige visuelle Abnahme aller importierten Medien/Kategorien folgt erst
nach autorisierter Datenpflege. SSR-Tests und HTTP 200 ersetzen weder
Browserbedienung noch Rechteprüfung. Dieser Plan hat keine Neustarts ausgelöst.

## 14. Offene Entscheidungen und empfohlene Reihenfolge

1. Reines Übertragen der vorhandenen fiktiven Inhalte oder getrennte
   Pilot-Neufassung mit GM/KE/ZA/TG? Empfohlen zunächst bestehende Orte/Texte.
2. Umgang mit sieben preislosen Artikeln, insbesondere Nichtverkaufs-Probedruck;
   bestätigte Preise nicht ohne Auftrag ergänzen.
3. Je Offer genehmigte Testbestände/Backorder-Regeln und Lager-/Versandkontext.
4. KES-/EUR-Storepreisstrategie ohne Währungsumrechnung; keine Annahme, ein
   gemeinsamer aktueller EUR-Kontext liefere alle Originalpreise.
5. Einzelbildrechte, Originaldateien, doppelte Bildverwendung und Portraitdarstellung.
6. Standardtranslations technisch separat freigeben, Texte vollständig erhalten.
7. Operationsskript und schreibfreie Vorprüfung gesondert implementieren lassen;
   danach separater Pilotimport, Abnahme und erst dann übrige Daten.
8. Neue Frontendprozesse nach expliziter Freigabe aktivieren; alte vier Produkte
   erst nach neuer Datenabnahme gesondert depublizieren. Keine Deletes als Standard.

Die technische BFF-Grenze bleibt **100 Produkte / 100 Offers**. Keine Pagination,
keine neue Taxonomie, kein Mock-/Commerce-Identitätsmapping und kein Checkout.
Dieser Bericht erhält sämtliche Bestandsinhalte, stellt aber keine Freigabe
zur Veröffentlichung oder zur tatsächlichen Datenübernahme dar.

## 15. Vollständiges Inventar der sieben fiktiven Maker-Profile

### usr_amara – Amara Okello

- Quell-ID und Anzeigename: vorhanden; keine echte Commerce-Identität.
- Profilort, vorhanden: Nairobi, Kenya. Abgeleiteter ISO-Code: KE, nicht als Code gespeichert.
- Produkte: 4; Preise bei 3; Sellerwährung aus diesen Preisen abgeleitet: KES. Kein Preis wird aus dieser Ableitung ergänzt.
- Portraitreferenz, vorhanden: [Quelle](https://images.unsplash.com/photo-1531123897727-8f129e1688ce?auto=format&fit=crop&w=800&q=80); Rechte/Identität ungeprüft.
- Nicht vorhanden: vollständige Geschäfts-/Versandadresse, Herstellungsland, Mercur-Seller-/Member-ID, verifizierte Geschäftsdaten.
- Vorgeschlagener stabiler externer Seller-Schlüssel: `sisterhood:mock:v1:usr_amara`; keine bereits angelegte Ziel-ID.

Bio EN, unverändert:

```text
I dye and stitch cloth in a room behind my sister's shop in Eastlands. The cotton comes from weavers in Kisumu. Indigo and marigold grow in pots on the stairs, and I look after the vat more often than I talk about it.
```

Bio DE, unverändert:

```text
Ich färbe und nähe Stoffe in einem Raum hinter dem Laden meiner Schwester in Eastlands. Die Baumwolle kommt von Weberinnen in Kisumu. Indigo und Ringelblume wachsen in Töpfen auf der Treppe, und ich kümmere mich öfter um die Küpe, als ich darüber rede.
```

### usr_wanjiru – Wanjiru Mwangi

- Quell-ID und Anzeigename: vorhanden; keine echte Commerce-Identität.
- Profilort, vorhanden: Kisumu, Kenya. Abgeleiteter ISO-Code: KE, nicht als Code gespeichert.
- Produkte: 4; Preise bei 3; Sellerwährung aus diesen Preisen abgeleitet: KES. Kein Preis wird aus dieser Ableitung ergänzt.
- Portraitreferenz, vorhanden: [Quelle](https://images.unsplash.com/photo-1531384441138-2736e62e0919?auto=format&fit=crop&w=800&q=80); Rechte/Identität ungeprüft.
- Nicht vorhanden: vollständige Geschäfts-/Versandadresse, Herstellungsland, Mercur-Seller-/Member-ID, verifizierte Geschäftsdaten.
- Vorgeschlagener stabiler externer Seller-Schlüssel: `sisterhood:mock:v1:usr_wanjiru`; keine bereits angelegte Ziel-ID.

Bio EN, unverändert:

```text
I throw pots with clay we dig on the lake shore when the water drops. The kiln sits under a tin roof behind my mother's house. I fire with wood, so the bowls come out grey-brown and never quite the same.
```

Bio DE, unverändert:

```text
Ich drehe Gefäße aus Ton, den wir am Seeufer graben, wenn das Wasser fällt. Der Ofen steht unter einem Blechdach hinter dem Haus meiner Mutter. Ich brenne mit Holz, deshalb werden die Schalen graubraun und nie ganz gleich.
```

### usr_achieng – Achieng Otieno

- Quell-ID und Anzeigename: vorhanden; keine echte Commerce-Identität.
- Profilort, vorhanden: Lamu, Kenya. Abgeleiteter ISO-Code: KE, nicht als Code gespeichert.
- Produkte: 4; Preise bei 3; Sellerwährung aus diesen Preisen abgeleitet: KES. Kein Preis wird aus dieser Ableitung ergänzt.
- Portraitreferenz, vorhanden: [Quelle](https://images.unsplash.com/photo-1523824921871-d6f1a15151f1?auto=format&fit=crop&w=800&q=80); Rechte/Identität ungeprüft.
- Nicht vorhanden: vollständige Geschäfts-/Versandadresse, Herstellungsland, Mercur-Seller-/Member-ID, verifizierte Geschäftsdaten.
- Vorgeschlagener stabiler externer Seller-Schlüssel: `sisterhood:mock:v1:usr_achieng`; keine bereits angelegte Ziel-ID.

Bio EN, unverändert:

```text
Most mornings I work on the verandah in Lamu before the town is loud. I string cowries and old silver, and I bottle coconut oil while the nuts are fresh. If a finding has to come by boat, the piece waits.
```

Bio DE, unverändert:

```text
Meistens arbeite ich morgens auf der Veranda in Lamu, bevor die Stadt laut wird. Ich fädle Kauris und altes Silber auf und fülle Kokosöl ab, solange die Nüsse frisch sind. Wenn eine Fassung erst mit dem Boot kommt, wartet das Stück.
```

### usr_njeri – Njeri Kamau

- Quell-ID und Anzeigename: vorhanden; keine echte Commerce-Identität.
- Profilort, vorhanden: Nakuru, Kenya. Abgeleiteter ISO-Code: KE, nicht als Code gespeichert.
- Produkte: 4; Preise bei 3; Sellerwährung aus diesen Preisen abgeleitet: KES. Kein Preis wird aus dieser Ableitung ergänzt.
- Portraitreferenz, vorhanden: [Quelle](https://images.unsplash.com/photo-1589156280159-27698a70f29e?auto=format&fit=crop&w=800&q=80); Rechte/Identität ungeprüft.
- Nicht vorhanden: vollständige Geschäfts-/Versandadresse, Herstellungsland, Mercur-Seller-/Member-ID, verifizierte Geschäftsdaten.
- Vorgeschlagener stabiler externer Seller-Schlüssel: `sisterhood:mock:v1:usr_njeri`; keine bereits angelegte Ziel-ID.

Bio EN, unverändert:

```text
I carve spoons, boards, and low stools from wood the yard cannot sell as timber. Mostly olive and cypress. I sand until the spoon sits quietly in the hand, then I oil it and leave it for a week.
```

Bio DE, unverändert:

```text
Ich schnitze Löffel, Bretter und niedrige Hocker aus Holz, das der Holzplatz nicht als Balken verkaufen kann. Meist Olive und Zypresse. Ich schleife, bis der Löffel ruhig in der Hand liegt, dann öle ich ihn und lasse ihn eine Woche ruhen.
```

### usr_greta – Greta Hoffmann

- Quell-ID und Anzeigename: vorhanden; keine echte Commerce-Identität.
- Profilort, vorhanden: Leipzig, Germany. Abgeleiteter ISO-Code: DE, nicht als Code gespeichert.
- Produkte: 4; Preise bei 3; Sellerwährung aus diesen Preisen abgeleitet: EUR. Kein Preis wird aus dieser Ableitung ergänzt.
- Portraitreferenz, vorhanden: [Quelle](https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=800&q=80); Rechte/Identität ungeprüft.
- Nicht vorhanden: vollständige Geschäfts-/Versandadresse, Herstellungsland, Mercur-Seller-/Member-ID, verifizierte Geschäftsdaten.
- Vorgeschlagener stabiler externer Seller-Schlüssel: `sisterhood:mock:v1:usr_greta`; keine bereits angelegte Ziel-ID.

Bio EN, unverändert:

```text
I cut linoleum at a kitchen table in Plagwitz and print on paper and on linen offcuts. The blocks are the canal, the market, and the weeds in the cobbles. I stop a run when the block starts to soften.
```

Bio DE, unverändert:

```text
Ich schneide Linoleum am Küchentisch in Plagwitz und drucke auf Papier und auf Leinenreste. Die Stöcke zeigen den Kanal, den Markt und das Unkraut zwischen den Pflastersteinen. Ich höre mit einer Auflage auf, wenn der Stock weich wird.
```

### usr_maren – Maren Keller

- Quell-ID und Anzeigename: vorhanden; keine echte Commerce-Identität.
- Profilort, vorhanden: Graz, Austria. Abgeleiteter ISO-Code: AT, nicht als Code gespeichert.
- Produkte: 4; Preise bei 3; Sellerwährung aus diesen Preisen abgeleitet: EUR. Kein Preis wird aus dieser Ableitung ergänzt.
- Portraitreferenz, vorhanden: [Quelle](https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=800&q=80); Rechte/Identität ungeprüft.
- Nicht vorhanden: vollständige Geschäfts-/Versandadresse, Herstellungsland, Mercur-Seller-/Member-ID, verifizierte Geschäftsdaten.
- Vorgeschlagener stabiler externer Seller-Schlüssel: `sisterhood:mock:v1:usr_maren`; keine bereits angelegte Ziel-ID.

Bio EN, unverändert:

```text
The wheel is in the old laundry, and the preserving pans are in the kitchen above it. I throw plain tableware and put up fruit from the trees along the Mur. A bowl with a hairline crack stays in the kitchen for the apricots.
```

Bio DE, unverändert:

```text
Die Töpferscheibe steht in der alten Waschküche, die Einkochkessel in der Küche darüber. Ich drehe schlichtes Geschirr und koche Obst von den Bäumen an der Mur ein. Eine Schale mit einem Haarriss bleibt in der Küche für die Marillen.
```

### usr_elise – Elise Brunner

- Quell-ID und Anzeigename: vorhanden; keine echte Commerce-Identität.
- Profilort, vorhanden: Bern, Switzerland. Abgeleiteter ISO-Code: CH, nicht als Code gespeichert.
- Produkte: 4; Preise bei 3; Sellerwährung aus diesen Preisen abgeleitet: EUR. Kein Preis wird aus dieser Ableitung ergänzt.
- Portraitreferenz, vorhanden: [Quelle](https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=800&q=80); Rechte/Identität ungeprüft.
- Nicht vorhanden: vollständige Geschäfts-/Versandadresse, Herstellungsland, Mercur-Seller-/Member-ID, verifizierte Geschäftsdaten.
- Vorgeschlagener stabiler externer Seller-Schlüssel: `sisterhood:mock:v1:usr_elise`; keine bereits angelegte Ziel-ID.

Bio EN, unverändert:

```text
I make small things for the table from offcuts, and balm from my brother's bees. The bench is a corner of a joinery in the Länggasse. Every tin is labelled with the hive and the month I filled it.
```

Bio DE, unverändert:

```text
Ich mache kleine Dinge für den Tisch aus Reststücken und Salbe von den Bienen meines Bruders. Die Hobelbank steht in einer Ecke einer Schreinerei in der Länggasse. Auf jeder Dose stehen der Bienenstock und der Monat, in dem ich sie abgefüllt habe.
```

## 16. Vollständiges Produktinventar mit Originaltexten

Die Produktwährung wird nur bei vorhandenem Preis als vorhanden geführt. Eine aus anderen Artikeln abgeleitete Sellerwährung ist getrennt gekennzeichnet. Bei allen Produkten fehlen strukturierter Bestand, Versand-/Herstellungsland, SKU, Variantenoptionen, Maße, Material und Gewicht. Textangaben bleiben im Original erhalten.

### prd_amara_indigo_cloth

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Indigo day cloth |
| Name DE | Indigotuch für den Tag |
| Anbieterinnen-ID / Name | `usr_amara` / Amara Okello (vorhanden) |
| Kategorie | Textiles (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 4800 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nairobi, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B01`, `B02`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-06-02T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_amara_indigo_cloth`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A light cotton throw, dyed in three dips. The middle stayed paler where I tied it with raffia. It covers the foot of a bed, or a child's shoulders on a cool morning.
```

Beschreibung DE, unverändert:

```text
Ein leichtes Baumwolltuch, dreimal in die Küpe getaucht. In der Mitte blieb es heller, dort habe ich es mit Raffia abgebunden. Es deckt das Fußende eines Bettes ab oder die Schultern eines Kindes an einem kühlen Morgen.
```

### prd_amara_marigold_napkins

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Marigold napkins, set of four |
| Name DE | Ringelblumen-Servietten, vier Stück |
| Anbieterinnen-ID / Name | `usr_amara` / Amara Okello (vorhanden) |
| Kategorie | Textiles (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 2200 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nairobi, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B03`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-06-18T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_amara_marigold_napkins`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Four cotton napkins dyed with marigold from the pots on the stairs. The yellow deepens after the first wash. I hem them by hand in the evening, when the vat is resting.
```

Beschreibung DE, unverändert:

```text
Vier Baumwollservietten, gefärbt mit Ringelblume aus den Töpfen auf der Treppe. Das Gelb wird nach der ersten Wäsche tiefer. Die Säume nähe ich abends von Hand, wenn die Küpe ruht.
```

### prd_amara_brass_collar

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Brass and glass collar |
| Name DE | Collier aus Messing und Glas |
| Anbieterinnen-ID / Name | `usr_amara` / Amara Okello (vorhanden) |
| Kategorie | Jewelry (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | nicht vorhanden; keine Nullpreisannahme |
| Währung | nicht am Produkt vorhanden; KES nur als Sellerwährung aus anderen Preisen abgeleitet |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nairobi, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B04`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-07-09T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_amara_brass_collar`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A short collar of brass discs and recycled glass beads on waxed linen. I cut the discs from offcuts a jeweller in Ngara keeps for me. The length is fixed. The tie is what holds it.
```

Beschreibung DE, unverändert:

```text
Ein kurzes Collier aus Messingscheiben und recycelten Glasperlen auf gewachstem Leinen. Die Scheiben schneide ich aus Resten, die eine Goldschmiedin in Ngara für mich aufhebt. Die Länge ist fest. Das Band hält es.
```

### prd_amara_sisal_basket

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Sisal market basket |
| Name DE | Sisal-Marktkorb |
| Anbieterinnen-ID / Name | `usr_amara` / Amara Okello (vorhanden) |
| Kategorie | Fiber & Basketry (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 3500 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nairobi, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B05`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-08-01T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_amara_sisal_basket`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A round basket for tomatoes and greens. I coil sisal over a core of maize husk, the way my aunt taught me, and I leave one side soft so it sits against the hip.
```

Beschreibung DE, unverändert:

```text
Ein runder Korb für Tomaten und Grünzeug. Ich wickle Sisal um einen Kern aus Maisblättern, so wie meine Tante es mir gezeigt hat, und lasse eine Seite weich, damit er an der Hüfte anliegt.
```

### prd_wanjiru_serving_bowl

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Lake shore serving bowl |
| Name DE | Servierschale vom Seeufer |
| Anbieterinnen-ID / Name | `usr_wanjiru` / Wanjiru Mwangi (vorhanden) |
| Kategorie | Ceramics (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 3200 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Kisumu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B06`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-05-14T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_wanjiru_serving_bowl`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Thrown from clay we dig when the lake is low. The ash glaze broke in the wood fire and left a pale ring inside. It holds rice for four, or greens if you do not mind the weight.
```

Beschreibung DE, unverändert:

```text
Gedreht aus Ton, den wir graben, wenn der See niedrig steht. Die Ascheglasur ist im Holzfeuer aufgerissen und hat innen einen hellen Ring hinterlassen. Sie fasst Reis für vier, oder Grünzeug, wenn dir das Gewicht nichts ausmacht.
```

### prd_wanjiru_tea_cups

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Four tea cups |
| Name DE | Vier Teeschalen |
| Anbieterinnen-ID / Name | `usr_wanjiru` / Wanjiru Mwangi (vorhanden) |
| Kategorie | Ceramics (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 4100 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Kisumu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B07`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-06-20T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_wanjiru_tea_cups`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Small cups without handles, the way we drink chai. Each one sat in a different part of the kiln, so the rims run from smoke grey to a warm brown. They stack, but only just.
```

Beschreibung DE, unverändert:

```text
Kleine Schalen ohne Henkel, so wie wir Chai trinken. Jede stand an einer anderen Stelle im Ofen, deshalb laufen die Ränder von Rauchgrau zu einem warmen Braun. Sie lassen sich stapeln, aber nur knapp.
```

### prd_wanjiru_water_jar

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Unglazed water jar |
| Name DE | Unglasierter Wassertopf |
| Anbieterinnen-ID / Name | `usr_wanjiru` / Wanjiru Mwangi (vorhanden) |
| Kategorie | Ceramics (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | nicht vorhanden; keine Nullpreisannahme |
| Währung | nicht am Produkt vorhanden; KES nur als Sellerwährung aus anderen Preisen abgeleitet |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Kisumu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B08`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-07-22T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_wanjiru_water_jar`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A jar for the corner of the kitchen. Unglazed, so the clay sweats and keeps the water cooler. I do not ship these. Come to the house in Kisumu and pick the one whose mouth fits your hand.
```

Beschreibung DE, unverändert:

```text
Ein Topf für die Ecke der Küche. Unglasiert, damit der Ton schwitzt und das Wasser kühler bleibt. Ich verschicke sie nicht. Komm zum Haus in Kisumu und such dir den aus, dessen Öffnung in deine Hand passt.
```

### prd_wanjiru_soap_dish

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Clay soap dish |
| Name DE | Seifenschale aus Ton |
| Anbieterinnen-ID / Name | `usr_wanjiru` / Wanjiru Mwangi (vorhanden) |
| Kategorie | Care & Beauty (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 900 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Kisumu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B09`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-08-11T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_wanjiru_soap_dish`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A low dish with a slit so the soap does not sit in water. Same lake clay as the bowls, left unglazed on the inside. It will darken where the soap rests. That is the clay taking up the oil.
```

Beschreibung DE, unverändert:

```text
Eine flache Schale mit einem Schlitz, damit die Seife nicht im Wasser steht. Derselbe Seeton wie bei den Schüsseln, innen unglasiert. Sie wird dunkler, wo die Seife liegt. Das ist der Ton, der das Öl aufnimmt.
```

### prd_achieng_cowrie_cuffs

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Cowrie ear cuffs |
| Name DE | Kauri-Ohrmanschetten |
| Anbieterinnen-ID / Name | `usr_achieng` / Achieng Otieno (vorhanden) |
| Kategorie | Jewelry (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 1800 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Lamu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B10`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-04-08T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_achieng_cowrie_cuffs`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A pair, strung from shells my aunt kept in a tin. They clip, so they do not need a piercing. The shells are old and a little worn at the lip. I am not replacing them with new ones from the market.
```

Beschreibung DE, unverändert:

```text
Ein Paar, aufgezogen aus Muscheln, die meine Tante in einer Dose aufbewahrt hat. Sie werden angeklemmt, ein Ohrloch braucht es nicht. Die Muscheln sind alt und am Rand etwas abgenutzt. Ich ersetze sie nicht durch neue vom Markt.
```

### prd_achieng_mangrove_ring

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Mangrove silver ring |
| Name DE | Silberring, Mangrove |
| Anbieterinnen-ID / Name | `usr_achieng` / Achieng Otieno (vorhanden) |
| Kategorie | Jewelry (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | nicht vorhanden; keine Nullpreisannahme |
| Währung | nicht am Produkt vorhanden; KES nur als Sellerwährung aus anderen Preisen abgeleitet |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Lamu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B11`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-05-28T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_achieng_mangrove_ring`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A narrow band with a cut that follows a mangrove root. I carve the wax here and send it to a caster on the mainland when the boat is going. If your size is not on the cushion, write before you count on it.
```

Beschreibung DE, unverändert:

```text
Ein schmaler Reif mit einem Schnitt, der einer Mangrovenwurzel folgt. Ich schnitze das Wachs hier und schicke es zu einer Gießerin auf dem Festland, wenn das Boot fährt. Wenn deine Größe nicht auf dem Kissen liegt, schreib, bevor du damit rechnest.
```

### prd_achieng_jasmine_oil

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Jasmine coconut oil |
| Name DE | Kokosöl mit Jasmin |
| Anbieterinnen-ID / Name | `usr_achieng` / Achieng Otieno (vorhanden) |
| Kategorie | Care & Beauty (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 750 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Lamu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B12`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-07-03T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_achieng_jasmine_oil`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Coconut oil from nuts we pressed this month, with jasmine from the lane behind the house. I bottle it while the scent is still green, not sweet. A little on the ends of the hair, or on a dry wrist.
```

Beschreibung DE, unverändert:

```text
Kokosöl aus Nüssen, die wir diesen Monat gepresst haben, mit Jasmin aus der Gasse hinter dem Haus. Ich fülle es ab, solange der Duft noch grün ist und nicht süß. Ein wenig auf die Haarspitzen oder auf ein trockenes Handgelenk.
```

### prd_achieng_waist_beads

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Glass and cowrie waist beads |
| Name DE | Taillenperlen aus Glas und Kauri |
| Anbieterinnen-ID / Name | `usr_achieng` / Achieng Otieno (vorhanden) |
| Kategorie | Jewelry (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 1500 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Lamu, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B13`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-09-02T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_achieng_waist_beads`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A strand to tie at the waist, glass beads with three cowries at the centre. I string them loose so they move when you walk. Tell me the length if you want them to sit above the hip and not slide.
```

Beschreibung DE, unverändert:

```text
Eine Schnur zum Binden an der Taille, Glasperlen mit drei Kauris in der Mitte. Ich fädle sie locker, damit sie sich beim Gehen bewegen. Sag mir die Länge, wenn sie über der Hüfte sitzen sollen und nicht rutschen.
```

### prd_njeri_olive_spoons

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Olive wood spoons, pair |
| Name DE | Olivenholzlöffel, ein Paar |
| Anbieterinnen-ID / Name | `usr_njeri` / Njeri Kamau (vorhanden) |
| Kategorie | Wood (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 2800 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nakuru, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B14`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-05-02T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_njeri_olive_spoons`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Two spoons from one branch the yard could not sell as a plank. One is deep for stew, one is shallow for serving. I sanded them until the grain went quiet, then oiled them and left them a week.
```

Beschreibung DE, unverändert:

```text
Zwei Löffel aus einem Ast, den der Holzplatz nicht als Bohle verkaufen konnte. Einer ist tief für Eintopf, einer flach zum Anrichten. Ich habe geschliffen, bis die Maserung ruhig wurde, sie dann geölt und eine Woche liegen lassen.
```

### prd_njeri_cypress_board

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Cypress cutting board |
| Name DE | Schneidebrett aus Zypresse |
| Anbieterinnen-ID / Name | `usr_njeri` / Njeri Kamau (vorhanden) |
| Kategorie | Wood (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 4500 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nakuru, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B15`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-06-11T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_njeri_cypress_board`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A board with a juice groove I cut after the first buyer said the onions ran off the edge. Cypress, from a short offcut. Oil it when the surface looks pale. Do not leave it soaking.
```

Beschreibung DE, unverändert:

```text
Ein Brett mit einer Saftrille, die ich geschnitten habe, nachdem die erste Käuferin sagte, die Zwiebeln laufen über den Rand. Zypresse, aus einem kurzen Reststück. Öl es, wenn die Fläche blass wird. Lass es nicht im Wasser liegen.
```

### prd_njeri_low_stool

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Low stool |
| Name DE | Niedriger Hocker |
| Anbieterinnen-ID / Name | `usr_njeri` / Njeri Kamau (vorhanden) |
| Kategorie | Wood (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | nicht vorhanden; keine Nullpreisannahme |
| Währung | nicht am Produkt vorhanden; KES nur als Sellerwährung aus anderen Preisen abgeleitet |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nakuru, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B16`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-08-19T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_njeri_low_stool`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A three-leg stool for a child, or for sitting at the fire. I cut the seat to the height you ask for, so I do not keep a pile of them finished. Write the height from the floor to the seat.
```

Beschreibung DE, unverändert:

```text
Ein dreibeiniger Hocker für ein Kind oder zum Sitzen am Feuer. Die Sitzhöhe schneide ich so, wie du sie brauchst, deshalb habe ich keinen Stapel fertiger Hocker. Schreib mir die Höhe vom Boden bis zur Sitzfläche.
```

### prd_njeri_sisal_tray

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Sisal and wood tray |
| Name DE | Tablett aus Sisal und Holz |
| Anbieterinnen-ID / Name | `usr_njeri` / Njeri Kamau (vorhanden) |
| Kategorie | Fiber & Basketry (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 2600 KES (vorhanden, Hauptwährungseinheiten) |
| Währung | KES (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Nakuru, Kenya vorhanden; KE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B17`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-09-15T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_njeri_sisal_tray`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A flat tray, sisal coiled inside a cypress rim. I made it for carrying cups from the kitchen without a cloth. It is not a basket. It has no handle, and it should stay dry.
```

Beschreibung DE, unverändert:

```text
Ein flaches Tablett, Sisal gewickelt in einem Rand aus Zypresse. Ich habe es gemacht, um Tassen ohne Tuch aus der Küche zu tragen. Es ist kein Korb. Es hat keinen Henkel und soll trocken bleiben.
```

### prd_greta_canal_linocut

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Canal linocut |
| Name DE | Linolschnitt, Kanal |
| Anbieterinnen-ID / Name | `usr_greta` / Greta Hoffmann (vorhanden) |
| Kategorie | Print & Paper (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 45 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Leipzig, Germany vorhanden; DE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B18`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-09-01T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_greta_canal_linocut`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A print of the canal behind the studio in Plagwitz, cut in linoleum and printed in a blue I mix myself. A4, on cream paper. The edition is thirty. The number is in pencil under the image.
```

Beschreibung DE, unverändert:

```text
Ein Druck vom Kanal hinter der Werkstatt in Plagwitz, in Linoleum geschnitten und in einem Blau gedruckt, das ich selbst mische. A4, auf cremefarbenem Papier. Die Auflage ist dreißig. Die Nummer steht mit Bleistift unter dem Bild.
```

### prd_greta_plant_cards

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Plant postcards, set of three |
| Name DE | Pflanzenpostkarten, drei Stück |
| Anbieterinnen-ID / Name | `usr_greta` / Greta Hoffmann (vorhanden) |
| Kategorie | Print & Paper (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 12 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Leipzig, Germany vorhanden; DE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B19`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-09-20T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_greta_plant_cards`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Thistle, nettle, and the weed that grows in the cobbles outside the door. Small linocuts, printed on offcuts from the canal edition. They are cards. Write on the back.
```

Beschreibung DE, unverändert:

```text
Distel, Brennnessel und das Unkraut, das draußen zwischen den Pflastersteinen wächst. Kleine Linolschnitte, gedruckt auf den Resten der Kanal-Auflage. Es sind Karten. Die Rückseite ist zum Schreiben.
```

### prd_greta_thistle_towel

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Thistle tea towel |
| Name DE | Geschirrtuch, Distel |
| Anbieterinnen-ID / Name | `usr_greta` / Greta Hoffmann (vorhanden) |
| Kategorie | Textiles (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 38 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Leipzig, Germany vorhanden; DE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B20`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-10-04T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_greta_thistle_towel`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
The thistle block printed on a linen offcut I hemmed to towel size. The linen was already a little grey. I did not bleach it. It washes well, and the print softens rather than cracks.
```

Beschreibung DE, unverändert:

```text
Der Druckstock mit der Distel, gedruckt auf einen Leinenrest, den ich auf Tuchgröße gesäumt habe. Das Leinen war schon etwas grau. Ich habe es nicht gebleicht. Es verträgt die Wäsche, und der Druck wird weicher, statt zu brechen.
```

### prd_greta_night_market

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Night market, artist proof |
| Name DE | Nachtmarkt, Probedruck |
| Anbieterinnen-ID / Name | `usr_greta` / Greta Hoffmann (vorhanden) |
| Kategorie | Print & Paper (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | nicht vorhanden; keine Nullpreisannahme |
| Währung | nicht am Produkt vorhanden; EUR nur als Sellerwährung aus anderen Preisen abgeleitet |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Leipzig, Germany vorhanden; DE daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B21`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-10-12T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_greta_night_market`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
The proof I pulled before the edition, with a slip in the registration you can see in the stall lights. I am not selling the proof. If you want the finished print, write and I will say when the next run is dry.
```

Beschreibung DE, unverändert:

```text
Der Probedruck, den ich vor der Auflage gezogen habe, mit einem Verrutschen im Passer, das man in den Lichtern der Stände sieht. Den Probedruck verkaufe ich nicht. Wenn du den fertigen Druck willst, schreib mir, dann sage ich, wann der nächste Lauf trocken ist.
```

### prd_maren_breakfast_bowl

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Speckled breakfast bowl |
| Name DE | Frühstücksschale, gesprenkelt |
| Anbieterinnen-ID / Name | `usr_maren` / Maren Keller (vorhanden) |
| Kategorie | Ceramics (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 42 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Graz, Austria vorhanden; AT daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B22`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-06-08T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_maren_breakfast_bowl`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A bowl for yoghurt or soup, thrown in the old laundry. The speckles are iron in the clay, not paint. It is a little heavy, which is what I want when the spoon hits the side in the morning.
```

Beschreibung DE, unverändert:

```text
Eine Schale für Joghurt oder Suppe, gedreht in der alten Waschküche. Die Sprenkel sind Eisen im Ton, keine Farbe. Sie ist etwas schwer. Genau das will ich, wenn der Löffel morgens an den Rand stößt.
```

### prd_maren_apricot

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Apricot preserve, 2026 |
| Name DE | Marillenmarmelade, 2026 |
| Anbieterinnen-ID / Name | `usr_maren` / Maren Keller (vorhanden) |
| Kategorie | Food & Preserve (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 9 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Graz, Austria vorhanden; AT daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B23`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-07-28T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_maren_apricot`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
From the trees along the Mur, cooked in small pans so the fruit stays in pieces. No pectin from a packet. A jar is 220 grams. Keep it cool after you open it. The rest of the batch is in the cellar.
```

Beschreibung DE, unverändert:

```text
Von den Bäumen an der Mur, in kleinen Kesseln gekocht, damit das Obst in Stücken bleibt. Kein Pektin aus der Packung. Ein Glas hat 220 Gramm. Nach dem Öffnen kühl stellen. Der Rest der Charge liegt im Keller.
```

### prd_maren_pouring_jug

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Pouring jug |
| Name DE | Ausgusskrug |
| Anbieterinnen-ID / Name | `usr_maren` / Maren Keller (vorhanden) |
| Kategorie | Ceramics (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | nicht vorhanden; keine Nullpreisannahme |
| Währung | nicht am Produkt vorhanden; EUR nur als Sellerwährung aus anderen Preisen abgeleitet |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Graz, Austria vorhanden; AT daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B24`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-08-16T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_maren_pouring_jug`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A jug with a lip that actually pours, which took me longer than the throwing. I keep these in the kitchen and let one go when someone asks, because the good ones get used here first.
```

Beschreibung DE, unverändert:

```text
Ein Krug mit einer Tülle, die wirklich gießt. Daran habe ich länger gesessen als am Drehen. Die guten stehen bei mir in der Küche, und ich gebe einen ab, wenn jemand fragt. Frag, ob gerade einer übrig ist.
```

### prd_maren_elderflower

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Elderflower syrup |
| Name DE | Holunderblütensirup |
| Anbieterinnen-ID / Name | `usr_maren` / Maren Keller (vorhanden) |
| Kategorie | Food & Preserve (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 11 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Graz, Austria vorhanden; AT daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B25`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-06-01T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_maren_elderflower`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Picked in June along the path behind the house, steeped the same day. The syrup is pale and smells like the flowers, not like sweets. A spoon in cold water is enough. The bottle is 250 millilitres.
```

Beschreibung DE, unverändert:

```text
Im Juni am Weg hinter dem Haus gepflückt und am selben Tag angesetzt. Der Sirup ist blass und riecht nach den Blüten, nicht nach Süßigkeiten. Ein Löffel in kaltes Wasser reicht. Die Flasche hat 250 Milliliter.
```

### prd_elise_ash_comb

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Ash pocket comb |
| Name DE | Taschenkamm aus Esche |
| Anbieterinnen-ID / Name | `usr_elise` / Elise Brunner (vorhanden) |
| Kategorie | Wood (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 28 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Bern, Switzerland vorhanden; CH daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B26`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-04-22T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_elise_ash_comb`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A comb cut from an ash offcut the joinery would have burned. The teeth are wide enough for hair that tangles. I oil it with the same wax I use for the tins. Keep it dry.
```

Beschreibung DE, unverändert:

```text
Ein Kamm aus einem Eschenrest, den die Schreinerei verheizt hätte. Die Zinken sind weit genug für Haar, das sich verheddert. Ich öle ihn mit demselben Wachs wie die Dosen. Halt ihn trocken.
```

### prd_elise_hand_balm

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Beeswax hand balm |
| Name DE | Handbalsam aus Bienenwachs |
| Anbieterinnen-ID / Name | `usr_elise` / Elise Brunner (vorhanden) |
| Kategorie | Care & Beauty (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 14 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Bern, Switzerland vorhanden; CH daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B27`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-08-30T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_elise_hand_balm`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Wax from my brother's hives above Bern, with a little oil so it melts into the skin and does not sit on it. The tin is labelled with the hive and the month. This one is August, from the hive by the pear tree.
```

Beschreibung DE, unverändert:

```text
Wachs von den Völkern meines Bruders oberhalb von Bern, mit etwas Öl, damit es in die Haut zieht und nicht darauf liegen bleibt. Auf der Dose stehen Bienenstock und Monat. Diese ist August, vom Volk am Birnbaum.
```

### prd_elise_oak_box

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Oak salt box |
| Name DE | Salzdose aus Eiche |
| Anbieterinnen-ID / Name | `usr_elise` / Elise Brunner (vorhanden) |
| Kategorie | Wood (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | nicht vorhanden; keine Nullpreisannahme |
| Währung | nicht am Produkt vorhanden; EUR nur als Sellerwährung aus anderen Preisen abgeleitet |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Bern, Switzerland vorhanden; CH daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B28`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-09-08T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_elise_oak_box`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
A box with a sliding lid, for salt by the stove. I make them when a board is too short for anything else. The fit of the lid is the part that takes the time. Say whether it should hold a week of salt or a month.
```

Beschreibung DE, unverändert:

```text
Eine Dose mit Schiebedeckel, für Salz am Herd. Ich mache sie, wenn ein Brett für alles andere zu kurz ist. Der Sitz des Deckels ist der Teil, der Zeit braucht. Sag, ob sie Salz für eine Woche oder einen Monat fassen soll.
```

### prd_elise_linden_buttons

| Feld | Bestand / Einordnung |
| --- | --- |
| Name EN | Linden buttons, set of six |
| Name DE | Lindenknöpfe, sechs Stück |
| Anbieterinnen-ID / Name | `usr_elise` / Elise Brunner (vorhanden) |
| Kategorie | Wood (vorhandener Mock-Schlüssel, keine Mercur-ID) |
| Preis | 22 EUR (vorhanden, Hauptwährungseinheiten) |
| Währung | EUR (vorhanden) |
| Bestand | nicht vorhanden, keine Defaultmenge |
| Länderinformation | Profilort Bern, Switzerland vorhanden; CH daraus abgeleitet; Produkt-/Versandland unbekannt |
| Bildverwendungen | `B29`; Quellen vollständig in Abschnitt 17 |
| Weiteres Attribut | createdAt `2026-10-02T08:00:00.000Z` (vorhandene Quellzeit, kein zu überschreibender Mercur-Zeitstempel) |
| Zielschlüssel, Vorschlag | Product external_id `sisterhood:mock:v1:prd_elise_linden_buttons`; neue Variante/Offer nur nach freigegebenem Mapping |

Beschreibung EN, unverändert:

```text
Six buttons from linden, with two holes and a slight dome. I cut them for a mender nearby who wanted wood that would not scratch a press. They are light. Sew them with a strong thread.
```

Beschreibung DE, unverändert:

```text
Sechs Knöpfe aus Linde, mit zwei Löchern und einer leichten Wölbung. Ich habe sie für eine Änderin in der Nachbarschaft geschnitten, die Holz wollte, das eine Presse nicht verkratzt. Sie sind leicht. Näh sie mit einem festen Faden.
```

## 17. Alle 29 Bildverwendungen

Jede Zeile bezeichnet eine Verwendung, nicht automatisch eine eindeutige Datei. Bei freigegebener Wiederverwendung genügt eine Datei je eindeutiger Quelle. Momentan keine Download-/Uploadfreigabe; Einzelbildprüfung bei jeder Quelle offen.

| Referenz | eindeutige Quelle | Produkt-ID | Position | vorhandene URL | Medien-/Rechtestatus |
| --- | --- | --- | ---: | --- | --- |
| B01 | U01 | `prd_amara_indigo_cloth` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B02 | U02 | `prd_amara_indigo_cloth` | 2 | [bestehende Quelle](https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B03 | U03 | `prd_amara_marigold_napkins` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B04 | U04 | `prd_amara_brass_collar` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B05 | U05 | `prd_amara_sisal_basket` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1606923829579-0cb981a83e2e?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B06 | U06 | `prd_wanjiru_serving_bowl` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1493106641515-6b5631de4bb9?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B07 | U07 | `prd_wanjiru_tea_cups` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B08 | U08 | `prd_wanjiru_water_jar` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B09 | U09 | `prd_wanjiru_soap_dish` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1565191999001-551c187427bb?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B10 | U10 | `prd_achieng_cowrie_cuffs` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B11 | U11 | `prd_achieng_mangrove_ring` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B12 | U12 | `prd_achieng_jasmine_oil` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B13 | U13 | `prd_achieng_waist_beads` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B14 | U14 | `prd_njeri_olive_spoons` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B15 | U15 | `prd_njeri_cypress_board` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B16 | U16 | `prd_njeri_low_stool` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1611486212557-88be5ff6f941?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B17 | U17 | `prd_njeri_sisal_tray` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B18 | U18 | `prd_greta_canal_linocut` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B19 | U19 | `prd_greta_plant_cards` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B20 | U20 | `prd_greta_thistle_towel` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1620799140188-3b2a02fd9a77?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B21 | U21 | `prd_greta_night_market` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B22 | U22 | `prd_maren_breakfast_bowl` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B23 | U23 | `prd_maren_apricot` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1471943311424-646960669fbc?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B24 | U24 | `prd_maren_pouring_jug` | 1 | [bestehende Quelle](https://images.pexels.com/photos/5705491/pexels-photo-5705491.jpeg?auto=compress&cs=tinysrgb&w=1200) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B25 | U25 | `prd_maren_elderflower` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B26 | U26 | `prd_elise_ash_comb` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B27 | U27 | `prd_elise_hand_balm` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B28 | U28 | `prd_elise_oak_box` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1533090161767-e6ffed986c88?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |
| B29 | U16 | `prd_elise_linden_buttons` | 1 | [bestehende Quelle](https://images.unsplash.com/photo-1611486212557-88be5ff6f941?auto=format&fit=crop&w=1200&q=80) | technisch absolute HTTPS-Referenz; Einzelbildprüfung/Originaldatei offen |

## 18. Abschlusskontrolle

Erstellt wurde ausschließlich dieser Bericht. Alle 28 Produkte, 56 Titel,
56 Beschreibungen, 14 Profilbiografien und 29 Bildverwendungen sind gegen den
unveränderten Seed geprüft; keine Account-E-Mail oder Zugangsdaten exportiert.
Bei der Dokumentprüfung wurden Kodierungsfehler im erzeugten Inventar korrigiert;
die Originaltexte aus der UTF-8-Quelldatei blieben vollständig erhalten.
Die Dokumentation hat UTF-8, LF und finalen Zeilenumbruch.

Die bereits vorhandenen 111 versionierten/nicht ignorierten Dateien jedes
Repositories wurden vor und nach der Aufgabe als gemeinsamer SHA-256-Fingerabdruck
verglichen (der neue Bericht ist beim Vergleich ausgenommen). Vorhandene
Frontend-Arbeiten und Backend-Dateien sind unverändert. Der Backend-Arbeitsbaum
bleibt sauber, Frontend erhält lediglich diese zusätzliche unversionierte Datei.
`git diff --check` ohne Fehler; bestehende Git-Hinweise auf künftige CRLF-
Konvertierung betreffen die bereits geänderten Frontend-Dateien, nicht neue
funktionale Änderungen in diesem Schritt. Keine App-Tests/Builds wiederholt.

Dieser Bericht ist die prüfbare Grundlage für eine spätere separate Freigabe
von Importwerkzeug, fehlenden Demowerten, Medienübernahme und tatsächlicher
Datenübernahme. Noch keine Import- oder Neustartfreigabe daraus ableiten.
