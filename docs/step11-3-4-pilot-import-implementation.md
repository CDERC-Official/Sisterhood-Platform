# Schritt 11.3.4 – Kontrollierter Demo-Import: Implementierung und Dry Run

Stand: 30.11.2026, Europe/Berlin. **Kein tatsächlicher Import freigegeben oder
ausgeführt.** Implementiert ist eine bewusst begrenzte Operationslösung für
einen Seller und zwei unveröffentlichte Masterprodukte. Offers, Bestände,
Preisänderungen, Medienuploads, Übersetzungen und Veröffentlichung sind keine
ausführbaren Stufen dieser Version.

## Ergebnis und Git-Basis

Backend vor Beginn: sauber auf `main`, HEAD `b7871d8`; der vorgesehene Branch
existierte nicht. Nach Prüfung wurde der ausdrücklich freigegebene Branch
`feature/sisterhood-demo-data-import` neu erstellt und ausgecheckt. Der erste
Versuch scheiterte an Schreibrechten auf `.git`; mit genehmigtem Zugriff wurde
derselbe Branchbefehl erfolgreich ausgeführt. Keine bestehenden Branches
überschrieben, keine Implementierung auf `main` vorgenommen.

Frontend weiterhin `feature/mercur-integration`, HEAD `1ce4ca1`; bestehende fünf
versionierte Änderungen und 16 unversionierte Dateien aus den vorherigen
Schritten bleiben erhalten. Hier kommt ausschließlich dieser Bericht hinzu.
Keine funktionale Nuxt-Änderung, kein neuer Frontend-Build und kein Neustart.

Grundlagen: AGENTS beider Projekte, bestehende Integrationsberichte 11.3.2/11.3.3,
API-Guide, installierte Mercur-2.4.1-/Medusa-2.22.3-Dokumentation und tatsächliche
Validator-/Routen-/Workflowimplementierungen. Der unveränderte gesperrte Seed
unter `backend/packages/api/src/scripts/seed.ts` wird weder importiert noch aktiviert.

## Pilot und erhaltene Quelldaten

| Gegenstand | Konkrete Auswahl |
| --- | --- |
| Pilotkennung | `wanjiru-ceramics-v1` |
| Maker-ID | `usr_wanjiru` |
| Name / bestehender Profilort | Wanjiru Mwangi / Kisumu, Kenya |
| Produkt 1 | `prd_wanjiru_serving_bowl` – Lake shore serving bowl / Servierschale vom Seeufer |
| Preis 1 | 3200 KES, unveränderte Hauptwährungseinheiten |
| Produkt 2 | `prd_wanjiru_tea_cups` – Four tea cups / Vier Teeschalen |
| Preis 2 | 4100 KES, unveränderte Hauptwährungseinheiten |
| Kategorie | Ceramics / Keramik; stabiler Handle-Vorschlag `ceramics` |
| Bilder | Vorhandene Referenzen erhalten, keine Freigabe und keine Übernahme |
| Bestand | Unbekannt; zehn Stück je Produkt nur synthetischer, unkonfigurierter Vorschlag |

Beide Artikel haben einen positiven vorhandenen KES-Preis, eindeutige IDs,
vollständige Titel/Beschreibungen DE/EN und eine eindeutige bestehende Kategorie.
Wanjiru vermeidet insbesondere die nicht belegte Verbindung zwischen Mock-Amara
und vorhandener EUR-PoC-Amara. Auch Wanjiru wird nicht über Namen mit vorhandenen
Konten zusammengeführt. Namens-/Handlekollisionen blockieren den Plan.

Die Quelle bleibt der vertrauenswürdige lokale Frontend-Seed im gemeinsamen
Workspace. Keine Datenkopie als zweites Seed-Modell im Backend. Der Loader liest
28 Produkte, sieben Maker und die vorhandenen acht Kategorienübersetzungen,
gibt aber ausschließlich erlaubte öffentliche Demo-Felder weiter. User-E-Mails,
Passwörter, Authdaten, Community und Browser-`localStorage` werden nicht exportiert.
Alle Quelltexte, Preise, Bildreferenzen und ursprünglichen Orte bleiben erhalten.
Die Ausführung ist fest auf die obige Pilotkennung und zwei Produkt-IDs begrenzt;
`--all` und fremde Piloten werden abgelehnt. Eine spätere Erweiterung braucht
bewusste Code-/Umfangsfreigabe.

## Dateien und technische Architektur

Backend-Repository `Sisterhood-PoC-Medusa-Mercur`:

- `scripts/demo-import/source.mjs`: Quelldatenvalidierung, Taxonomie,
  Pilotselektion, erlaubte Projektion, Quellschlüssel und SHA-256-Fingerabdrücke.
- `scripts/demo-import/plan.mjs`: reine Planung, ID-Mapping, Kollisionen,
  Blocker, sichere Create-Bodies und Apply-Bestätigung.
- `scripts/demo-import/io.mjs`: fester lokaler HTTP-Client, vollständige
  begrenzte GET-Listen, erlaubte Projektion, geschütztes Journal und Prozesslock.
- `scripts/demo-import/cli.mjs`: Einstieg, private Prozesskonfiguration,
  Standard-Dry-Run und separat geschützter Draft-Apply/Resume.
- `tests/demo-import.test.js`: gezielte Bun-Tests.
- `tests/helpers/demo-import-fixtures.mjs`: synthetisches Backend und isolierte
  temporäre Journale. Kein Zugriff auf eine laufende Datenbank.

Das ist eine Operationslösung außerhalb des Nuxt-BFF und der Backend-API-Routen.
Kein neuer Endpoint, kein SDK, keine Abhängigkeit und keine Änderung am Mercur-Core.
Node 24 kann die vorhandene reine TypeScript-Datendatei lesen; die Backend-Tests
verwenden das vorhandene projektlokale Bun 1.3.11. Paketmanager/Lockfiles unverändert.

## Mapping und tatsächlich verwendete Standardfunktionen

| Entität | Stabile Identität / Verhalten |
| --- | --- |
| Kategorie | `sisterhood:mock:v1:category:ceramics`; Handle plus fachlich passender Name/Hierarchie prüfen; bestehende passende Kategorie nur wiederverwenden, nie überschreiben |
| Seller | `sisterhood:mock:v1:seller:usr_wanjiru` in `external_id` und kleinem Provenienzmarker; keine Name-/E-Mail-Zusammenführung |
| Product | `sisterhood:mock:v1:product:<Mock-ID>`; expliziter Handle, `status=draft`, Seller-Selling-Eligibility, Kategorien |
| Default Variant | eigener Quellschlüssel und deterministische SKU; tatsächliche Varianten-ID über das Produkt nachprüfen; „Default“ ist technische Ableitung, keine erfundene Größe/Farbe |
| Offer / Price / Inventory | eigene vorgesehene Quellschlüssel im Bericht; in dieser Version ausschließlich geplant, keine schreibenden Routen dafür |
| Bilder / Thumbnail | Referenzen und stabile Bildquellenschlüssel im Bericht; Create-Payload enthält keine Bilder und `thumbnail=null` |

Provenienzmarker enthält nur Schema und Quellschlüssel, keine Zugangsdaten oder
private Profile. Der Pilot-Hash bindet auch das validierte Gesamtinventar.
Der Plan-Hash bindet Zielzustand, Region und private Kontaktkonfiguration, ohne
Kontaktwerte oder einen separaten Kontakt-Hash im Bericht/Journal offenzulegen.

Ausführbare Standardwege nach späterer Freigabe:

1. `POST /admin/product-categories` → Mercur
   `createProductCategoryWithImagesWorkflow`, ausdrücklich ohne Medien. Neue
   Kategorie bleibt zunächst inaktiv und nicht intern. EN-Name wird verwendet;
   DE-Name bleibt vollständig in der Quelle/Planung erhalten.
2. `POST /admin/sellers` → `createSellersWorkflow`, explizit KES und die zu
   bestätigende KES-Region; Status `pending_approval`, keine Adress-/Logo-/Bankdaten.
   **Der Standardworkflow erzeugt eine Member-Einladung und kann eine
   Benachrichtigung auslösen.** Das ist im erwarteten Ergebnis ausgewiesen und
   muss bei der späteren Freigabe des Sellerkontos mitgeprüft werden. Jetzt wurde
   keine Einladung und keine Nachricht erzeugt.
3. Zweimal `POST /admin/products` → Mercur `createProductsWorkflow`, jeweils
   Draft, eine Defaultvariante, Kategorie und explizite Seller-Eligibility.
   Kein Offer, kein Preis, kein Inventory, kein Sales-Channel-Schreibaufruf.

Defaultvariante und Produkteigenschaften wurden gegen die **tatsächlich
installierten** Create-Validatoren getestet. Dabei wurden keine Workflows
ausgeführt. Laufzeitverhalten der echten Mutationswege ist vor einer späteren
Datenfreigabe noch nicht durch einen realen Import nachgewiesen.

Product, Variante, Offer und Seller behalten getrennte IDs. Die historische
Kategorie- und Bild-Logik des Frontends wird nicht als Backend-Datenmapping
missbraucht. Die vier vorhandenen Produkte werden ausschließlich über ihre
bekannten IDs als lokale Ziel-Baseline geprüft; es existieren keine Update- oder
Löschoperationen für sie. Dieser Zielschutz ist bewusst an den aktuellen PoC
gebunden; andere Testumgebungen brauchen eine überprüfte neue Ziel-Baseline.

## Private Konfiguration

Die CLI liest keine Backend-Passwortdatei und führt keinen Login aus. Insbesondere
kein `POST /auth/...` in einem vermeintlich schreibfreien Dry Run.

| Prozessvariable | Zweck / Standard |
| --- | --- |
| `SISTERHOOD_IMPORT_BASE_URL` | Nur lokales HTTP-Origin auf Port 9000; Standard `http://127.0.0.1:9000` |
| `SISTERHOOD_IMPORT_PUBLISHABLE_KEY` | Store-GET; alternativ intern vorhandene ignorierte `.cache/step6/publishable-api-key.json` lesen, ohne Ausgabe |
| `SISTERHOOD_IMPORT_ADMIN_TOKEN` | Bereits bereitgestellte Admin-Sitzung für GET-Inventar und später Create; kein automatischer Login |
| `SISTERHOOD_IMPORT_CONTACT_EMAIL` | Separat genehmigte Testkontaktadresse des neuen Sellers; kein Seed-Accountimport |
| `SISTERHOOD_IMPORT_MEMBER_EMAIL` | Separat genehmigter Einladungsadressat; nicht aus dem Mock-Login ableiten |
| `SISTERHOOD_IMPORT_REGION_ID` | Explizite vorhandene Region mit KES; keine automatische Anlage |
| `SISTERHOOD_IMPORT_DEMO_STOCK` | Optional explizite synthetische Menge; Standard unbekannt, Vorschlag 10 nur im Bericht; kein Inventory-Schreibpfad |
| `SISTERHOOD_IMPORT_ALLOW_APPLY` | Zweite Apply-Sperre; nur explizit `pilot-drafts-v1` öffnet zusammen mit aktuellem Plan-Hash die Prüfung |

Werte ausschließlich in einer privaten Prozessumgebung bereitstellen; keine
Token, Passwörter oder Kontakte in Git, Befehlsausgabe, Chat oder Journal kopieren.
Ein gültiger Admin-Token allein ist noch keine Apply-Freigabe. Eine abgelaufene
Sitzung blockiert die verifizierte Zielprüfung statt eine neue Anmeldung auszulösen.

## Befehle – Dry Run

Aus dem Backend-Repository, ohne Installationsschritt:

```powershell
node .\scripts\demo-import\cli.mjs
# Optional denselben Plan zusätzlich lokal und Git-ignoriert speichern:
node .\scripts\demo-import\cli.mjs --dry-run --report
```

Ohne Modusflag gilt Dry Run. Der Transport ist dann unabhängig vom Plan auf
GET beschränkt. Die Berichtsausgabe enthält Quelle, Quellschlüssel, geplante
Entitäten, bekannte oder unverifizierte Ziel-IDs, Konflikte, Preise, Kategorien,
Medien-/Länder-/Übersetzungsstatus, synthetischen Bestandsvorschlag, Blocker und
erwartete Ergebnisse. Private Kontaktkonfiguration erscheint nur als vorhanden/
fehlend. Ein Offline-/Authentifizierungsproblem erzeugt einen blockierten
Bericht, keine angenommene leere Datenbank.

Exitcode 0 bedeutet beim Dry Run **Bericht erzeugt**, nicht Importfreigabe.
`canApplyDrafts` und die Blockerliste sind maßgeblich. Ungültige Quelle/Argumente
oder ein unsicheres Journal führen zu Exitcode 1. Ein Dry Run schreibt kein
Importjournal; `--report` schreibt lediglich die lokale ignorierte
`.cache/step11-3-4-import/dry-run.json`.

## Tatsächlich ausgeführter Dry Run

Der finale Lauf wurde mit `--dry-run --report` ausgeführt. Die lokale API auf
9000 war dabei nicht erreichbar; die lesende Portprüfung fand keinen Listener.
Auch die Frontend-Live-Prüfung war zu diesem Zeitpunkt nicht erreichbar.
Es wurde kein Dienst gestartet/gestoppt. Die vollständige Zielinventarisierung
ist deshalb **ausstehend**, nicht als bestanden dargestellt.

| Ergebnis | Wert |
| --- | --- |
| Quelle validiert | 7 Maker, 28 Produkte, 8 Kategorien |
| Medieninventar | 29 Verwendungen / 28 eindeutige URLs |
| Ausführbarer Scope | nur Wanjiru und die beiden genannten Produkte |
| Aktuell verifizierte vorhandene Zielentitäten | unbekannt (`null`), kein angenommener Nullbestand |
| Kategorien/Seller/Produkte | vier unverifizierte Anlagekandidaten; keine Ausführung |
| Synthetischer Bestand | Vorschlag 10, konfigurierte Menge `null`, Schreiben aus |
| Apply möglich | `false` |
| Backend-Schreibaufrufe | 0 |
| Produkt-/Seller-/Offer-/Inventory-Anlagen | 0 |
| Importjournal | nicht angelegt |

Finale Blocker:

- `TARGET_INSPECTION_FAILED`
- `ADMIN_INVENTORY_NOT_VERIFIED`
- `TARGET_BASELINE_NOT_VERIFIED`
- `SELLER_CONTACT_CONFIGURATION_MISSING`
- `KES_STORE_CURRENCY_NOT_VERIFIED`
- `KES_REGION_CONFIGURATION_MISSING`

Die bislang bekannten vier PoC-Produkte und zwei Seller werden aus den
Vorberichten nicht zu einer heutigen Live-Verifikation umgedeutet. Auch eine
leere Konfliktliste beweist bei unverifiziertem Ziel keine Duplikatfreiheit.
Nach Bereitstellung der API und einer bestehenden Admin-Sitzung ist derselbe
GET-Dry-Run erneut auszuführen; dadurch entsteht ein neuer Plan-Hash.

Erwartetes Ergebnis eines später vollständig freigegebenen Draft-Piloten, wenn
keine Entitäten passend vorhanden sind: eine inaktive Kategorie, ein neues
pending Sellerkonto inklusive Member-Einladung, zwei Draft-Masterprodukte mit
zwei Defaultvarianten. Bereits passende Kategorien/Importerentitäten werden
verifiziert wiederverwendet. Immer null Offers, Bestands-, Preis- und Medien-
Schreibvorgänge sowie null Veröffentlichungen in dieser Stufe.

## KES, Preise und spätere Offer-/Inventory-Stufe

3200 KES und 4100 KES bleiben exakt erhalten. Keine Division/Multiplikation mit
100, keine EUR-Umetikettierung und kein Wechselkurs. Der spätere Offer-Preis
verwendet die Standard-Preisstruktur mit Offer-Scope, keine willkürliche Preisliste.
Das vollständige Quellinventar enthält auch EUR und sieben preislose Produkte;
fehlende Preise werden nicht als Nullpreis importiert.

Für Draft-Apply müssen Store-KES-Unterstützung, KES-Region und ihre Zuordnung
über authentifizierte GETs bestätigt sein. Der letzte bekannte lokale Zustand
hat DE/AT-Regionen mit EUR; heute konnte er nicht erneut geprüft werden. Das
globale Vorhandensein eines Währungscodes oder ein syntaktisch akzeptierter
Validatorwert beweist keine aktivierte Store-/Regionskonfiguration.
Keine Konfigurationsänderung wurde durchgeführt.

Der heutige Nuxt-BFF benutzt einen servergewählten Regionskontext. Eine KES-
Region allein garantiert keine gleichzeitige EUR-/KES-Preisanzeige. Vor Offers
und Veröffentlichung: Storewährungen, Region, Key/Sales Channel, Sellerregion,
Seller-Lagerort, Lager-/Channel-Verknüpfung und Versandprofil prüfen; Preis-
berechnung über Store API und BFF abnehmen. Falls KES zusätzliche Konfiguration
benötigt, erst Lösung und gesonderte Freigabe, keine automatische Änderung.

Zehn Stück sind ein vorgeschlagener **synthetischer Demo-Bestand**, keine reale
Lagerauskunft. Auch explizites Setzen der Prozessvariable aktiviert hier keinen
Bestandsimport. Eine zukünftige Offer-Stufe benötigt bestätigte positive Preise,
Inventory Item mit required_quantity, Stock Location, explizite Stock Levels,
manage_inventory/allow_backorder-Entscheidung und Versandprofil. Keine bestehenden
Levels überschreiben oder Mengen bei Wiederholung addieren. Verfügbarkeit
später unabhängig von der Quellmenge backendseitig prüfen.

## Kategorien, Bilder, Länder und Übersetzungen

Alle acht vorhandenen Sisterhood-Kategorien werden aus Originalschlüsseln und
DE-/EN-Locale-Dateien validiert. Nur im Pilot verwendete Kategorien sind
Anlagekandidaten. Mehrfachkategorien werden unterstützt. Fremde oder fachlich
widersprüchliche Kategorien werden nie überschrieben; Name/Handle/Hierarchie/
Sichtbarkeit prüfen, mehrdeutige Kandidaten blockieren. Technische Filter-/Ziel-
zuordnungen verwenden IDs beziehungsweise stabile Quellschlüssel, keine übersetzten
Anzeigenamen als Identität.

Die Bildreferenzen bleiben im Bericht, aber fehlen absichtlich in allen
Create-Payloads. Keine Downloads, Generierung oder Uploads. Es gibt keinen
Schalter, ungeklärte externe Quellen als freigegebene Medien zu übernehmen.
Der Gesamtbestand kennzeichnet die doppelte Quelle für Hocker und Lindenknöpfe;
Bildinhalt und Rechte bleiben getrennte offene Prüfungen. Der neutrale
Sisterhood-Platzhalter bleibt für spätere Live-Karten ohne freigegebene Bilder
vorgesehen. Drafts werden vorher nicht als neue öffentliche Karten versprochen.

Kisumu, Kenya bleibt unverändert als Quell-Profilort erhalten. Kein automatisches
Speichern als Geschäftsadresse, Versandland oder Herstellungsland. Pilotländer
GM/KE/ZA/TG bleiben Planung, keine geografische Neuzuordnung. Keine Country-
Erweiterung oder privaten Adressen in öffentlichen DTOs.

DE-/EN-Texte bleiben in validierter Quelle und Pilotbericht vollständig erhalten.
Draft-Create verwendet EN als Original, ohne beide Sprachen in ein Feld zu mischen.
DE und Kategorien-/Profilübersetzungen werden erst über separat freigegebene
Medusa-Standardtranslations übernommen. Keine eigene Übersetzungsdatenbank,
Featureaktivierung, Translation-Migration oder automatische Neuübersetzung.
Backend-Bilingualität ist durch die erste Draft-Stufe noch nicht hergestellt.
Spätere BFF-Locale- und Cachekey-Anbindung bleibt separater Scope.

## Apply-Sperren und zukünftiger konkreter Befehl

**Jetzt nicht ausführen.** Erst API, vollständigen GET-Plan, Kontakte,
KES-Konfiguration und Auswirkungen der Member-Einladung prüfen und den
tatsächlichen Draft-Pilot ausdrücklich freigeben. `--apply` allein scheitert
vor dem ersten Netzwerkaufruf.

Nach dieser späteren Freigabe und privat bereitgestellten Variablen:

```powershell
# 1. Neuen GET-Plan mit genau derselben privaten Konfiguration erzeugen:
node .\scripts\demo-import\cli.mjs --dry-run --report
$plan = Get-Content .\.cache\step11-3-4-import\dry-run.json -Raw | ConvertFrom-Json
if (-not $plan.canApplyDrafts) { throw 'Pilotimport blockiert; zuerst Bericht prüfen.' }

# 2. Erst nach ausdrücklicher Datenfreigabe, nicht in Schritt 11.3.4:
$env:SISTERHOOD_IMPORT_ALLOW_APPLY = 'pilot-drafts-v1'
try {
  node .\scripts\demo-import\cli.mjs --apply "--confirm=$($plan.planHash)"
} finally {
  Remove-Item Env:SISTERHOOD_IMPORT_ALLOW_APPLY -ErrorAction SilentlyContinue
}
```

Apply nimmt erneut einen GET-Snapshot auf, validiert den aktuellen Hash und
prüft vor jeder Anlage Ziel/Ownership/Journal. Geänderte Quelle, Kontakte,
Region oder Zielzustand erfordern erneute Prüfung und Bestätigung. Es gibt
keinen Force-Schalter, keine Upserts, kein ungeprüftes „weiter trotz Blockern“.
Ein Apply-Fehler kann nach Teilfortschritt auftreten; deshalb niemals ohne
Journalprüfung oder mit blind wiederholtem POST neu starten.

## Journal, Wiederaufnahme und Rückabwicklung

`.cache/step11-3-4-import/journal.json` entsteht nur bei Apply. Git-ignoriert,
fest im Backend-Workspace begrenzt, keine frei wählbaren Schreibpfade,
Symlink-/Pfadprüfung, 0600-Dateien/0700-Verzeichnis soweit vom Betriebssystem
unterstützt. Unter Windows gelten zusätzlich die geerbten Benutzer-ACLs; die
POSIX-Modusangaben sind kein Nachweis einer neu gesetzten Windows-DACL.
Keine Passwörter, Token, E-Mail-Adressen oder Request-Bodies im Journal.

Journal enthält Schema, Pilot, Sourcehash, Origin und je Operation nur
Entitätstyp, Quellschlüssel, pending/complete und bestätigte Ziel-ID. Ein
exklusiver Lock verhindert parallele lokale Apply-Läufe. Änderungen werden
über exklusives Tempfile, Sync und Rename gespeichert. Nach Absturz übrig
gebliebene Lock-/Tempdateien benötigen Prüfung; keine automatische Entfernung
fremder/staler Sperren und keine automatische Neuerstellung verlorener Ergebnisse.

Vor jedem POST wird pending dauerhaft geschrieben. Nach unklarer Antwort
bleibt der Intent erhalten. Neue GET-Prüfung erkennt genau eine kompatible
Importerentität am stabilen Schlüssel und kann sie übernehmen. Journallierte
IDs werden zusätzlich direkt abgefragt, um reine Listen-/Index-Caches nicht
als Existenzbeweis zu verwenden. Existiert bei unklarem Ausgang kein eindeutig
nachgewiesener Datensatz, blockiert automatische Wiederholung. Erst nach
Konsistenzprüfung und neuem bestätigten Plan fortsetzen. Kein Blind-Retry.

Rückabwicklung ist dokumentiert, aber absichtlich kein automatischer Delete-
Modus: Lauf stoppen, eigenes Journal prüfen, nur zugehörige neue Drafts/Seller/
Kategorien nach gesonderter Freigabe fachlich bereinigen. Gemeinsame Kategorien,
bestehende vier Produkte, Seller, Orders und reservierte Bestände nicht löschen
oder zurücksetzen. Die Workflowkompensation einer einzelnen API-Anlage ist
keine globale Transaktion über sämtliche Aufrufe. Kein pauschaler DB-Restore,
kein Reseed, keine Docker-/Volumeaktion.

## Sicherheit und Testergebnisse

- Feste lokale HTTP-Origin mit Port 9000; keine Credentials im Origin, keine
  Unterpfade/Queries/Redirects, keine externen Ziele. Bekannte vier öffentliche
  Produkt-IDs dienen als zusätzliche PoC-Ziel-Baseline.
- GET-Allowlist; POST nur für die drei Create-Collection-Routen und nur nach
  aktivem Apply-Transport. Keine PUT/PATCH/DELETE-, Auth-, Offer-, Inventory-,
  Payment-, Upload-, Freigabe- oder Publish-Routen.
- Private Bearer- und Publishable-Key-Header nach Route getrennt. Keine Browser-
  Cookies/Authorization-Übernahme und kein x-seller-id im Admin-Transport.
- Acht Sekunden je Anfrage, Abort, keine automatischen Retries; bereinigte
  Fehlercodes ohne Upstream-Bodies, Header oder Stacktraces.
- Vollständige Listen bis 100, count/offset/IDs geprüft; unvollständige Listen
  blockieren. Keine Pagination. Produktkapazität vor neuen Drafts prüfen.
- Aktuelle CLI-Ausführung nur im Dry Run. Sämtliche POSTs der Tests liefen
  ausschließlich gegen ein synthetisches In-Memory-Backend.

Aktuelle Prüfungen:

| Prüfung | Ergebnis |
| --- | --- |
| Neue Operations-Tests | 30 bestanden, einschließlich 8-Sekunden-Abbruch |
| Gesamte vorhandene schreibfreie Bun-Regressionssuite inklusive neuer Tests | 126 bestanden, 0 fehlgeschlagen; 243 Assertions |
| API-Typecheck `tsc --noEmit --incremental false --project backend/packages/api/tsconfig.json` | bestanden; keine API-TypeScript-Datei geändert |
| `node --check` für alle vier Operationsmodule | bestanden; Operationscode ist JavaScript, kein vorgetäuschter TS-Typecheck dieser Module |
| Installierte Mercur-Create-Validatoren | geplante Kategorie-/Seller-/Produkt-Bodies akzeptiert; keine Workflows ausgeführt |
| Tatsächlicher GET-Dry-Run | Bericht erstellt, Apply gesperrt; Zielprüfung wegen API-Ausfall offen |

Ein erster Vertragstest rief die Schemafactory nicht auf; nach Korrektur bestand
er. Ein erster breiter Regressionstest scheiterte an Sandbox-Dateilesesperren;
mit genehmigtem Lesezugriff bestand die vollständige Suite. Keine Abhängigkeiten
installiert und keine Datenbank für Tests beschrieben. Kein Backend-Build:
keine API-/Dashboardänderung, laufende Artefakte werden nicht überschrieben.

## Spätere visuelle Abnahme und nächste Freigabe

Zuerst API und Admin-GET-Inventar wieder verfügbar machen, fehlende private
Kontakt- und KES-Konfiguration klären und denselben Dry Run neu bewerten. Der
nächste Datenauftrag darf zunächst nur die hier dokumentierten Draft-Anlagen
freigeben, keine Offer-/Inventory-/Medien-/Publikationsstufe.

Der geprüfte Frontend-Build aus 11.3.2 liegt weiterhin separat unter
`Sisterhood-Platform/.cache/step11-3-2-qa/.output/`. Ihn erst nach ausdrücklicher
Start-/Neustartfreigabe gemäß 11.3.3 einzeln auf Mock 3100 und Live 3101 einsetzen;
vorher Portinhaber/Buildhash/alte Konfiguration und Rollback sichern. Backend und
Docker dabei nicht automatisch starten/stoppen. DE/EN, Desktop/Mobil,
Tastatur/Fokus, Konsole/Hydration, Filter/Reset und neutrale Medienfallbacks prüfen.
Neue Drafts sind dabei noch keine veröffentlichten Live-Angebote. Die fachliche
Bild-/Kategorienabnahme folgt erst nach autorisierter Datenpflege und Publikation.

Alle Änderungen bleiben uncommittiert und lokal. Keine Commits, Pushes oder
Deployments. Bestehende Frontend-Arbeiten und Backend-main bleiben erhalten.
