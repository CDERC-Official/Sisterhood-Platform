# Schritt 12 – Live-Produktdetails und Multi-Seller-Warenkorb

Stand: 30.11.2026. Lokale Implementierung auf `feature/mercur-integration`.

## Ergebnis

Produktlinks im Live-Katalog führen auf die Live-Detailseite. Der Nuxt-BFF
verknüpft Produkt, Variante, Offer und Seller anhand ihrer Original-IDs.
Galerie und Bild-Fallback verwenden `CatalogProductImage`. Originaltexte werden
bei fehlenden Übersetzungen beibehalten. Der bisherige Mock-Detailcode liegt
unverändert in `app/components/products/MockProductDetail.vue`.

Der Warenkorb verwendet Mercurs `offer_id`, Backend-Preise und explizit
angeforderte Positionssummen. Hinzufügen, Mengenänderung, Entfernen und Reload
laufen ausschließlich über den BFF. Die Darstellung gruppiert nach Seller.
Warenzwischensumme (`item_subtotal`) wird von Versand und Gesamtbetrag getrennt.
Ein gleicher Variantenschlüssel mit unterschiedlichen Offers wird vorsorglich
abgewiesen, weil Medusa Positionen nach Variante zusammenführen kann.

## Sicherheitsgrenzen

Ein zufälliges HttpOnly-/SameSite-Strict-Cookie verweist auf eine serverseitige
Zuordnung zum neu angelegten lokalen Testwarenkorb. Backend-Warenkorb-IDs und
Publishable Key werden nicht in öffentliche DTOs übernommen. Mutationen prüfen
Origin und JSON-Content-Type. Keine Browser-Cookies oder Auth-Header werden an
Mercur weitergeleitet. Feste Routen, Timeouts, deaktivierte Retries/Redirects,
validierte DTOs und `Cache-Control: no-store` bleiben erhalten.

Die Zuordnung ist pro Prozess auf 24 Stunden und 1.000 Sessions begrenzt.
Ein Neustart verliert sie; mehrere Serverprozesse teilen sie nicht.
Das ist keine produktionsreife Session-Persistenz.

## Prüfungen und Abschluss in Schritt 13

- Reale Tests aus Schritt 12: vier Live-Details, zwei Seller, Offer-Zuordnung,
  Menge ändern, 97 EUR Warenzwischensumme, Reload und Entfernen.
- Fremde Positionen, ungültige Offers, manipulierte Warenkorb-IDs und fremde
  Origins wurden abgewiesen; Session-Isolation und private DTO-Grenzen geprüft.
- Mock-Katalog/-Details und Warenkorbhinweis wurden in DE/EN per SSR geprüft.
- Der ausstehende vollständige Unit-Lauf wurde zu Beginn von Schritt 13
  wiederholt: 103 Tests erfolgreich. `git diff --check` erfolgreich.
- Diff-Prüfung: Der große Detailseiten-Diff entspricht der Aufteilung in
  Mock-Komponente und Live-Wrapper. Vorhandene lokale Katalog-, Übersetzungs-
  und Konfigurationsarbeiten bleiben bestehen. Keine Dependency-/Lockfile-Änderung.

Die visuelle Browser-Abnahme bleibt offen: Der Nutzer beendete Computer Use
mit Escape. Desktop/Mobile, Tastaturbedienung, Browser-Hydration und die
interaktive Galerie wurden deshalb nicht abschließend abgenommen. SSR-Tests
ersetzen diese Abnahme nicht. Diese offene Prüfung blockiert Schritt 13 nicht.

Checkout und Bestellabschluss werden separat in
`docs/step13-checkout-shipping-payment.md` beschrieben.
