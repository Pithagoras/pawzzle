# Pawzzle · Indicazione della prossima ricompensa F6.3e

## Collaudo del committente su iPhone reale

Il collaudo F6.3c/d ha ottenuto **11/11 PASS**. Il collaudo funzionale F6.3 ha ottenuto **27/28 PASS**, **1 FAIL**, **0 N/A** e **0 non verificati**. L’unico FAIL riguarda l’indicazione della prossima ricompensa. Il committente ha riferito una reattività percepita invariata rispetto a F6.2a. Il collaudo mirato F6.3e su iPhone reale ha registrato **5 PASS, 0 FAIL, 2 N/A e 0 non verificati**. Le due voci N/A riguardano l’indicazione della prossima ricompensa e la barra di avanzamento con i livelli mancanti. Il profilo del committente aveva già completato la collezione e non è stato azzerato.

## Intervento

La Collezione mostra il numero di sfondi sbloccati e la ricompensa con la soglia mancante più bassa. Il pannello usa la miniatura effettiva con lo stesso trattamento della carta bloccata. La barra nativa ha un nome accessibile e il testo riporta sia i livelli mancanti sia il progresso numerico. A catalogo completo compare il messaggio di completamento. La vecchia indicazione in Home è stata rimossa in favore del pannello in Collezione.

Il riepilogo è derivato dal manifesto e dalla progressione a ogni apertura. Il test con un manifesto esteso e soglie fuori ordine verifica che una collezione già completa torni incompleta al crescere del catalogo. Il pannello riusa risorse già incluse nel precache e la disponibilità degli sfondi continua a dipendere dai livelli completati.

## Screenshot

- Collezione incompleta, quattro livelli completati. [Screenshot a 390×844](f63e/incompleta.png)
- Collezione completa, dieci livelli completati. [Screenshot a 390×844](f63e/completa.png)

## Foundation

Superati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit` e `npm run build`. L’audit ha ammesso soltanto le eccezioni moderate già approvate. `npm test` ha registrato **228 PASS**.

Con `npm run test:e2e -- --workers=3`, Chromium e WebKit hanno verificato entrambi gli stati sulle quattro viewport e i casi a 0, 4, 9, 10 e 11 livelli, reset e offline. Eseguiti anche i test di aggiornamento PWA con le baseline precedenti. Risultato complessivo **191 PASS**, con lo skip previsto del drag touch via CDP su WebKit. Nella suite una verifica geometrica preesistente su WebKit a 1280×900 ha raggiunto il limite di 30 secondi durante uno scroll. È passata in 28,2 secondi nella ripetizione isolata, senza modifiche al test.

## Chiusura

La correzione del precedente FAIL è verificata dai test automatizzati Chromium e WebKit sulla collezione incompleta. Le due voci corrispondenti restano N/A nel verbale iPhone. La pipeline di [CI e GitHub Pages del commit 3a20c64](https://github.com/Pithagoras/pawzzle/actions/runs/48571440886) ha superato tutti i controlli Foundation e il deploy.
