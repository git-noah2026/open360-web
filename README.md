# Open360 – Website

Landingpage für **Open360**, die offene Office-Suite von Andrerer.

| App | Bereich |
| --- | --- |
| **Scribe** | Texte & Dokumente |
| **Grid** | Tabellen & Daten |
| **Stage** | Präsentationen |
| **Folio** | Digitales Notizbuch |
| **Orbit** | Cloud-Speicher |

## Aufbau

Statische Seite ohne Build-Schritt:

```
index.html      Startseite
css/style.css   Styles
js/main.js      Interaktionen (App-Vorschau, Preis-Umschalter, Menü)
favicon.svg     Logo / Favicon
```

Lokal ansehen: `index.html` im Browser öffnen oder einen beliebigen statischen Server im Ordner starten.

## Veröffentlichen

- GitHub Pages (https://git-noah2026.github.io/open360-web/) aktualisiert sich bei jedem Push auf `main`.
- **https://open-360.andrerer.org** ist ein Cloudflare Worker (`open360-web`, nur statische Dateien) und
  aktualisiert sich **nicht** automatisch. Nach Änderungen: `npx wrangler deploy` in diesem Ordner
  (Konfiguration in `wrangler.jsonc`, ausgeschlossene Dateien in `.assetsignore`).
