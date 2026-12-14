# F6.8c.2 · Spotlight e anteprima delle esclusioni

Per la review grafica e funzionale di Alberto e ChatGPT. Baseline pulita su main `9112acc`, riferimento locale origin/main `c73a0ce`. Implementazione e test in `710175f`. Restano validi [analisi](../f68a/analisi-aiuto-logico.md), [selettore](../f68b/consegna.md), [layout](../f68c/consegna.md) e [Spotlight](../f68c1/consegna.md).

## Da confrontare

[Spotlight senza e con X vuote](confronto.png) · [X ordinarie e vuote sugli undici colori](palette.png) · [Prima, durante e dopo](stabilita.png)

La T3 A54-0 ha sei esclusioni già segnate su otto. Il confronto isola il contributo delle X usando la stessa istanza a 390×844, lo stesso testo breve e lo stesso oscuramento del 50%. A sinistra si riproduce l’aspetto Spotlight di F6.8c.1 disattivando solo l’immagine di anteprima. A destra si vedono due X vuote nelle ultime due caselle turchesi della colonna 10. Per vedere anche la formulazione precedente consultare la [cattura storica](../f68c1/T3.png).

Sul confronto ho controllato i pixel con Canvas in Chromium. Intestazione e box coincidono. Campionando i 24×24 px centrali di ciascuna cella, cambiano solo gli indici 89 e 99, entrambi con i 2×2 px centrali invariati. Nella tavola prima/durante/dopo il ritaglio interno della griglia di 366×366 px è identico prima e dopo.

### Forma e leggibilità

Il [nuovo SVG](../../src/assets/cross-preview.svg) riprende le curve dell’originale, divise nei quattro incroci per ottenere un unico perimetro. Il centro resta trasparente. Il tratto arrotondato usa l’inchiostro bruno di Pawzzle, larghezza 2,4 nelle coordinate locali del tracciato, medesima trasformazione, viewBox e dimensione del 94% della cella. Nessuna modifica alla X ordinaria.

La [tavola](palette.png) usa copie di due celle reali della T3 con il foglio di stile di gioco. In ciascuna coppia di righe la prima contiene marcature già applicate, la seconda anteprime. I tre blocchi riproducono le larghezze interne 296, 366 e 390 px, con dieci spazi da 2 px. Lato medio delle celle 11×11 circa 25,1, 31,5 e 33,6 px. Il tratto misura circa 1,27–1,71 px CSS. Anche nel blocco più piccolo si distingue l’interno colorato dalla X piena avorio.

Rapporti di luminanza teorici tra tratto e fondo, calcolati dai token sRGB. Giallo 7,66, verde lime 6,46, ardesia 3,83. Il minimo sugli undici colori è fragola a 3,07. I rapporti si riferiscono ai colori pieni. Vanno verificati sul dispositivo l’effetto dell’antialiasing sui tratti sottili e la resa a bassa luminosità.

## Contratto e interazione

La UI riusa l’attributo già prodotto da Board per gli indici di `HintSuggestion.actions`. La regola CSS richiede contemporaneamente la griglia di gioco in consultazione, azione `exclude` e cella vuota. Disegna un unico sfondo sullo pseudo-elemento esistente, senza eventi puntatore. Una marcatura reale contiene già un’immagine e impedisce l’anteprima. Una collocazione `place` non genera simboli. Nessun accesso alla soluzione, nessuna nuova deduzione o correzione delle X manuali.

Spotlight, intestazione, contatori, medaglioni, blocco delle interazioni e pulsante «Ho capito» restano quelli approvati. Nessun nuovo nodo di gioco, effetto temporizzato, callback, audio, vibrazione, comando Applica o operazione su Undo. Alla chiusura spariscono oscuramento e anteprime. Il giocatore deve ancora segnare ogni casella.

## Catture e messaggi effettivi

Catture a pagina intera di Chromium con componenti reali e stati di regressione certificati. I numeri di livello dei campioni sono illustrativi. La pagina a 320×568 comprende la parte raggiungibile scorrendo. Singolare e plurale seguono il numero di azioni residue.

| Caso | Messaggio |
| --- | --- |
| [T1 · quattro esclusioni, errore e impronta rivelata](T1.png) | C’è già un’impronta nella riga 6. Escludi le caselle indicate. |
| [T2 · candidato unico](T2.png) | Nella regione arancione resta un solo posto. Metti l’impronta nella casella illuminata. |
| [T2 · X manuale sulla destinazione e X estranea](T2-X.png) | Con l’impronta illuminata, nella regione verde resta un solo posto. Metti l’impronta in riga 2, colonna 1. |
| [T3 · due esclusioni residue](T3.png) | Il gatto della regione viola deve stare nella colonna 10. Escludi le caselle indicate. |
| [T3 · 11×11 a 320×568](T3-11.png) e [414×848](T3-11-414.png) | Il gatto della regione arancione deve stare nella riga 1. Escludi le caselle indicate. |
| [T4 · colonna confinata](T4.png) | Il gatto della colonna 4 deve stare nella regione azzurra. Escludi le caselle indicate. |
| [T5 · contatto inevitabile](T5.png) | Il gatto della regione marrone toccherebbe sempre le caselle indicate. Escludile. |
| [T6 · coppia](T6-coppia.png) | I gatti delle regioni verde lime e marrone occupano le righe 7 e 8. Escludi le caselle indicate. |
| [T6 · tripla](T6-tripla.png) | I gatti delle righe 1, 2 e 3 occupano le regioni arancione, verde e gialla. Escludi le caselle indicate. |
| [T7 · A64-13, esclusione](T7-esclusione.png) | Con un’impronta qui, dopo altre deduzioni la riga 6 resterebbe senza candidati. Escludi la casella indicata. |
| [T7 · A64-15, posizionamento](T7-indiretta.png) | Senza un’impronta in riga 1, colonna 3, dopo altre deduzioni la riga 6 resterebbe senza candidati. Metti l’impronta in quella casella. |
| [T7 · diretta isolata](T7-diretta.png) | Senza un’impronta in riga 7, colonna 2, la regione verde lime resterebbe senza candidati. Metti l’impronta in quella casella. |

Per T1 di solo contatto si usa «La casella indicata tocca l’impronta. Escludila.» o il plurale. Le T7 reali del corpus sono indirette. La prova diretta è ottenuta in test isolando T7 su LEVEL_001-0, dove ordinariamente prevale T2. Nessuna variazione al selettore o al certificato.

## Verifiche

### Corpus e persistenza

I conteggi derivano dalla rilettura dei 633 stati più i 55 legacy di F6.8b con `hintStates` e `findLogicalHint`. Le colonne delle esclusioni contano celle, anche quando si ripetono in diversi stati. Le unit verificano per ciascuna azione di esclusione che la cella sia vuota e assente dalle esclusioni già applicate. Le prove browser confrontano separatamente gli indici che hanno l’immagine CSS con l’elenco certificato in ciascuna fixture grafica.

| Conclusione | Stati | Stati parziali | X vuote attese | Esclusioni già presenti |
| --- | ---: | ---: | ---: | ---: |
| T1 | 75 | 65 | 386 | 246 |
| T2 | 431 | 0 | 0 | 0 |
| T3 | 84 | 12 | 416 | 19 |
| T4 | 22 | 9 | 123 | 25 |
| T5 | 54 | 1 | 92 | 1 |
| T6 | 15 | 3 | 96 | 8 |
| T7 esclusione | 5 | 0 | 5 | 0 |
| T7 posizionamento | 2 | 0 | 0 | 0 |
| **Totale** | **688** | **90** | **1.118** | **299** |

Il nuovo test offline usa legacy-LEVEL_001-3. Confronta l’intero profilo persistito con quello iniziale, ammettendo solo tempo trascorso, diritto di riapertura, un utilizzo nei contatori e un eventuale singolo addebito. Controlla prima apertura, pagehide/pageshow sintetici, chiusura e riapertura gratuita. Dopo «Ho capito» verifica la scomparsa dello sfondo di anteprima e un tap reale. Solo allora cambia una casella e il diritto di riapertura viene invalidato. Il confronto riguarda il contenuto persistito. Restano consentite le scritture ordinarie del timer. La suite preserva i casi Prova, Undo, conflitto tra istanze, quota e saldo zero.

### Geometria

Sei dimensioni da 6 a 11 per sei viewport 320×568, 360×800, 390×844, 414×848, 430×932 e 1280×900. Per browser 36 combinazioni più sei esempi mirati. Invariati scrollY e rettangoli di intestazione, modalità con vite, griglia e medaglioni prima, durante e dopo a parità di scorrimento. Controllati anche larghezza documento, separazione dal blocco regioni, cella vuota per ciascuna anteprima, dimensione e assenza di interazioni dello sfondo, integrità degli asset reali e dei colori, celle disabilitate e ripristino. Pulsante alto almeno 44 px, raggiungibile dopo scorrimento volontario e verificato in quattro punti interni.

### Foundation e regressioni

| Esecuzione | Risultato |
| --- | --- |
| Copia LF dell’indice, `npm ci --no-audit`, `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm run build` | Superati. Audit separato con le sole eccezioni moderate autorizzate per glob, minimatch, vite-plugin-pwa e workbox-build. Precache di produzione 30 risorse |
| `npm run test` | 262/262, 25 file. Invariate le asserzioni di correttezza, utilità e precedenza |
| `npm run test:e2e -- hint-layout.spec.ts --workers=2` | 24/24. Ripetizione mirata T3, 11×11 e persistenza offline 6/6 |
| `npm run test:e2e -- --workers=2 --reporter=list` | Chromium e WebKit, 415 superati su 416 in 8,3 minuti, zero fallimenti. Un solo skip preesistente per il drag touch CDP su WebKit. Inclusi i sei casi aggiuntivi di aggiornamento da F6.7 e c73a0ce |
| Copia isolata con consumo attivo e porte 4213 e 4214 | Build riuscita. Vitest su hints, logical-hint e hint-text 20/20. Playwright su hints.spec con un worker 26/26 |
| Aggiornamento durante la consultazione, suite opzionale estesa separatamente, un worker | 4/4. Su Chromium e WebKit, livello 1 senza X e livello 10 con otto X. Revisione in attesa, chiusura, aggiornamento verso la copia con consumo attivo e riapertura offline con gli stessi indici, senza addebito ulteriore. Ripetuti typecheck, lint e formato per il test esteso |

Nel primo giro il typecheck aveva segnalato una chiamata a remove su Node nella cattura del confronto e lo sfondo copriva le etichette della tavola. Corretti entrambi nel codice di test e rigenerate le immagini. La suite completa ha incluso le baseline locali PAWZZLE_PREVIOUS_HINTS (c73a0ce) e PAWZZLE_F67_BASELINE (F6.7). Per le quattro prove separate impostare PAWZZLE_PAID_HINTS alla build isolata e filtrare pwa-update.spec.ts per «aggiornamento in attesa durante». Per rigenerare le catture impostare PAWZZLE_HINT_SCREENSHOTS alla directory desiderata e avviare hint-layout.spec.ts su Chromium dopo la build.

## Perimetro e raccomandazione

- Applicazione in src/assets/cross-preview.svg, src/presentation/style.css e src/presentation/spotlight.ts.
- Test in tests/e2e/hint-layout.spec.ts, hints.spec.ts, pwa-update.spec.ts e tests/unit/hint-text.test.ts.
- Documentazione in [RF61 e RF63](../02-functional-requirements.md) e docs/f68c2 con questo rapporto e 16 PNG.

Invariati asset ordinario, palette, selettore e precedenza T2 → T1 → T3/T4 → T5 → T6 → T7, motori, politica D, budget, persistenza, protezione concorrente, PWA, gesture, audio e microanimazioni. Nessun nuovo benchmark del generatore. Configurazione finale GRID_11_GENERATION_ENABLED true e HINT_CONSUMPTION_ENABLED false.

**Raccomandazione**. Sottoporre alla review grafica e funzionale prima di autorizzare F6.8d. Valutare sui dispositivi reali la distinzione tra croce applicata e anteprima su fragola e ardesia, l’identificazione dell’impronta su una X manuale e la comprensione delle tre T7 con 15–16 passaggi. Le anteprime mostrano l’azione, ma la sintesi non dimostra i passaggi intermedi. L’immediatezza percepita richiede conferma umana. Nessun collaudo fisico, push o deploy. F6.8d, F7 e difficulty-calibration non avviate.
