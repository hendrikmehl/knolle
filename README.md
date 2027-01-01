# Knolle

Wochenplan, Einkaufsliste und Kochmodus für deutsche Supermärkte. Postleitzahl, Märkte und Geschmack eingeben, Budget festlegen, fertig ist die Woche.

Knolle ist eine Web-App ohne Server und ohne Konto. Alle Daten stecken in der App, alle Eingaben bleiben auf dem Gerät.

## Starten

```bash
npm install
npm run dev        # Entwicklung
npm run build      # Daten prüfen, Typen prüfen, nach dist/ bauen
npm test           # Logik: Warenkorb, Allergene, Budget, Planer
npm run test:e2e   # kompletter Durchlauf im Browser (vorher bauen, braucht Playwright)
```

`dist/` ist eine statische Seite und läuft auf jedem Webspace, auch in einem Unterordner.

**GitHub Pages:** Unter *Settings → Pages* als Quelle „GitHub Actions“ wählen und unter *Settings → Secrets and variables → Actions → Variables* die Variable `PAGES` mit dem Wert `an` anlegen. Danach geht jeder Push auf `main` online. Auf dem Handy über „Zum Home-Bildschirm“ installieren, dann läuft die App auch ohne Netz.

## Datenbank oder LLM?

Die Rezepte kommen aus einer geprüften Datenbank, nicht aus einem LLM-Aufruf pro Nutzer.

| | Datenbank | LLM-Aufruf je Plan |
|---|---|---|
| Mengen und Garzeiten | einmal geprüft, immer gleich | jedes Mal neu, jedes Mal anders |
| Allergene | aus den Zutaten berechnet | nicht garantierbar |
| Preis und Packungen | exakt aus dem Katalog gerechnet | geraten |
| Tempo und Kosten | sofort, kostenlos, offline | Sekunden, Kosten je Plan |
| Auswahl | wächst nur, wenn jemand Rezepte ergänzt | praktisch unbegrenzt |

Ein LLM lohnt sich an einer anderen Stelle: als Autor für neue Entwürfe. Das Textformat unten ist dafür gemacht. Den Entwurf prüft `npm run daten`, danach kocht ihn ein Mensch nach.

## Rezepte

`daten/rezepte/*.txt`, ein Rezept sieht so aus (Mengen für 4 Portionen):

```
# Spaghetti Napoli
id: spaghetti-napoli
info: Die einfachste Tomatensauce der Welt, richtig gemacht.
zeit: 25
kueche: italienisch
kinder: ja
geraete: herd
- 500 g spaghetti
- 1 stk zwiebel | fein gewürfelt
1. Erster Schritt.
tipp: …
reste: …
```

Zutaten verweisen auf `daten/katalog.txt`. Daraus berechnet der Build Ernährungsform, Allergene, Schärfe, Nährwerte und Packungen. Er bricht ab, wenn eine Zutat im Katalog fehlt, eine Einheit nicht umrechenbar ist, ein Schritt länger dauert als die Gesamtzeit oder Foto oder Bildnachweis fehlen. Zutaten, die in keinem Schritt vorkommen, meldet er als Hinweis.

Neues Rezept: Text ergänzen, Foto als `public/rezepte/<id>.webp` (880 × 660) ablegen, Nachweis in `daten/bildnachweise.json` eintragen, `npm run daten`.

**Stand der Rezepte:** 112 Gerichte, von einer KI geschrieben und automatisch geprüft, aber noch nicht nachgekocht. Vor einer Veröffentlichung im Store sollte jemand sie testen.

## Preise

Preise sind **Schätzungen** auf Eigenmarken-Niveau, keine Live-Preise. Basis ist der Discounter-Preis in `daten/katalog.txt`. Er wurde mit rund 10.000 Kassenbon-Preisen aus Deutschland (Open Prices, Oktober 2025 bis Dezember 2026) abgeglichen; wo es für ein Produkt keinen vergleichbaren Beleg gibt, bleibt es eine freie Schätzung. `src/logik/ketten.ts` enthält je Kette einen Faktor für verpackte und frische Ware. Für deutsche Supermärkte gibt es keine freie Schnittstelle mit allen Regalpreisen. Wer eine Quelle hat, tauscht `preisIn` in `src/logik/ketten.ts` aus.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `daten/` | Katalog, Nährwerte, Eigenmarken, Rezepte, Bildnachweise (von Hand pflegbar) |
| `skripte/` | Prüfung und Bau der Daten, Browser-Durchlauf |
| `src/logik/` | Warenkorb, Planer, Ketten, Karte, Speicher, Tests |
| `src/seiten/` | Einrichtung, Plan, Einkauf, Rezepte, Kochen, Profil |
| `src/daten/` | erzeugte Daten, Märkte, Postleitzahlen |

Der Planer filtert erst hart (Allergene, Ernährung, Abneigungen, Geräte, Zeit, Schärfe). Dann sucht er die Woche mit dem besten Mix aus Geschmack, Abwechslung und echtem Packungspreis. Reste haltbarer Packungen zählen in die nächste Woche.

## In den App Store

Die App lässt sich mit [Capacitor](https://capacitorjs.com) verpacken (`webDir: dist`). Vorher klären: nachgekochte Rezepte, Impressum und Datenschutzerklärung, Verwendung der Marktnamen.

## Lizenzen der Daten

Siehe [LIZENZEN.md](LIZENZEN.md). Knolle steht in keiner Verbindung zu den genannten Supermärkten.
