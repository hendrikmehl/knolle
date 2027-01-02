# Knolle

Wochenplan, Einkaufsliste und Kochmodus für deutsche Supermärkte. Postleitzahl, Märkte und Geschmack eingeben, Budget festlegen, fertig ist die Woche.

Mittag- und Abendessen werden getrennt geplant, jede Mahlzeit mit eigenen Tagen (`src/logik/mahl.ts`). Postleitzahl und Märkte darf man überspringen, dann rechnet Knolle mit Durchschnittspreisen.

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

### Ins Netz stellen

GitHub Pages, mit Passwort davor. Einmalig in den Einstellungen des Repos:

1. *Settings → Pages → Source*: „GitHub Actions“ wählen. Bei kostenlosen Konten muss das Repo dafür öffentlich sein.
2. *Settings → Secrets and variables → Actions → New repository secret*: Name `PASSWORT`, als Wert das Passwort (mindestens 10 Zeichen).
3. *Actions → Prüfen und auf GitHub Pages veröffentlichen → Run workflow*. Danach geht jeder Push auf `main` online.

Ohne das Secret wird nur geprüft und nichts hochgeladen. Soll die Seite offen sein, statt des Secrets die Variable `OFFEN` mit dem Wert `ja` anlegen.

`npm run tuer` verschlüsselt dafür das fertige Programm mit dem Passwort (`skripte/tuer.mjs`). Das hält Fremde von der Seite fern, versteckt aber nichts, was im Repo steht. Auf dem Handy über „Zum Home-Bildschirm“ installieren, dann läuft die App auch ohne Netz.

## Rezepte: Sammlung und Claude

Beides zusammen. Der Wochenplan kommt aus einer festen Sammlung mit **10.000 Gerichten**: 564 sind einzeln geschrieben, 9.436 entstehen aus einem Baukasten mit 48 Grundrezepten. Läuft Knolle als Artefakt in Claude, kommt „Gericht erfinden“ dazu.

| | Sammlung | Claude erfindet |
|---|---|---|
| Wofür | Wochenplan, Tauschen, Stöbern | ein Wunschgericht, Reste, eine Abwandlung |
| Tempo | sofort, auch ohne Netz | unter einer Minute, über das Claude-Konto der Person |
| Nährwerte, Allergene, Preis | aus den Zutaten berechnet | genauso: Claude darf nur Zutaten aus dem Katalog nehmen |
| Regeln für den Teller | der Build bricht ab, wenn ein Gericht sie verfehlt | dieselben Regeln, sonst wird einmal nachgebessert oder abgelehnt |

**Normales Essen zuerst.** Von Bolognese bis Kohlrouladen gehören die Klassiker dazu. Jede Portion muss satt machen (`REGELN` in `src/logik/teller.mjs`: mindestens 10 g Eiweiß, 350 bis 1.050 kcal). Besonders gesund wird der Plan erst, wenn jemand ein Ziel wählt, zum Beispiel „Viel Gemüse“.

**Erkennbar.** `daten/bekannt.txt` und `src/logik/baukasten/typisch.mjs` sagen, wie bekannt ein Gericht ist: 2 = hat einen Namen, den jeder kennt, 1 = normale Alltagsküche, 0 = eigene Kreation. Bis zur Mitte des Schiebereglers plant Knolle nur 1 und 2.

**Das Budget wird genutzt.** Der Planer zielt auf 93 % des Budgets und nimmt mit mehr Geld bessere Zutaten. Eine Obergrenze je Portion (`HOECHST_JE_PORTION` in `src/logik/planer.ts`) verhindert, dass er bei sehr hohen Budgets Geld verbrennt. „So günstig wie möglich“ schaltet das ab.

**Suche nach Zutaten.** Unter „Rezepte“ und beim Aussuchen für einen Tag lassen sich mehrere Zutaten eingeben (`src/logik/suche.ts`). Gezeigt werden Gerichte, die alle enthalten, sonst die mit den meisten Treffern. Welche Zutaten in den Baukasten-Gerichten stecken, steht gepackt in `src/daten/zutaten.json` und wird erst bei Bedarf geladen.

**Wie ausgefallen?** Jedes Gericht hat einen Wert von 1 (Nudeln mit Tomatensauce) bis 5 (Linsennudeln mit Hüttenkäse), siehe `src/logik/skala.mjs`. Der Schieberegler in der Einrichtung steht in der Mitte. Der Planer nimmt nur Gerichte in der Nähe des Reglers, solange davon genug da sind.

**Salat ist keine Hauptmahlzeit.** Salate und Bowls kommen nur in den Plan, wenn jemand „Bowls & Salate“ ausgewählt hat. Unter „Rezepte“ stehen sie immer.

**Ziele sind Grenzen.** „Viel Eiweiß“ heißt: nur Gerichte ab 40 g. Lässt das zusammen mit den übrigen Angaben zu wenig Auswahl, geht der Planer auf 35 g und sagt es (`ZIELWERTE` in `src/logik/planer.ts`).

**Vorlieben sind freiwillig.** In der Einrichtung ist „Nein, ich esse fast alles“ der Hauptweg. Wer mag, klappt auf und wählt Abneigungen, Sorten wie „Nudelgerichte“ (`src/logik/sorten.ts`), Kategorien oder Länderküchen.

**Kategorien halten, was sie versprechen.** Es gibt fünf davon (`ARTEN` in `src/logik/daten.ts`). Der Build prüft sie, und ein Test verlangt je Kategorie mindestens 12 verschiedene Gerichte, auch vegan, vegetarisch, ohne Gluten, ohne Milch und bis 30 Minuten.

| Kategorie | `art:` | Regel |
|---|---|---|
| Einfach & simpel | wird berechnet | höchstens 8 Zutaten ohne Öl, Salz und Grundgewürze, höchstens 30 Minuten Arbeit, höchstens 5 Schritte |
| Alles aus einem Topf | `topf` | ein Topf, eine Pfanne oder ein Blech, dazu höchstens Schüssel und Wasserkocher |
| Hausmannskost | `hausmannskost` | von Hand vergeben |
| Bowls & Salate | `bowl` | von Hand vergeben |
| Zum Vorkochen | `vorkochen` | hält laut `reste` mindestens 3 Tage, kein Fisch |

### Der Baukasten

In `src/logik/baukasten/` stehen 48 Grundrezepte (Gulasch, Lasagne, Risotto, Ofengemüse mit Fisch …). Jedes legt selbst fest, welches Gemüse, welches Eiweiß, welche Sauce und welche Beilage zusammenpassen. `teile.mjs` kennt für jede Zutat Menge, Schnitt, Garzeit und eigene Sätze für Schritte, Tipps und Erklärungen.

- Die id beschreibt das Gericht vollständig: `rahmpfanne_haehnchen_spitzkohl_rahm_pueree`. Daraus baut `baue()` Zutaten und Schritte. Gespeicherte Pläne überstehen deshalb auch, wenn sich die Auswahl ändert.
- `npm run daten` prüft jedes Gericht mit denselben Regeln wie ein geschriebenes und wählt genau so viele aus, dass es insgesamt 10.000 sind (`ZIEL` in `skripte/daten-bauen.mjs`, `max` je Grundrezept als Gewicht).
- In der App liegt nur ein Index mit Titel, Nährwerten und Filtern (`src/daten/baukasten.json`, gut 200 KB gepackt). Den Rest setzt `src/logik/sammlung.ts` beim Öffnen zusammen.

### Ein Rezept schreiben

`daten/rezepte/*.txt`, Mengen für 4 Portionen:

```
# Miso-Lachs mit Sesam-Spitzkohl und Vollkornreis
id: miso-lachs-spitzkohl
info: Ein Satz, der Lust macht.
zeit: 40
aktiv: 20
kueche: asiatisch
art: bowl, vorkochen
kinder: ja
geraete: herd, ofen
= Lachs
- 500 g lachs | in 4 Stücken
= Zum Würzen
- 1 tl salz
1. Erster Schritt.
anrichten: …
wissen: warum es klappt
tipp: …
reste: …

~ Miso-Tofu mit Sesam-Spitzkohl und Vollkornreis
id: miso-tofu-spitzkohl
tausch: lachs > 600 g tofu | in Scheiben
schritt 2: …
```

`art` ist freiwillig. Varianten erben sie, `art: keine` hebt sie auf. `geraete: keine` heißt: ohne Herd und Ofen.

`~` ist eine Variante: Sie übernimmt alles vom Gericht darüber und ändert nur, was dasteht (`tausch`, `ohne`, `dazu`, `wort`, `schritt`). Der Planer legt nie zwei Varianten desselben Gerichts in eine Woche.

Zutaten verweisen auf `daten/katalog.txt`. Daraus berechnet der Build Ernährungsform, Allergene, Saison, Nährwerte und Packungen. Er bricht unter anderem ab, wenn eine Zutat fehlt, eine Einheit nicht umrechenbar ist, ein Schritt länger dauert als die Gesamtzeit, ein Gerät nicht angegeben ist oder der Teller die Regeln verfehlt.

```bash
node skripte/pruefen.mjs    # prüfen, ohne zu schreiben, mit Nährwerten je Gericht
node skripte/deckung.mjs    # wie viele Gerichte gibt es für welche Kombination?
npm run daten               # prüfen und nach src/daten/ schreiben
```

**Stand der Rezepte:** von einer KI geschrieben oder aus deren Grundrezepten zusammengesetzt und automatisch geprüft, aber noch nicht nachgekocht. Vor einer Veröffentlichung im Store sollte jemand sie testen.

## Preise

Preise sind **Schätzungen** auf Eigenmarken-Niveau, keine Live-Preise. Basis ist der Discounter-Preis in `daten/katalog.txt`. Er wurde mit rund 10.000 Kassenbon-Preisen aus Deutschland (Open Prices, Oktober 2025 bis Dezember 2026) abgeglichen; wo es für ein Produkt keinen vergleichbaren Beleg gibt, bleibt es eine freie Schätzung. `src/logik/ketten.ts` enthält je Kette einen Faktor für verpackte und frische Ware. Für deutsche Supermärkte gibt es keine freie Schnittstelle mit allen Regalpreisen. Wer eine Quelle hat, tauscht `preisIn` in `src/logik/ketten.ts` aus.

## Aufbau

| Ordner | Inhalt |
|---|---|
| `daten/` | Katalog, Nährwerte, Saison, Ersatz, Eigenmarken, Rezepte (von Hand pflegbar) |
| `skripte/` | Prüfung und Bau der Daten, Browser-Durchlauf |
| `src/logik/` | Warenkorb, Planer, Baukasten, Teller-Regeln, Skala, Claude, Ketten, Karte, Speicher, Tests |
| `src/seiten/` | Einrichtung, Plan, Einkauf, Rezepte, Kochen, Profil |
| `src/daten/` | erzeugte Daten, Märkte, Postleitzahlen |

Der Planer filtert erst hart (Allergene, Ernährung, Abneigungen, Geräte, Zeit, Ziele, Saison). Dann sucht er die Woche mit dem besten Mix aus Geschmack, Abwechslung und echtem Packungspreis: Fisch ein- bis zweimal, rotes Fleisch nicht ständig, Beilagen und Küchen im Wechsel. Reste haltbarer Packungen zählen in die nächste Woche.

## In den App Store

Die App lässt sich mit [Capacitor](https://capacitorjs.com) verpacken (`webDir: dist`). Vorher klären: nachgekochte Rezepte, Impressum und Datenschutzerklärung, Verwendung der Marktnamen.

## Lizenzen der Daten

Siehe [LIZENZEN.md](LIZENZEN.md). Knolle steht in keiner Verbindung zu den genannten Supermärkten.
