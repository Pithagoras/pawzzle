# Pawzzle

Pawzzle è una PWA mobile-first per un puzzle logico a regioni. Il progetto prevede un’impronta per riga, colonna e regione, senza adiacenze, oltre a modalità Prova e aiuti nelle fasi successive.

## Stato
La configurazione F5.7d.2 assegna dieci puzzle statici certificati da 7×7 a 10×10, con modalità Prova e prosecuzione procedurale offline dal livello 11. Le partite 6×6 già assegnate restano giocabili. Il collaudo di questa configurazione su iPhone è pendente. La Home
mostra il livello corrente e il numero di puzzle completati. **Continua** riprende la
partita salvata o avvia il primo livello incompleto. La vittoria sblocca il livello
successivo. Dopo una sconfitta si può riprovare subito. La demo 4×4 dello SPK e le fixture sono disponibili nella build di
regressione. Le gesture v3 e v4 sono state approvate su iPhone reale e i
criteri obbligatori dello SPK sono soddisfatti. Gli esiti sono nella
[roadmap](docs/06-development-roadmap.md#spk--spike-tecnologico-primo-incarico).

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
Ogni livello parte con tre vite. Un tentativo di impronta errato lascia una
croce rossa permanente e costa una vita. Le croci normali restano modificabili.
L’ultima impronta corretta determina la vittoria. A zero vite la partita è persa.
**Ricomincia** avvia un nuovo tentativo dello stesso puzzle, con conferma
durante una partita in corso. Svuota la griglia, torna in Normale,
ripristina le tre vite e azzera tempo, errori e aiuti utilizzati.
Invio e Spazio attivano la cella con le stesse regole.
**Prova** crea una copia modificabile del tabellone. Il viola indica le celle
che differiscono dalla partita effettiva, comprese quelle svuotate.
**Undo** annulla tap, doppi tap e trascinamenti. **Annulla** scarta le ipotesi.
**Conferma** valida tutto insieme. Ogni impronta errata diventa una croce
rossa e costa una vita fino a zero.

**Aiuto** mostra il saldo globale e chiede conferma prima di rivelare
un’impronta corretta. La riserva iniziale è 10. Le impronte dorate restano
quando si sospende o riapre la partita, anche offline. Alla sconfitta il
tabellone resta salvato fino al nuovo tentativo, che rimuove anche le impronte
dorate senza rimborsare gli aiuti. La vittoria mostra gli aiuti usati nel
tentativo appena concluso.

Il comando **Home** salva il tabellone, le vite, gli errori, il tempo e l’eventuale Prova con la
cronologia Undo. Il tempo conta solo a partita aperta e visibile e compare nelle statistiche finali.
Il record locale `pawzzle.savegame` conserva una sola partita e registra il completamento insieme
alla vittoria. Dal livello 11, un Worker prepara fino a cinque puzzle certificati mentre l’app è visibile. Home e vittoria mostrano lo stato di preparazione solo quando il prossimo puzzle manca. Dopo un insuccesso, **Riprova** avvia un nuovo tentativo limitato. I salvataggi F4 passano allo schema 3, con puzzle corrente e riserva conservati integralmente. I salvataggi F2 v3 e
F1 compatibili vengono migrati conservando l’originale. Le partite precedenti al timer mostrano il
tempo complessivo come non disponibile.
La build di regressione conserva la migrazione della demo da
`pawzzle.spike.board` a `pawzzle.demo`.

Per collaudare le gesture su iPhone dalla stessa rete Wi-Fi, eseguire
`npm.cmd run dev -- --host 0.0.0.0` e aprire l’URL **Network** mostrato da
Vite in Safari. Il collaudo dalla rete locale copre l’input. Installazione,
offline e aggiornamento richiedono la build PWA servita in HTTPS.

Alla vittoria il puzzle resta visibile e bloccato con tutte le marcature. Le tre statistiche e i comandi **Prossimo livello** e **Torna alla Home** sono sotto il tabellone. Il completamento è salvato immediatamente.

## Strumenti di collaudo F5.5

In Home, **Reset profilo** chiede conferma prima di cancellare progressi, partita e riserva procedurale. Riparte dal livello 1 con 10 aiuti anche offline. Il comando è abilitato nella build pubblicabile di collaudo. Impostare `VITE_ENABLE_PROFILE_RESET=false` nella build della Release Candidate per disabilitarlo.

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

Playwright avvia le preview di produzione e regressione sotto `/pawzzle/`.
Per provare la build pubblicabile a mano, eseguire `npm.cmd run preview` e aprire l’URL
locale. Attendere che la pagina sia sotto il controllo del service worker
prima di provare il reload offline. Il service worker è attivo nella build
di produzione.

## Pubblicazione e collaudo PWA

Impostare GitHub Actions come sorgente in **Settings → Pages**. Ogni push
su `main` avvia **Pawzzle · CI e GitHub Pages** e pubblica dopo lint,
formattazione, typecheck, audit, unit, build e test browser. Si può anche
avviare il workflow manualmente da `main` con **Run workflow**. Le pull
request eseguono la CI. La pubblicazione è riservata ai due eventi indicati
su `main`.
Il gate audit segnala i rilievi e accetta solo quelli già approvati nella catena di build.
Il job di build e test gira sul runner GitHub-hosted Ubuntu 24.04 nel
container Microsoft Playwright della stessa versione del lockfile. Il container
fornisce Chromium, WebKit e le librerie Linux. GitHub Actions seleziona Node 24,
mantiene la cache npm ed esegue `npm ci`. Aggiornare insieme il tag del
container e la versione Playwright del lockfile.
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
- [Tavola autonoma F6.1](docs/f61/mockups.html) e [inventario degli asset](docs/f61/asset-integrati.md)

Leggere anche [AGENTS.md](AGENTS.md).
