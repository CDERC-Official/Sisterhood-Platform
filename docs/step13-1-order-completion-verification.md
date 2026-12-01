# Schritt 13.1 – Verifikation des lokalen Bestellabschlusses

Stand: 30.11.2026, Europe/Berlin. Abschluss: **18:50:52 MEZ**.
Grundlage ist die ausdrückliche Freigabe für genau eine lokale Testbestellung.

## Vorläufige Bewertung

**GO für die weitere interne, lokale Marketplace-Integration mit simuliertem
Payment und manuellen AT-Versandoptionen.** Der konkrete Multi-Seller-Kauf wurde
über den implementierten Nuxt-BFF und den Mercur-Standardworkflow abgeschlossen
und gegen Store-/Vendor-APIs sowie Read-only-Datenbankabfragen verifiziert.

**NO-GO für echten Handel oder öffentlichen Produktionsbetrieb.** Externes
Payment, echte Versandbuchung, dauerhafte Sessions und die vollständige visuelle
Abnahme sind damit nicht nachgewiesen. Insbesondere ist der direkte Medusa-
Store-Bestellzugriff gesondert abzusichern; die aktuelle Standardroute verwendet
die Kenntnis der Order-ID statt Customer-Authentifizierung. Der Nuxt-BFF lässt
keine frei gewählten Order-IDs zu und wurde auf Session-Isolation geprüft.

## 1. Erneute Prüfung vor dem Abschluss

Alle Voraussetzungen wurden unmittelbar vor dem einzigen Completion-Aufruf
erneut gelesen und durch Assertions geprüft. Bei einer Abweichung hätte das
Testskript vor dem Abschluss angehalten.

| Voraussetzung | Tatsächlich vor Abschluss |
| --- | --- |
| Backend | `/health`: HTTP 200, lokale API auf Port 9000 |
| Testcart | Noch offen, `completed_at=null`, isolierter lokaler Testmarker |
| Region/Währung | Österreich, EUR |
| Produkt A | Handgemachter Keramikbecher Sand, Amara, 1 Stück, 29,00 EUR |
| Produkt B | Leinenschal Salbei, Lena, 1 Stück, 39,00 EUR |
| Identitäten | Produkt-, Varianten-, Offer- und Seller-IDs gegen die freigegebenen Datensätze geprüft |
| Verfügbarkeit A/B | 11 / 14 Einheiten, jeweils lieferbar |
| Versand | Je Seller eine vorhandene AT-Option, `manual_manual`, je 4,90 EUR |
| Warenwert / Versand / Steuer / Gesamt | 68,00 / 9,80 / 0,00 / 77,80 EUR |
| Provision | Genau eine aktive Default-Rate, 10 %, keine zusätzlichen Regeln; Steuer und Versand ausgeschlossen |
| Payment | Eine vorhandene Session, `pp_system_default`, `pending`, Collection 77,80 EUR |
| Notifications | Ausschließlich Provider `local` registriert |
| Kontakt | Sisterhood Testperson, Fiktive Testgasse 13, 8010 Graz, AT; nicht zustellbare `.invalid`-E-Mail |

Liefer- und Rechnungsadresse sind identisch und fiktiv. Bestehende Produkte,
Seller, Offers, Versandoptionen und Währungen wurden nicht geändert.

Ausgangszustand: **2 bestehende Seller Orders, 1 bestehende Order Group,
3 Payment-Datensätze, 2 Commission Lines, 0 aktive Reservierungen,
2 bestehende Fulfillments, 0 Notifications.** Diese vorhandenen Bestellungen
und Fulfillments gehören nicht zur neuen Testbestellung.

## 2. Genau ein Abschluss über den Nuxt-BFF

Verwendet wurde der bereits vorbereitete offene Testcart aus Schritt 13.
Weil der damalige Testprozess beendet war, wurde seine In-Memory-Zuordnung
erst nach erneuter Prüfung der Identität, Kontaktangaben, Beträge, Revision
und vorhandenen Payment-Session kontrolliert im isolierten Testprozess
wiederhergestellt. Es wurde kein weiterer Warenkorb für diesen Kauf erzeugt
und keine Payment-Session neu initialisiert. Dies ist eine operative
Testvorbereitung, keine persistente Session-Funktion der Anwendung.

Die aktuelle Backend-/BFF-Implementierung entspricht dem gebauten Stand aus
Schritt 13. Die einzige festgestellte Abweichung der Checkout-Vue-Datei ist
Attribut-Einrückung; sie verändert das Verhalten nicht.

Die beiden privaten Completion-Konfigurationen waren ausschließlich im
Testprozess und ausschließlich für diesen Cart freigeschaltet. Keine `.env`
oder dauerhafte Konfiguration wurde dafür geändert.

Aufrufkette:

1. `POST /api/marketplace/checkout`, Aktion `complete`, aktuelle Revision.
2. Nuxt prüft eigene Session, Cart-Freigabe, Revision und Payment-Zustand.
3. Genau ein `POST /store/carts/{id}/complete` ohne automatischen Retry.
4. Mercur führt `completeCartWithSplitOrdersWorkflow` aus.
5. BFF validiert die `order_group`-Antwort und liest tatsächliche Seller-Order-
   Summen über feste `GET /store/orders/{id}`-Aufrufe.

Ergebnis: HTTP 200, `phase=completed`, Order Group
**`<LOCAL_ORDER_GROUP>`**, Seller-Bestellreferenzen **3** und **4**.

Die konkrete lokale Order-Group-ID wurde vor der Git-Sicherung in Schritt 16
aus dem versionierten Bericht entfernt. Der private Nachweis bleibt im ignorierten
lokalen Testjournal; keine Session- oder Zugriffsfähigkeit wird veröffentlicht.

Ein operatives Einmal-Journal wurde vor dem Aufruf geschrieben. Es verhindert
eine versehentliche Wiederholung des Testskripts. Der beobachtete Zähler für
Upstream-Completion-Aufrufe beträgt **exakt 1**.

Die temporäre Completion-Freigabe wurde danach wieder geschlossen. Die lokale
Prüfvorschau läuft auf `127.0.0.1:3104` mit dem bestätigten Zustand. Ein
einmaliger lokaler Review-Einstieg übergab dem Browser die eigene Testsession
per HttpOnly-Cookie, ohne Token in URL oder HTML. Diese Hilfe ist ausschließlich
Teil des ignorierten Testskripts, kein neuer Anwendungsendpunkt.

## 3. Erwartete und tatsächliche Ergebnisse

| Prüfpunkt | Erwartet | Tatsächlich | Bewertung |
| --- | --- | --- | --- |
| Neue Order Groups | 1 | 1; Gesamtbestand 1 → 2 | Bestanden |
| Neue Seller Orders | 2 | 2; Gesamtbestand 2 → 4 | Bestanden |
| Warenwert | 68,00 EUR | 68,00 EUR | Bestanden |
| Versand Amara / Lena | 4,90 / 4,90 EUR | 4,90 / 4,90 EUR | Bestanden |
| Steuer | 0,00 EUR | 0,00 EUR | Bestanden |
| Gesamt | 77,80 EUR | 77,80 EUR | Bestanden |
| Provision Amara | 2,90 EUR | Commission Line 2,90 EUR, Rate 10 | Bestanden |
| Provision Lena | 3,90 EUR | Commission Line 3,90 EUR, Rate 10 | Bestanden |
| Gesamtprovision | 6,80 EUR | 6,80 EUR | Bestanden |
| Versandprovision | Keine | Beide Lines haben keine `shipping_method_id` | Bestanden |
| Neue Payment-Datensätze | 1 simulierte Autorisierung | 3 → 4; neuer Payment 77,80 EUR, System-Provider | Bestanden, simuliert |
| Capture / Auszahlung | Keine | `captured_at=null`, kein Auszahlungsaufruf | Bestanden |
| Neue aktive Reservierungen | 2 × 1 Einheit | 0 → 2, den neuen Order-Positionen zugeordnet | Bestanden |
| Neue Fulfillments | 0 | Bestand unverändert 2 | Bestanden |
| Notifications | Nur lokal möglich | Provider `local`, Datensatzbestand bleibt 0 | Bestanden |

### Seller-Bestellungen und rechnerische Anteile

| Seller / Referenz | Produkt und Menge | Warenwert | Versand | Order-Gesamt | Provision | Anteil inkl. Versand |
| --- | --- | --- | --- | --- | --- | --- |
| Amara / 3 | Keramikbecher Sand × 1 | 29,00 EUR | 4,90 EUR | 33,90 EUR | 2,90 EUR | 31,00 EUR |
| Lena / 4 | Leinenschal Salbei × 1 | 39,00 EUR | 4,90 EUR | 43,90 EUR | 3,90 EUR | 40,00 EUR |
| Gesamt | 2 Positionen | 68,00 EUR | 9,80 EUR | 77,80 EUR | 6,80 EUR | 71,00 EUR |

Produkt- und Varianten-IDs der Order-Positionen wurden gegen die freigegebenen
Offers geprüft; die Seller-Verknüpfungen stimmen. Beide Orders sind `pending`,
Payment-Status jeweils `authorized`, Fulfillment-Status `not_fulfilled`.

Die Seller-Anteile sind aus den tatsächlichen Order-Summen und Commission Lines
abgeleitet, vor weiteren Gebühren. Es sind **keine ausgezahlten Beträge** und
kein Nachweis eines produktiven Payout-Ledgers. Die 10 % bleiben eine bestehende
PoC-Testkonfiguration, kein endgültiges Geschäftsmodell.

### Bestand

| Produkt | Physisch vorher → nachher | Reserviert vorher → nachher | Verfügbar vorher → nachher |
| --- | --- | --- | --- |
| Keramikbecher Sand | 11 → 11 | 0 → 1 | 11 → 10 |
| Leinenschal Salbei | 14 → 14 | 0 → 1 | 14 → 13 |

Die zwei Reservierungen zeigen auf genau die neuen Order-Line-Items und die
richtigen Inventory Items/Lagerorte. Die Store-Offers liefern anschließend
10 beziehungsweise 13 verfügbare Einheiten. Es wurde weder erfüllt noch
versandt; `fulfilled_quantity=0` und `shipped_quantity=0` für beide Positionen.

## 4. Payment- und Shipping-Bewertung

**Payment:** Der tatsächliche lokale Workflow hat die vorbereitete Session
autorisiert und einen Payment-Datensatz über 77,80 EUR angelegt. Beide Orders
referenzieren vor Capture die gemeinsame Cart-Payment-Collection. Es wurde
kein echter Zahlungsdienst angesprochen, kein Capture ausgelöst und nichts
ausgezahlt. Das ist ein erfolgreicher Test des Integrations- und System-
Provider-Workflows, kein Nachweis einer extern abgewickelten Zahlung.

**Shipping:** Vorhandene manuelle Optionen, Seller-Zuordnung und Backend-Summen
wurden erfolgreich in zwei Orders übernommen. Dies belegt die Integration der
Versandmethoden und -kosten. Carrier-Anbindung, Label, Versandbuchung, Tracking
und tatsächliche internationale Zustellung sind nicht getestet.

**Splitting/Commission:** Mercur hat die Order Group, zwei Seller Orders,
zwei Provisionszeilen und die Reservierungen erstellt. Keine eigene Split-
oder Provisionsberechnung und keine direkte Datenbankschreiboperation durch
das Testskript. SQL-Prüfungen liefen in `BEGIN READ ONLY`-Transaktionen.

## 5. Zugriffsschutz und doppelte Ausführung

Tatsächlich geprüft:

- Wiederholung derselben BFF-Completion-Anfrage nach Erfolg liefert dieselbe
  Bestätigung. Der Upstream-Zähler bleibt 1; abschließend weiterhin 4 Orders
  und 2 Order Groups insgesamt. Keine zweite Bestellung entstand.
- Ohne Cookie ist die Bestätigung leer. Ein erfundenes Session-Cookie und ein
  fremder Order-Parameter verschaffen keinen Zugriff auf Bestelldaten.
- Die Bestellbestätigung wird in DE und EN mit echten Order-Summen gerendert.
  Keine Publishable Keys, Backend-Cart-IDs oder Auth-Token werden ausgegeben.
- Seller-Testanmeldungen verwendeten vorhandene lokale Testkonten. Tokens
  blieben im Arbeitsspeicher und wurden nicht protokolliert oder gespeichert.

| Portal-API-Prüfung | Amara | Lena |
| --- | --- | --- |
| Eigene Order in `GET /vendor/orders` | Referenz 3 vorhanden | Referenz 4 vorhanden |
| Fremde neue Order in eigener Liste | Nicht vorhanden | Nicht vorhanden |
| Eigene Order-Details | HTTP 200, korrekte Summe | HTTP 200, korrekte Summe |
| Fremde Order-Details | HTTP 404 | HTTP 404 |
| Fremde Seller-ID als `x-seller-id` | HTTP 403 | HTTP 403 |

Die Portal-APIs weisen damit die Seller-Isolation für diesen Test nach.
Das ist getrennt von der noch ausstehenden visuellen Prüfung der Dashboard-
Darstellung. Der direkte, absichtlich nicht kundenauthentifizierte Medusa-
Store-Order-Endpunkt bleibt eine Grenze für einen späteren öffentlichen Betrieb.

Netzwerkfehler während Completion, HTTP-200-Payment-Fehler und falsche Order-
Group-Zuordnung wurden hier **nicht künstlich im echten Abschluss provoziert**,
um keinen unklaren zweiten Kauf zu erzeugen. Diese Fehlerpfade sind durch die
synthetischen Tests aus Schritt 13 abgedeckt. Dessen letzter Unit-Lauf umfasste
114 erfolgreiche Tests; Lint, Typecheck und Build waren erfolgreich. In Schritt
13.1 wurde kein Anwendungscode geändert und kein erneuter Build benötigt.

## 6. Browser-Abnahme und Screenshots

Die deutsche Nuxt-Bestellbestätigung wurde im echten Chrome geöffnet. Der
Accessibility-Baum zeigte beide Seller-Referenzen, Status „Autorisiert“, die
Summen 33,90 / 43,90 EUR und den Gesamtbetrag 77,80 EUR. DE-/EN-SSR ist zusätzlich
automatisiert geprüft.

Der Browser-Zugriffshost ist nicht verfügbar; der native Chrome-Zugriff war
teilweise möglich. Bei Screenshot-Aufnahme überlagerte eine andere aktive
Anwendung das Browserfenster. Die Aufnahme ist deshalb kein verwertbarer
Sisterhood-Nachweis und wurde **nicht als Dokumentationsdatei gespeichert**.
Keine überlagerte Aufnahme mit Inhalten anderer Anwendungen wird für Doris'
Finanzierungskonzept verwendet. Es liegen aus diesem Schritt keine freigegebenen
Screenshot-Dateien vor.

Noch manuell zu prüfen beziehungsweise aufzunehmen:

1. Saubere Browseransicht der bestehenden Bestätigung in DE und EN; Reload und
   Sprachwechsel, Desktop/Mobile und Tastatur. Keine neue Bestellung auslösen.
2. Beide Produktdetailseiten mit Varianten-/Offer-Zuordnung und Bild-Fallbacks.
3. Künftige kontrollierte visuelle Vorführung von Warenkorb, Kontaktadresse,
   Seller-Versandwahl und simulierter Zahlung. Nicht den abgeschlossenen Cart
   zurücksetzen und nicht ohne weitere Freigabe einen zweiten Kauf erzeugen.
4. Admin-Dashboard: bestehende neue Order Group und Referenzen 3/4 nur lesen.
5. Seller-Dashboard: als Amara Referenz 3 und als Lena Referenz 4 nur lesen;
   die API-Isolation ist bereits nachgewiesen. Keine Annahme-, Fulfillment-,
   Capture-, Storno-, Auszahlungs- oder Versandaktion ausführen.
6. Screenshots nur vom relevanten Inhalt ohne Loginformular, DevTools, Cookies,
   Token, Session-IDs oder andere Anwendungen speichern. Die tatsächlich
   integrierten, simulierten und noch offenen Funktionen klar beschriften.

Ein vollständig durchgeklickter visueller Checkout vom Produkt bis zum Abschluss
ist hier nicht behauptet: Der Abschluss erfolgte kontrolliert über den realen
Nuxt-BFF, anschließend wurde die Browser-Bestätigung geprüft.

## 7. Grenzen, Nachweise und Git

Weiterhin offen: persistente Session-/Gastbestellzuordnung, Recovery nach
Serverneustart oder unklarem Abschluss, Mehrprozess-/Serverless-Betrieb,
vollständige visuelle Abnahme, externer Payment-Sandbox-Test und internationale
Shipping-Provider. Das Backend bleibt lokal; keine Produktionsreife wird behauptet.

Operative, ignorierte Nachweise unter `.cache/step13-1/`:
`before.json`, `after.json`, `completion-attempt.json`,
`completion-response.json`, `verification.json`, `seller-permissions.json`,
`checks.json`, `final-checks.json` und DE-/EN-SSR-HTML. Sie enthalten keine
gespeicherten Auth-Tokens oder Cookie-Werte. Die private In-Memory-Session der
Prüfvorschau bleibt nur für die Laufzeit des Prozesses erhalten. Das
Einmal-Journal darf nicht als Aufforderung zu einem weiteren Abschluss entfernt
oder umgangen werden.

Neu im Repository ist ausschließlich dieser Bericht. Alle vorherigen lokalen
Frontend-Arbeiten bleiben erhalten; Branch `feature/mercur-integration`.
Backend: `feature/sisterhood-demo-data-import`, nur die bereits vorhandenen
unversionierten Importskripte/-tests; keine neue Quellcodeänderung.

Keine neue Dependency, kein Branch-Wechsel, Commit, Push, Deployment,
Pilotimport, Seed, Migration, Stammdatenänderung, Provideraktivierung,
Versand-/Währungskonfigurationsänderung oder Löschung. Keine echte Zahlung,
Auszahlung, externe E-Mail, Label- oder Versandbuchung. Die Testbestellung und
ihre Reservierungen bleiben bewusst bestehen.
