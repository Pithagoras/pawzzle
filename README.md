# Pawzzle

Pawzzle è una PWA mobile-first per un puzzle logico a regioni. Il progetto prevede un’impronta per riga, colonna e regione, senza adiacenze, oltre a modalità Prova e aiuti nelle fasi successive.

## Stato
Lo SPK di Pawzzle è concluso. La Foundation conserva la griglia dimostrativa 4×4 che
verifica input, salvataggio locale e funzionamento offline della PWA. Le
gesture v3 e v4 sono state approvate su iPhone reale e i criteri obbligatori
dello SPK sono soddisfatti. Il comando di aggiornamento volontario resta
facoltativo. Gli esiti sono nella [roadmap](docs/06-development-roadmap.md#spk--spike-tecnologico-primo-incarico).

## Avvio locale su Windows

Usare Node.js 24 LTS e npm. Da PowerShell, nella root del repository:

```powershell
npm.cmd ci
npm.cmd run dev
```

Aprire l’URL mostrato da Vite. Il singolo modifica la cella al rilascio.
Se il secondo tap sulla stessa cella arriva entro 250 ms inclusi, sostituisce
la marcatura appena applicata con un’impronta. Premere un’altra cella o
iniziare un trascinamento interrompe il riconoscimento del doppio tap.
Trascinare da una casella vuota inserisce croci e da una croce le cancella.
La prima cella è inclusa e la modalità resta fissa anche sui ripassi.
Le impronte bloccano l’avvio e restano intatte durante tap e trascinamento.
**Azzera demo** svuota la griglia dopo conferma.
Invio e Spazio attivano la cella con le stesse regole.
Le celle demo sono salvate per origine nella chiave `pawzzle.demo`, con
schema v1. Alla prima apertura su un’origine già usata dallo SPK, un
salvataggio valido in `pawzzle.spike.board` viene copiato nello schema nuovo.
La copia legacy resta disponibile e il salvataggio v1 ha precedenza.

Per collaudare le gesture su iPhone dalla stessa rete Wi-Fi, eseguire
`npm.cmd run dev -- --host 0.0.0.0` e aprire l’URL **Network** mostrato da
Vite in Safari. Il collaudo dalla rete locale copre l’input. Installazione,
offline e aggiornamento richiedono la build PWA servita in HTTPS.

## Test e build di produzione

```powershell
npm.cmd run lint
npm.cmd run format:check
npm.cmd run typecheck
npm.cmd run audit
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

Quando sarà autorizzata la pubblicazione, impostare GitHub Actions come sorgente in **Settings →
Pages** e avviare manualmente il workflow **Pawzzle · CI e GitHub Pages** da
`main`. Push a `main` e pull request eseguono i controlli CI. Il deploy
manuale parte dopo lint, formattazione, typecheck, audit, unit, build e test browser.
Il gate audit segnala i rilievi e accetta solo quelli già approvati nella catena di build.
Annotare l’URL
HTTPS e la revisione collaudata.

- In Safari su iPhone reale, aprire l’URL HTTPS, aggiungere alla schermata
  Home e avviare in standalone. Registrare modello, versione iOS, URL/build
  ed esito.
- Provare tap singolo, doppio rapido e lento, tap su celle diverse e triplo.
  Verificare il riscontro alla pressione, la modifica immediata al rilascio
  e l’assenza di zoom involontario o scroll necessario. Provare trascinamenti rapidi in ogni
  direzione in inserimento e cancellazione, con stati misti, ripassi e
  inversioni. Verificare anche multitouch, uscita dal tabellone, impronte
  bloccate e reset generale.
  Controllare safe area e comodità delle celle in portrait.
- Dopo il precache, chiudere l’app e riaprirla in modalità aereo. Modificare
  le celle, chiudere, riaprire e verificare il ripristino.
- Conservare alcune marcature e rendere disponibile una build successiva
  sullo stesso URL. Verificare che l’installazione non ricarichi la scheda
  in uso. Chiudere e riaprire la PWA per verificare la nuova versione e i
  salvataggi, anche offline. **Aggiorna Pawzzle** è un percorso facoltativo.

## Documentazione
- [Analisi funzionale](docs/01-functional-analysis.md)
- [Requisiti](docs/02-functional-requirements.md)
- [Design tecnico](docs/03-technical-design.md)
- [Motore puzzle](docs/04-puzzle-engine.md)
- [Test](docs/05-test-strategy.md)
- [Roadmap](docs/06-development-roadmap.md)

Leggere anche [AGENTS.md](AGENTS.md).
