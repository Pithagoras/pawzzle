# Verifiche dell'integrazione

Windows, Node 24.13.0 e npm 11.6.2. Esecuzione locale su main. Profili sintetici in contesti Playwright separati. Unit terminati prima degli E2E.

## Foundation

| Comando | Risultato |
|---|---|
| npm run lint | Superato anche dopo la pulizia dell'import |
| npm run format:check | Primo controllo nel checkout Windows negativo su 44 file. Con --end-of-line auto superato. Controllo standard senza opzioni superato su estrazione pulita dell'indice Git con core.autocrlf=false |
| npm run typecheck | Primo controllo negativo TS6196 sul tipo ProceduralPuzzle inutilizzato nel test adattato. Rimosso solo l'import. Replica superata |
| npm run audit | Gate superato con sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm run test | 271/271 in 26 file in entrambe le esecuzioni |
| npm run build | Primo arresto sullo stesso TS6196. Dopo correzione superati typecheck e build Vite |
| npm run test:e2e -- --workers=2 | 449 superati, 0 falliti, 1 saltato in 8,5 minuti. Su WebKit la sequenza touch di spike.spec.ts richiede CDP, eseguita solo in Chromium |

Npm segnala la configurazione sconosciuta min-release-age. Git avvisa della conversione locale LF/CRLF. Nessuna riscrittura massiva. Per riprodurre la verifica della formattazione usare git -c core.autocrlf=false checkout-index --all --prefix=dist-regression/index-6d3/ in una destinazione nuova e lanciare il comando standard da quella copia con le dipendenze disponibili nella radice.

Il registro storico rimane sul branch sperimentale, inclusi il primo errore di aspettativa sul budget ridotto e le attese sulla collezione di DC.6d.1. Nessuna modifica a budget o timeout in questa fase.

## Percorso applicativo e replay

I dati in tests/fixtures/production-difficulty.json derivano dalle uscite tecniche DC.6c. Dodici vettori di puzzle, metadati adattati alla curva 4 e all'identificativo B-E. I sei job mantengono lo stato di ingresso congelato, incluse esclusioni e storia. I test confrontano l'intero messaggio di uscita del Worker, compresi tentativi e puzzle. Le misure in millisecondi includono avvio e messaggistica sul desktop.

| Livello | Target → assegnazione | Tentativi | Chromium | WebKit |
|---|---|---:|---:|---:|
| 51 | HARD 10 → HARD 10 | 7 | 799 | 941 |
| 58 | NORMAL 11 → NORMAL 11 | 7 | 1535 | 1717 |
| 107 | HARD 10 → HARD 9 | 13 | 1368 | 1531 |
| 110 | HARD 11 → HARD 10 | 16 | 3918 | 4331 |
| 111 | HARD 11 → HARD 11 | 12 | 2696 | 2996 |
| 150 | HARD 10 → HARD 10 | 4 | 360 | 389 |

Seed 1288149701 salvo il 110 con 1306011925. Al 111 il risultato riproduce la sostituzione HARD riuscita. Il 58 verifica il passaggio HARD a NORMAL per saturazione completa (121 celle, 11 impronte, lavoro 1251). Al 51 E si ferma a 67 celle e HARD resta invariato. Il 63 distingue canonica HARD e vista giocata NORMAL. Controllati anche budget interrotto, campi conservati, esclusioni, bicelle originarie ed emerse e percorso minimale.

Per i quattro seed congelati da ff20fc9 la suite confronta SHA-256 delle liste ordinate serializzate con JSON.stringify per i 200 profili iniziali e le 400 richieste successive, con versione 4. Controlla inoltre quote, recovery e fallback su due blocchi contigui, inclusi i confini 50/51 e 150/151. La verifica delle richieste non genera i corrispondenti puzzle.

Il test di continuità forza l'esaurimento del round 0 al livello 58 e trattiene il primo invio del round successivo. Verifica blocco, riprova, ripresa offline, riserva 58–62 e reintegro al 63. Il test di gioco 11×11 include aiuti, tempo, Prova, errori, vittoria e passaggio al 59. Le prove profile-access coprono lock, snapshot obsoleti, inizializzazione simultanea, sospensione e risposta tardiva del Worker.

## Aggiornamento dalla stabile

Acquisiti via HTTPS da https://pithagoras.github.io/pawzzle/ il service worker, Workbox e i percorsi del precache mantenendo la gerarchia. Verificate le revisioni MD5 esplicite e la stabilità del service worker tra inizio e fine. SHA-256 di sw.js 656460479aa1e95b34018c1aebced7426877c2cc96acbf5bcdc9e47361b7b55d. Il Worker di generazione precedente è puzzle.worker-Z4kPVegG.js.

Per includere curve-update.spec.ts impostare in PowerShell `$env:PAWZZLE_CURVE3_DIST='dist-regression/published-155e318'` prima degli E2E, con la copia locale appena descritta. L'asset esterno è escluso da Git. Senza questa variabile la prova aggiuntiva non viene registrata. Dopo un cambio della stabile serve una copia della revisione originale.

Su Chromium e WebKit il server di loopback serve prima la stabile poi dist sotto /pawzzle/. Il test crea una partita con croce e riserva piena, richiede l'aggiornamento del service worker, usa Aggiorna Pawzzle e verifica l'avviso. Record precedente identico dopo aggiornamento e dopo annullamento offline, nessun Worker di generazione attivo. Solo dopo reset confermato sul profilo sintetico si ottengono schema 4, curva 4, cinque assegnazioni B-E e livello 1 vuoto anche dopo reload. Questa prova locale non pubblica la candidata.

## Identità dell'artefatto

Confronto binario positivo tra dist/assets/puzzle.worker-DxJpo3rc.js e il file omonimo scaricato da https://pithagoras.github.io/pawzzle-playtest/DC/assets/puzzle.worker-DxJpo3rc.js. SHA-256 comune 46f88994f078240483b5e1c8ecdc69c90d270d8ec889197c1c89edb7a164ba3b. I due canali differiscono nell'involucro PWA e negli strumenti esterni al Worker. Manifest ordinario Pawzzle, start e scope relativi. Nessun file fixture, sorgente TS o mappa in dist. Ricerca negativa per Pawzzle DC, Diagnostica DC, Profili DC, pawzzle-playtest, TECH01 e seed avanzato 1288149701. Rimane il comando ordinario di reset già disponibile ai tester.
