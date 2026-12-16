# F6.9 · X automatiche alla vittoria

Il requisito RF64 completa il tabellone delle nuove vittorie. In src/application/game.ts resolveMove usa gameStatus invariato e sostituisce soltanto empty con cross se lo stato è won. Tap, conferma in trial.ts e ultima rivelazione in hints.ts restituiscono lo stesso tipo di stato finale già pronto per animazione e salvataggio. La scelta e la contabilizzazione degli aiuti restano invariate.

Nessun evento per cella, timer aggiuntivo, modifica ai feedback o migrazione delle vittorie pregresse. Restano intatte le impronte rivelate e le croci di errore. La sconfitta conserva la precedenza.

## Verifiche su main a partire da fe30d90

- npm run lint, npm run format:check su copia dell'indice Git con core.autocrlf=false, npm run typecheck e npm run build superati. npm run audit superato con le eccezioni già ammesse per glob, minimatch, vite-plugin-pwa e workbox-build.
- npm run test superato, 284 test in 26 file. Copertura delle dimensioni 6–11, zero, una e molte celle residue, errori, vite, Prova aperta e confermata, sconfitta, ultima rivelazione, tempo e aiuti.
- npm run test:e2e -- --workers=2 dopo gli unit. Primo esito 445 PASS, 2 FAIL e 1 SKIP. In game.spec.ts su Chromium e WebKit il confronto precedente attendeva ancora 28 celle vuote. Aggiornata solo l'aspettativa per le celle vuote e verificata esplicitamente l'ultima impronta. Conservati i controlli di geometria, colori, blocco e marcature.
- Ripetuti lint, formattazione e typecheck con successo. Replica dei soli due casi con node node_modules/@playwright/test/cli.js test --workers=1 -g "mantiene posizione e marcature" superata 2/2. Resta esclusa la simulazione touch CDP su WebKit.
- microanimations.spec.ts controlla X ordinarie all'ingresso della vittoria, assenza di animazione dedicata, salvataggio completo e persistenza al reload. audio.spec.ts verifica la sequenza sonora e i soli impulsi di 8 e 12 ms del doppio tap tramite API simulata.

**F6.9 chiusa.** Il [ricollaudo della stabile a6af1f7 su iPhone 11](chiusura.md) conferma l'autocompletamento, l'animazione e le statistiche corrette, senza suoni o vibrazioni aggiuntivi indesiderati.
