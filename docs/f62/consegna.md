# Pawzzle · Consegna F6.2

F6.2 e F6.2a sono chiuse dopo il collaudo del committente. [Verbale di chiusura](verbale-chiusura.md) L’implementazione e i test sono nel commit locale `903f455`. Il riferimento estetico è la [tavola approvata F6.1](../f61/mockups.html) al commit `c56dba4`. La chiusura del collaudo è registrata nel [verbale F6.1](../f61/verbale-chiusura.md).

## Collaudo del committente su iPhone reale

Il committente riporta **37 PASS su 38**, **1 FAIL** e **0 non verificati**. Sono passate le verifiche estetiche, funzionali e geometriche, l’uso offline e l’aggiornamento della PWA. Anche l’icona sulla schermata Home si è aggiornata correttamente sull’installazione collaudata.

L’unico FAIL riguarda la reattività percepita. Tap singolo e doppio tap sono risultati leggermente più lenti rispetto alla build precedente al restyling. Il trascinamento per inserire e rimuovere croci è passato. Anche la leggibilità osservata è passata. I rapporti di contrasto restano aperti. Il collaudo mirato F6.2a ha poi ottenuto 8/8 PASS e il committente ha accettato il rilievo prestazionale residuo. [Analisi F6.2a](reattivita.md) · [Backlog di accessibilità](../backlog-accessibilita.md)

## Piano seguito

1. Compilare la baseline per confrontare misure, geometria e aggiornamento alla build F6.2.
2. Integrare gli SVG originali, i token Vivace e Nunito Sans locale. Applicare il trattamento neutro a Home, gioco, consultazione degli aiuti, esiti, dialoghi, stati di preparazione e collaudo.
3. Derivare l’HUD dal tabellone certificato, usando la medesima regola per impronte normali e rivelate. Conservare posizione, dimensioni e hitbox del tabellone con gli stessi riferimenti del layout precedente.
4. Aggiornare icone, manifest e precache. Verificare avvio offline e aggiornamento sul medesimo origin con dati preesistenti.
5. Eseguire Foundation, confronto prestazionale e verifiche mirate su griglie 6×6–10×10 e quattro viewport. Lasciare aperti contrasto, verifica dell’icona già installata e collaudo reale.

## Componenti e inventario

| Area | Integrazione |
|---|---|
| `Board` e foglio di stile | Palette Vivace 0–9 in ordine, celle quadrate con raggio visivo 6 px e spazio 2 px, box delle marcature al 94%. Croce Pennellata asciutta, impronta A timbro, Sigillo dorato, Sigillo rosso e tratteggio viola sulle modifiche Prova, anche a cella vuota. |
| `Game` e `RegionMedals` | Cuori terracotta pieni e vuoti e 20 SVG per medaglioni, con riepilogo accessibile. L’indicatore passivo legge lo stato confermato a ogni aggiornamento. Il riepilogo è subito sotto il tabellone, così la fascia superiore di contatori e statistiche conserva la geometria. |
| `GameActions`, `Command` e `Screens` | Dischi avorio con bordo e pittogrammi terracotta, etichette scure, focus e bersagli di almeno 44×44 CSS px. Normale e Prova conservano le due righe a larghezza uguale della specifica funzionale. I comandi di vittoria occupano una riga e il minimo ingombro a schermo piccolo preserva la posizione dopo lo scroll. |
| `LogicalHintPanel` | Tabellone bloccato nella stessa posizione del gioco, contorni tratteggiati e doppi, legenda, spiegazione navigabile e ritorno al gioco. |
| Identità | Logo Storybook positivo in Home e nel gioco, negativo disponibile in `icons/logo-negative.svg`, simbolo compatto nelle statistiche. Terracotta #BB6345 e avorio #FFF9EF, indipendenti dai colori di regione e dal viola funzionale #643D8F. |
| Packaging | Carta stampata SVG, PNG standard 192/512/1024, PNG 180 per Apple, originale SVG maskable e PNG maskable 192/512. Manifest con percorso relativo e finalità `any` e `maskable`. |
| Tipografia | Nunito Sans Latin variabile, normale 400–800, Google Fonts v19, 31.076 byte. Fallback `system-ui, sans-serif` con `font-display: swap`. Il precache comprende WOFF2 e testo della licenza SIL OFL 1.1. |

Gli asset applicativi provengono dal [kit originale](../f61/art/ui-kit/README.md). Il WOFF2 è quello fornito da [Google Fonts](https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400..800) per il subset Latin, con [licenza OFL 1.1](https://github.com/google/fonts/blob/main/ofl/nunitosans/OFL.txt). In F6.2 gli sfondi si limitano al trattamento neutro. Il catalogo, le soglie e il precache approvato delle due ambientazioni saranno verificati in F6.3. [Catalogo](../f61/catalogo.md)

## Foundation e test introdotti

| Comando | Esito |
|---|---|
| `npm run lint`, `npm run format:check`, `npm run typecheck` | PASS |
| `npm run audit` | PASS con le eccezioni moderate già approvate per glob, minimatch, workbox-build e vite-plugin-pwa. |
| `npm audit --omit=dev` | Zero vulnerabilità nelle dipendenze di produzione. |
| `npm test` | 227 test unitari superati in 19 file. |
| `npm run build` | PASS, incluso service worker e precache. |
| `npm run test:e2e -- --workers=1` | 141 PASS, uno skip previsto. Chromium 71 PASS, WebKit 70 PASS e skip del solo drag touch che richiede CDP. |

Prima di applicare il restyling, `npx vite build --outDir dist-regression/f62-baseline` ha compilato il codice di `c56dba4`. La Foundation locale usa `PLAYWRIGHT_BROWSERS_PATH=0` e, per includere i casi di aggiornamento reale, `PAWZZLE_F62_BASELINE=dist-regression/f62-baseline`.

- `tests/e2e/restyle.spec.ts` aggiunge la matrice delle quattro viewport e delle cinque taglie, corrispondenza tra colori di griglia e medaglioni, stati certificati, ipotesi e vite, nomi e misure dei comandi, manifest, precache, font e decodifica degli asset offline.
- `tests/e2e/pwa-update.spec.ts` aggiunge aggiornamento reale da build precedente con Prova e Undo oppure aiuto logico acquistato, conservando i test della revisione simulata.
- `tests/e2e/hints.spec.ts` aggiunge la viewport desktop alla prova articolata e confronta la quota verticale del tabellone nel passaggio alla consultazione. `game.spec.ts`, `trial.spec.ts` e `spike.spec.ts` continuano a verificare gesture, hitbox, stati funzionali e offline con i riferimenti visivi approvati.

## Geometria e peso della build

Produzione prima e dopo, misurata sul livello 1 a font pronto. In ogni browser, larghezza e quota verticale coincidono prima e dopo. A 1280×900 Chromium cambia di un solo scatto di arrotondamento orizzontale, 0,016 CSS px. La matrice automatica controlla anche 6×6 legacy, 8×8, 9×9 e 10×10.

| Viewport | Larghezza del tabellone | Quota verticale Chromium | Quota verticale WebKit |
|---|---:|---:|---:|
| 320×568 | 296 px | 193,77 px | 191,16 px |
| 390×844 | 366 px | 232,16 px | 223,55 px |
| 430×932 | 406 px | 236,16 px | 226,55 px |
| 1280×900 | 416 px | 248,16 px | 237,55 px |

| Risorsa | Baseline c56dba4 | F6.2 |
|---|---:|---:|
| Build completa, byte su disco | 352.286 | 510.742 |
| Precache (dimensione riportata da Vite PWA) | 312,69 KiB, 9 voci | 477,07 KiB, 17 voci |
| JavaScript principale, gzip | 87.436 byte | 90.563 byte |
| CSS principale, gzip | 2.257 byte | 2.808 byte |
| Nunito Sans WOFF2 | 0 | 31.076 byte |

La build cresce di 158.456 byte (+45,0%). Il Worker conserva lo stesso SHA-256 nelle due build, `476e203ed71eec66d0c95c9aa177b8f95ecbdff57a2dc20a9fa053331a196809`. Nessun WebP ambientale nel precache F6.2.

## Confronto prestazionale

Stesso script `scripts/benchmark-integration.js`, stesso Chromium 159.0.8154.6 in headless a 390×844, Windows x64 e Intel Core i7-1255U. Quattro prove per condizione e build, seed 20261204–20261207. `node scripts/benchmark-integration.js 4` eseguito prima con `PAWZZLE_BENCHMARK_DIST=dist-regression/f62-baseline` e poi con `PAWZZLE_BENCHMARK_DIST=dist`. Il campione include 240 tap, 120 doppi tap e 720 aggiornamenti da trascinamento per condizione e build. La latenza misura dal rilascio o dal movimento del puntatore alla mutazione DOM. Per il doppio tap si misura il rilascio che produce l’impronta.

| Condizione | Misura | Baseline mediana / p95 | F6.2 mediana / p95 |
|---|---|---:|---:|
| Worker abilitato | Tap | 0,40 / 1,00 ms | 0,40 / 1,10 ms |
| Worker abilitato | Doppio tap | 0,50 / 1,00 ms | 0,50 / 1,10 ms |
| Worker abilitato | Trascinamento | 1,70 / 3,90 ms | 1,80 / 4,10 ms |
| Worker disabilitato | Tap | 0,40 / 0,80 ms | 0,40 / 0,70 ms |
| Worker disabilitato | Doppio tap | 0,40 / 0,90 ms | 0,40 / 0,60 ms |
| Worker disabilitato | Trascinamento | 1,90 / 3,70 ms | 1,80 / 3,60 ms |
| Worker con richiesta in corso | Aggiornamenti DOM durante l’attività (290/279 campioni) | 0,50 / 1,30 ms | 0,50 / 1,30 ms |
| Generazione in background | Riempimento riserva di cinque puzzle | 389 / 1.498 ms | 344 / 1.410 ms |
| Progressione procedurale offline | Assegnazione dopo vittoria | 62,0 / 79,4 ms | 65,1 / 90,5 ms |

Quattro riserve complete su quattro per entrambe le build e nessuna riserva vuota nelle dieci transizioni offline per build. Nello scenario separato dei livelli 101–120, entrambe hanno prodotto 19 risposte pronte su 20. Il browser non ha registrato long task nelle finestre del gioco misurate. Il massimo del trascinamento con Worker abilitato è salito da 5,1 a 14,0 ms. Le variazioni di coda e i quattro campioni di riempimento richiedono il riscontro su iPhone. Il benchmark desktop misura la risposta del DOM, mentre il collaudo reale deve valutare anche fluidità percepita e gesti touch.

## Aggiornamento di una PWA installata

Chromium e WebKit hanno superato la transizione reale da `c56dba4` alla nuova build sotto `/pawzzle/`, sia con Prova e Undo, sia con suggerimento acquistato. Il confronto include salvataggio, puzzle assegnato, progressione, cinque puzzle in riserva, saldo, impronta rivelata e tempo, che continua ad avanzare durante il gioco. Dopo l’aggiornamento il riavvio e la ripresa offline funzionano. I test verificano anche le icone nel manifest, il nuovo riferimento Apple Touch, font e asset del tabellone decodificabili senza rete.

Durante la prova preliminare nella scheda della prima registrazione della vecchia build, il clic di aggiornamento ha lasciato visibile il vecchio HTML. Gli scenari di aggiornamento dell’installazione esistente effettuano una nuova navigazione sulla vecchia build prima del passaggio e verificano il caricamento immediato della nuova revisione su richiesta. Il caso della prima scheda resta una verifica residua.

La verifica browser riguarda il passaggio dal vecchio HTML e dalle vecchie icone ai nuovi riferimenti, il service worker in attesa, il comando di aggiornamento e il riavvio offline. L’icona sulla schermata Home di una PWA già installata è gestita dal sistema operativo. Il committente ha confermato il corretto aggiornamento dell’icona sulla schermata Home dell’iPhone collaudato. La procedura ordinaria usa «Aggiorna Pawzzle» o riapertura dopo disponibilità della nuova revisione. Conservare l’installazione e i dati per tutta la verifica.

## Checklist usata per il collaudo su iPhone reale

- [ ] Annotare modello, versione iOS, modalità Safari/PWA, viewport, orientamento, luminosità e condizioni ambientali.
- [ ] Su 6×6 legacy e 7×7–10×10 verificare tabellone intero, celle arrotondate, separatori, stabilità tra Normale, Prova, consultazione e vittoria, nessuno scroll orizzontale e assenza di zoom involontario. Su schermo piccolo raggiungere le azioni inferiori con lo scroll.
- [ ] Distinguere celle vuote, croci, impronte, sigilli, ipotesi e celle svuotate in Prova. Controllare soprattutto l’avorio sul giallo, misurato a 1,46:1, e i cuori vuoti a 1,93:1. Riportare la leggibilità osservata nel [backlog di accessibilità](../backlog-accessibilita.md).
- [ ] Verificare medaglioni, riepilogo e vite con VoiceOver. Provare impronta normale e rivelata, Undo, Annulla, Conferma, reset e ripristino.
- [ ] Provare pressione dei comandi e dialoghi senza tocchi accidentali. Ripetere tap immediato, doppio entro 250 ms, tap oltre soglia, drag con modalità fissa e ripassi, anche mentre il Worker riempie la riserva.
- [ ] Consultare e riaprire un aiuto acquistato offline. Leggere premesse e conseguenze a grandezza reale. Verificare che gli stessi contorni restino distinti durante una prova articolata.
- [ ] Verificare vittoria compatta con statistiche sopra la griglia, persistenza delle marcature, accesso al prossimo livello su azione esplicita, sconfitta e nuovo tentativo.
- [ ] Aggiornare una PWA già installata da F6.1. Verificare profilo, partita, progressione, rivelazioni, suggerimento acquistato o Prova con Undo, riserva, riavvio offline, font e icona Home. Verificare l’icona di una nuova installazione su un dispositivo di prova separato. Se l’aggiornamento è offerto nella stessa scheda della prima registrazione, annotare anche quando compare la nuova interfaccia.
