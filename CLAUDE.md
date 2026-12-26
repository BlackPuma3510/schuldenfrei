# Schuldenfrei

Statische App (GitHub Pages aus `main`): alles in `index.html`, Offline-Funktion in `sw.js`. Die Daten liegen nur auf dem Gerät der Nutzer (localStorage `schuldenfrei.v1`, Fotos in IndexedDB).

## Neue Version: bei jedem Pull Request, der die App ändert

Nutzer behalten ihre alte Version, bis sie in der App auf „Jetzt aktualisieren“ tippen. Ohne neue Nummer bekommt niemand die Änderung. Deshalb die Nummer an **drei** Stellen gleich hochzählen:

1. `index.html`: `<meta name="app-version" content="…">`
2. `sw.js`: `const VERSION = …`
3. `versionen.json`: neuer Block **oben**, mit 1 bis 4 kurzen Punkten in einfachen Worten, was Nutzer davon haben (keine Technik)

Sind zwei Pull Requests gleichzeitig offen, braucht jeder eine eigene Nummer.

## Daten der Nutzer schützen

- Schlüsselnamen (`schuldenfrei.v1`, Datenbank `schuldenfrei-fotos`) nicht ändern.
- Neue Felder in `blank()` und `migrate()` mit Standardwert ergänzen. Daten und Backups aus alten Versionen müssen weiter funktionieren: vor dem Pull Request testen.
- Keine Anfragen an fremde Server.
