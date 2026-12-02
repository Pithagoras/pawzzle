# Pawzzle

Puzzle logico a regioni: posizionare un'impronta per riga, colonna e regione, senza adiacenze anche diagonali. PWA mobile-first, offline, con modalità Prova e aiuti.

## Stato
Il repository contiene lo spike SPK di Pawzzle. La griglia dimostrativa 4×4
verifica input, salvataggio locale e funzionamento offline della PWA. La
pubblicazione HTTPS e il collaudo su iPhone reale sono gate dello spike.

## Avvio locale su Windows

Usare Node.js 24 LTS e npm. Da PowerShell, nella root del repository:

```powershell
npm.cmd ci
npm.cmd run dev
```

Aprire l’URL mostrato da Vite. Un tap singolo risolve dopo 300 ms. Un secondo
tap sulla stessa cella entro la finestra produce direttamente l’impronta.
Se a 300 ms il singolo è già stato emesso, il nuovo tap apre una nuova finestra.
Invio e Spazio attivano la cella con le stesse regole.
Le celle demo sono salvate per origine nella chiave `pawzzle.spike.board`.

## Test e build di produzione

```powershell
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
$env:PLAYWRIGHT_BROWSERS_PATH = '0'
npx.cmd playwright install chromium webkit
npm.cmd run test:e2e
```

Playwright avvia automaticamente la preview sotto `/pawzzle/`, come su
Pages. Per provarla a mano, eseguire `npm.cmd run preview` e aprire l’URL
locale. Attendere che la pagina sia sotto il controllo del service worker
prima di provare il reload offline. Il service worker è attivo nella build
di produzione.

## Pubblicazione e collaudo SPK

Dopo autorizzazione, impostare GitHub Actions come sorgente in **Settings →
Pages** e avviare manualmente il workflow **Pawzzle SPK · GitHub Pages** da
`main`. Il deploy parte dopo unit test, build e test browser. Annotare l’URL
HTTPS e la revisione collaudata.

- In Safari su iPhone reale, aprire l’URL HTTPS, aggiungere alla schermata
  Home e avviare in standalone. Registrare modello, versione iOS, URL/build
  ed esito.
- Provare tap singolo, doppio rapido e lento, tap su celle diverse e triplo.
  Verificare assenza di croce intermedia, zoom involontario e scroll necessario.
  Controllare safe area e comodità delle celle in portrait.
- Dopo il precache, chiudere l’app e riaprirla in modalità aereo. Modificare
  le celle, chiudere, riaprire e verificare il ripristino.
- Conservare alcune marcature, pubblicare una build successiva autorizzata,
  riaprire online e premere **Aggiorna Pawzzle** quando appare. Verificare
  revisione aggiornata e marcature preservate anche dopo un nuovo avvio offline.

## Documentazione
- [Analisi funzionale](docs/01-functional-analysis.md)
- [Requisiti](docs/02-functional-requirements.md)
- [Design tecnico](docs/03-technical-design.md)
- [Motore puzzle](docs/04-puzzle-engine.md)
- [Test](docs/05-test-strategy.md)
- [Roadmap](docs/06-development-roadmap.md)

Leggere anche [AGENTS.md](AGENTS.md).
