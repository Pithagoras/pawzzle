# Pawzzle · Distribuzione verticale F6.3b

Il committente ha approvato la rifinitura F6.3a su iPhone reale con **10/10 PASS**, **0 FAIL** e **0 non verificati**. Rimaneva l’osservazione sul margine inferiore inutilizzato. F6.3 resta aperta per il nuovo collaudo. [Verbale F6.3a](layout.md)

## Collaudo F6.3b su iPhone reale

Il committente ha registrato **4/6 PASS**, **2/6 FAIL** e **0 non verificati**. Superate distanza tra i comandi, visibilità dello sfondo, stabilità del tabellone e reattività di tap e trascinamento. Distribuzione verticale e margine inferiore insufficienti, con interfaccia ancora ammassata verso l’alto. Il committente ha richiesto la revisione strutturale F6.3c. [Consegna F6.3c](semplificazione-gameplay.md)

## Intervento

Il CSS calcola lo spazio disponibile da `100dvh`, safe area, ingombro della griglia e spazio riservato ai gruppi compatti, compresi i comandi su due righe. L’incremento di base è limitato tra 0 e 18 CSS px. La stessa misura vale per Normale, Prova, aiuto e vittoria. La lunghezza dei contenuti e l’altezza delle spiegazioni non entrano nel calcolo.

Logo, livello e banner restano vicini. L’incremento dà spazio attorno all’HUD, alla griglia, ai medaglioni e ai comandi. La sola distanza verticale tra le due righe dei comandi cresce da 6 a un massimo di 15 px. La cornice da 5 px, i separatori e i bersagli delle celle conservano le dimensioni precedenti.

Il padding del corpo della pagina usa gli inset iOS, con un minimo di 12 px. Quando la viewport si accorcia, il CSS riduce le distanze fino ai valori compatti F6.3a. Le schermate che richiedono più spazio possono scorrere.

## Screenshot e misure

Le coppie a pagina intera usano lo stesso puzzle e lo stesso fondale su Chromium. A 320×568 il confronto è identico pixel per pixel e comprende la parte raggiungibile scorrendo.

| Viewport e ambientazione | Prima | Dopo |
|---|---|---|
| 320×568, 10×10, Orizzonte orbitale | [Screenshot](verticale/320x568-prima.png) | [Screenshot](verticale/320x568-dopo.png) |
| 390×844, 7×7, Il rifugio | [Screenshot](verticale/390x844-prima.png) | [Screenshot](verticale/390x844-dopo.png) |

Il confronto prima/dopo su **80 combinazioni** copre Chromium e WebKit, quattro viewport, cinque dimensioni da 6×6 a 10×10 ed entrambe le immagini approvate. Larghezza e altezza di griglia e cornice e della prima cella di ciascuna griglia coincidono in ogni coppia. La matrice con entrambe le ambientazioni usa la sostituzione del WebP sullo stesso elemento per isolare il layout, compresa la griglia 6×6 legacy. [Misure complete](verticale/geometrie.csv)

Esempio sul 10×10 in Normale, con Il rifugio. I valori coincidono nei due browser. La distanza inferiore è misurata dal bordo dell’ultima area interattiva al fondo della viewport, prima di scorrere.

| Viewport | Larghezza griglia | Quota griglia prima → dopo | Distanza tra righe prima → dopo | Distanza inferiore prima → dopo |
|---|---:|---:|---:|---:|
| 320×568 | 296 px | 155,44 → 155,44 px | 6 → 6 px | Ultima riga sotto la piega in entrambe |
| 390×844 | 366 px | 159,44 → 187,44 px | 6 → 13 px | 120,11 → 57,11 px |
| 430×932 | 406 px | 159,44 → 195,44 px | 6 → 15 px | 168,11 → 87,11 px |
| 1280×900 | 416 px | 159,44 → 189,44 px | 6 → 13,5 px | 126,11 → 58,61 px |

In tutte le configurazioni 390×844, 430×932 e 1280×900, il gameplay normale entra nella viewport. A 320×568 l’utente può raggiungere la seconda riga scorrendo. La verifica con inset simulati di 44 px sopra e 34 px sotto controlla che a 390×844 i comandi restino sopra la safe area senza scroll. A 320×568 verifica che l’ultima riga sia raggiungibile sopra l’inset inferiore a fine scroll.

## Foundation

Superati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit` e `npm run build`. Il gate audit ha accettato soltanto le eccezioni moderate già approvate. `npm test` ha registrato **227 PASS**. `npm run test:e2e -- --workers=1` ha registrato **167 PASS** e lo skip previsto del drag touch via CDP su WebKit. La sessione usa `PLAYWRIGHT_BROWSERS_PATH=0` e i riferimenti `PAWZZLE_F62_BASELINE` e `PAWZZLE_F63_BASELINE` per includere gli aggiornamenti reali.

La matrice di layout verifica la stabilità tra Normale, Prova e vittoria con entrambe le immagini. I test degli aiuti verificano la stessa posizione in consultazione alle quattro viewport. I test nuovi controllano il gap minimo e massimo delle righe, l’assenza di overflow verticale evitabile e gli inset simulati. La verifica SHA-256 conferma che illustrazioni, icone, font e Worker corrispondono alla build F6.3a.

## Prestazioni

`node scripts/benchmark-reactivity.js dist-regression/f63b-before dist` confronta le build di produzione in una viewport 390×844, sulle griglie 7×7 e 10×10, con Worker attivo e inattivo. Tre contesti per condizione e build, in ordine ruotato. La metrica misura il tempo dall’evento del puntatore al secondo callback di animazione con immagine disponibile. I dati includono mediana, p95, massimo, numerosità, latenza DOM e long task quando disponibili. [Dati del benchmark](verticale/reattivita.jsonl)

In Chromium i p95 di inserimento, rimozione e doppio tap variano al massimo di 1,1 ms in valore assoluto. Per il drag la variazione maggiore è +2,1 ms sul 7×7 con Worker inattivo. Chromium non ha registrato long task. WebKit per Windows non esponeva le voci long task e ha mostrato più variabilità. Nel primo giro il p95 del drag 10×10 a Worker inattivo passa da 63 a 85 ms, mentre con Worker attivo passa da 136 a 69 ms. Su 7×7 con Worker attivo il p95 di inserimento passa da 24 a 34 ms e quello di rimozione da 24 a 33 ms.

La ripetizione mirata usa cinque contesti per build nelle condizioni WebKit con gli scarti iniziali più marcati. Sul 7×7 con Worker attivo gli aumenti dei tap non si riproducono. Sul 10×10 con Worker inattivo resta uno scarto di coda di 6 ms per rimozione, doppio tap e drag, con mediane sostanzialmente stabili o inferiori. Il massimo del drag passa da 63 a 83 ms. Il benchmark desktop non determina se questi scarti siano percepibili su iPhone.

| Caso, p95 in ms | Inserimento | Rimozione | Doppio tap | Drag |
|---|---:|---:|---:|---:|
| WebKit 7×7, Worker attivo | 25 → 24 | 25 → 25 | 44 → 42 | 51 → 51 |
| WebKit 10×10, Worker inattivo | 48 → 50 | 35 → 41 | 50 → 56 | 61 → 67 |

## Verifica su iPhone reale

Verificare il respiro sopra e sotto il tabellone con entrambe le ambientazioni. Controllare che la seconda riga sia comoda da toccare e distante dall’indicatore Home, anche quando la barra del browser cambia altezza. Confrontare la posizione della griglia in Normale, Prova, aiuto e vittoria. Su un display corto, verificare che lo scroll renda raggiungibili tutti i comandi. Le misure di safe area in laboratorio simulano gli inset. Il riscontro fisico F6.3b appartiene al collaudo del committente.
