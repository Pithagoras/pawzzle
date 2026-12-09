# Pawzzle · Rifinitura layout F6.3a

Il committente ha completato il collaudo F6.3a su iPhone reale con **10/10 PASS**, **0 FAIL** e **0 non verificati**. Le modifiche estetiche sono approvate. L’osservazione residua riguarda i gruppi troppo vicini alla parte superiore dello schermo. F6.3 resta aperta. [Distribuzione verticale F6.3b](distribuzione-verticale.md) Il confronto usa come riferimento la build prima della rifinitura, al commit `79020da`.

## Intervento

- Il tabellone ha una cornice avorio con padding di 5 CSS px e raggio di 12 px. La cornice sfrutta 5 px di margine esterno per lato. Le celle mantengono le stesse dimensioni, il raggio visivo da 6 px e le aree interattive quadrate. La griglia interna conserva il separatore da 2 px con il colore precedente.
- Il pannello dei medaglioni ha lo stesso padding della cornice. La larghezza interna disponibile per i dieci medaglioni e la loro disposizione restano quelle di F6.3.
- Logo e livello sono nello stesso pannello, sopra il banner della modalità. Il pannello di impronte e vite occupa la stessa fascia delle statistiche finali, anche per il tempo non disponibile dei salvataggi migrati.
- La Home accede a Impostazioni. «Come si gioca» spiega regole, tap, doppio tap entro 250 ms, trascinamento e Prova. La pagina contiene la guida e il ritorno alla Home.
- La cornice è esterna al nodo che riceve gli eventi della griglia. Il fondo rimane fisso durante tutte le interazioni.

## Screenshot prima e dopo

Le immagini sono catture Chromium a pagina intera. Le fixture mantengono identici puzzle, viewport e illustrazione nelle due revisioni. Lo scorrimento inferiore resta disponibile a 320×568.

| Viewport e fixture | Prima | Dopo |
|---|---|---|
| 320×568, griglia 10×10, Orizzonte orbitale | [Screenshot](layout/320x568-prima.png) | [Screenshot](layout/320x568-dopo.png) |
| 390×844, griglia 7×7, Il rifugio | [Screenshot](layout/390x844-prima.png) | [Screenshot](layout/390x844-dopo.png) |

## Misure geometriche

Sono state confrontate 80 combinazioni prima e dopo, con Chromium e WebKit, quattro viewport, griglie 6×6–10×10 e le due immagini approvate. Larghezza, altezza e coordinata orizzontale della griglia interna coincidono in ogni confronto. La prima cella di ciascuna griglia ha uno scarto misurato pari a 0 CSS px. La matrice funzionale verifica la forma quadrata di tutte le celle. La cornice aggiunge 10 px alla larghezza visiva. Il pannello dei medaglioni aggiunge 10 px alla propria altezza per il padding. [Misure complete](layout/geometrie.csv)

Quota verticale della griglia interna in Normale sul 10×10, in CSS px dal margine superiore del documento.

| Viewport | Larghezza interna | Chromium prima → dopo | WebKit prima → dopo |
|---|---:|---:|---:|
| 320×568 | 296 | 193,77 → 155,44 | 191,16 → 155,44 |
| 390×844 | 366 | 232,16 → 159,44 | 223,55 → 159,44 |
| 430×932 | 406 | 236,16 → 159,44 | 226,55 → 159,44 |
| 1280×900 | 416 | 248,16 → 159,44 | 237,55 → 159,44 |

## Foundation

Superati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit` e `npm run build`. Il gate audit ha accettato soltanto le eccezioni moderate già approvate. `npm test` ha registrato **227 PASS**. `npm run test:e2e -- --workers=1` ha registrato **165 PASS** e lo skip previsto della sequenza touch CDP su WebKit. La sessione usa `PLAYWRIGHT_BROWSERS_PATH=0` e i riferimenti `PAWZZLE_F62_BASELINE` e `PAWZZLE_F63_BASELINE` per eseguire anche i test di aggiornamento reali.

La matrice `restyle.spec.ts` verifica cornice, raggio, padding, presenza dei medaglioni, celle quadrate, due ambientazioni e stabilità nelle modalità comparate. La nuova verifica di Impostazioni controlla la guida e il ritorno alla partita. `progression.spec.ts` verifica anche che la griglia del salvataggio migrato resti ferma alla vittoria con tempo sconosciuto. Le regressioni di drag, soglia 249/250/251 ms, Prova, aiuto, aggiornamento e offline sono passate nei due browser, con l’eccezione dello skip indicato.

## Prestazioni

`node scripts/benchmark-reactivity.js dist-regression/f63a-before dist` confronta le build di produzione in una viewport 390×844, con griglie 7×7 e 10×10, Worker attivo e inattivo, tre contesti per condizione e build in ordine ruotato. Chromium 159.0.8154.6 e WebKit 27.2 su Windows. La metrica misura il tempo dall’evento al secondo callback di animazione con immagine disponibile. La presentazione su iPhone dipende anche dal dispositivo e dal touch fisico. [Dati completi](layout/reattivita.jsonl)

In Chromium, tutti i p95 a caldo differiscono al massimo di 0,9 ms e non sono emersi long task. WebKit per Windows non esponeva le voci long task. Nel primo giro WebKit 7×7 sotto carico il p95 passa da 25 a 43 ms per inserimento croce, da 43 a 29 ms per doppio tap e da 41 a 64 ms per drag. Una ripetizione mirata, limitata a quel caso e con cinque contesti per build, non conferma gli aumenti osservati. Su 10×10 sotto carico il primo giro registra p95 da 23 a 29 ms per inserimento e da 55 a 64 ms per drag. Il confronto non mostra un peggioramento uniforme. Va ripetuto su iPhone durante il collaudo.

| Ripetizione WebKit 7×7 con Worker attivo | N per build | Prima mediana / p95 / max | Dopo mediana / p95 / max |
|---|---:|---:|---:|
| Inserisci croce | 55 | 23 / 29 / 32 ms | 23 / 25 / 25 ms |
| Rimuovi croce | 55 | 23 / 25 / 26 ms | 23 / 25 / 26 ms |
| Doppio tap | 25 | 19 / 30 / 30 ms | 18 / 31 / 31 ms |
| Trascinamento | 25 | 37 / 42 / 54 ms | 37 / 41 / 55 ms |

## Verifica su iPhone reale

Riprendere il collaudo a partire dalle combinazioni 320×568 e 390×844, sulle due ambientazioni. Controllare i dieci medaglioni, i margini della cornice e l’assenza di tocchi registrati sul padding. Verificare che il tabellone rimanga fermo passando per Prova, aiuto logico ed esito, e che le statistiche con «Non disponibile» rientrino nel pannello. Aprire Impostazioni dalla Home e tornare alla partita. Restano aperti i rapporti di contrasto già registrati e la verifica della reattività sotto carico su iPhone. [Backlog di accessibilità](../backlog-accessibilita.md) · [Backlog prestazionale](../backlog-prestazionale.md)
