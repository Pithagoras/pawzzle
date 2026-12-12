# F6.7 · Rifiniture dell’esperienza di gioco

F6.7 è chiusa dopo il ricollaudo F6.7c su iPhone reale. Il confronto iniziale usa la build di produzione `2a4ca57`. Il collaudo su Android reale resta da documentare. [Verbale di chiusura](../f67c/consegna.md#chiusura-f67) Il [verbale di chiusura F6.6 e F6](../f66/consegna.md#chiusura-f66-e-f6) conserva i risultati del collaudo precedente e le due verifiche VoiceOver ancora da eseguire.

Il collaudo su iPhone ha registrato 14 PASS e 2 FAIL. La rifinitura successiva porta l’onda a 700 ms e interviene su riavvio e ritorno dall’anteprima. [Consegna F6.7c](../f67c/consegna.md)

## Piano e interventi

1. Collegare l’onda allo stesso evento di creazione del tentativo che attiva il jingle.
2. Integrare la selezione diretta riusando la persistenza e l’anteprima a schermata intera.
3. Verificare Foundation, confrontare le build di produzione e acquisire le evidenze visive.

### F6.7a · Onda Risveglio

Una pulsazione CSS di **210 ms** raggiunge al picco **+9% di luminosità e +10% di saturazione**. Ogni ritardo è pari a 330 ms moltiplicati per la somma di riga e colonna e divisi per l’ultima diagonale. La durata nominale totale è quindi **540 ms** su tutte le griglie. L’effetto cromatico si applica ai soli pulsanti del tabellone e lascia intatte posizione, dimensioni e hitbox.

L’onda è disponibile anche con audio spento. Un gesto del giocatore, il passaggio in Prova, una richiesta di aiuto, l’uscita o la sospensione interrompono l’effetto. Il browser gestisce i tempi delle singole celle. La preferenza Microanimazioni e Riduci movimento governano la riproduzione.

Sequenza su Chromium, 390×844, griglia 10×10. I fotogrammi sono acquisiti fermando l’animazione CSS ai tempi indicati. [0 ms](onda-0ms.png) · [105 ms](onda-105ms.png) · [270 ms](onda-270ms.png) · [435 ms](onda-435ms.png) · [540 ms](onda-540ms.png)

### F6.7b · Collezione

La carta sbloccata attiva lo sfondo sul posto e aggiorna la scena e lo stato «In uso». Il pulsante di selezione espone nome e stato premuto. L’occhio è un pulsante indipendente da 44×44 CSS px con focus visibile. Dall’anteprima resta disponibile «Usa questo sfondo». Toccare la carta attiva è un’operazione senza scrittura. Le carte bloccate continuano a mostrare la soglia.

Confronto a 390×844 con entrambe le ambientazioni sbloccate. [F6.6d](collezione-prima.png) · [F6.7](collezione-dopo.png)

## Benchmark mirato

Confronto sequenziale delle build di produzione in Chromium e WebKit headless su Windows, a 390×844, con audio e microanimazioni attivi. Sei contesti nuovi per gestualità, griglia e build, in ordine A/B alternato. Sono 240 contesti in totale. Il Worker di produzione resta disponibile. Il carico della riserva può variare tra i contesti. Il primo accesso misura il tempo dalla navigazione alla disponibilità di «Continua». Le altre misure partono dall’evento di input e rilevano la mutazione DOM e un proxy visivo a due frame. Per il doppio tap si misura dal secondo rilascio, per il drag dal movimento che attraversa le celle. [Campioni grezzi](benchmark.json)

Riproduzione con `PAWZZLE_F67_RUNS=6` e `node scripts/benchmark-f67.js <dist-baseline> <dist-candidato>`. I percorsi si riferiscono a build ottenute con `npm run build`.

Valori in ms, nell’ordine **mediana / p95 / massimo**. Con sei campioni il p95 coincide con il massimo.

| Motore | Griglia | Scenario | n per build | DOM 2a4ca57 | DOM F6.7 | Frame 2a4ca57 | Frame F6.7 |
| --- | ---: | --- | ---: | --- | --- | --- | --- |
| Chromium | 7×7 | Primo accesso | 24 | 121.5 / 163.3 / 179.0 | 120.2 / 215.6 / 247.9 | — | — |
| Chromium | 7×7 | Apertura | 24 | 15.3 / 21.3 / 75.0 | 14.9 / 23.4 / 31.5 | 38.5 / 59.7 / 96.8 | 40.8 / 64.1 / 76.3 |
| Chromium | 7×7 | Tap | 6 | 1.5 / 2.7 / 2.7 | 1.4 / 2.0 / 2.0 | 7.3 / 11.0 / 11.0 | 20.4 / 30.0 / 30.0 |
| Chromium | 7×7 | Doppio tap | 6 | 1.1 / 1.7 / 1.7 | 1.8 / 2.6 / 2.6 | 25.7 / 30.5 / 30.5 | 23.6 / 28.4 / 28.4 |
| Chromium | 7×7 | Drag iniziale | 6 | 3.1 / 4.0 / 4.0 | 4.3 / 4.5 / 4.5 | 33.6 / 34.5 / 34.5 | 32.4 / 33.3 / 33.3 |
| Chromium | 7×7 | Drag dopo l’onda | 6 | 2.1 / 2.5 / 2.5 | 2.2 / 2.8 / 2.8 | 33.2 / 33.6 / 33.6 | 32.8 / 34.1 / 34.1 |
| Chromium | 7×7 | Prossimo livello | 6 | 2.2 / 3.3 / 3.3 | 2.8 / 3.5 / 3.5 | 26.1 / 29.2 / 29.2 | 27.5 / 28.1 / 28.1 |
| Chromium | 10×10 | Primo accesso | 24 | 118.8 / 177.1 / 202.7 | 118.4 / 127.1 / 129.1 | — | — |
| Chromium | 10×10 | Apertura | 24 | 14.8 / 22.9 / 23.7 | 15.1 / 19.6 / 20.5 | 42.1 / 60.0 / 65.7 | 46.7 / 56.5 / 63.5 |
| Chromium | 10×10 | Tap | 6 | 1.8 / 3.2 / 3.2 | 2.0 / 2.8 / 2.8 | 9.7 / 12.2 / 12.2 | 15.5 / 21.9 / 21.9 |
| Chromium | 10×10 | Doppio tap | 6 | 1.4 / 1.8 / 1.8 | 1.5 / 2.1 / 2.1 | 21.0 / 24.9 / 24.9 | 21.8 / 28.4 / 28.4 |
| Chromium | 10×10 | Drag iniziale | 6 | 3.6 / 3.7 / 3.7 | 5.1 / 6.1 / 6.1 | 33.2 / 33.8 / 33.8 | 32.9 / 34.1 / 34.1 |
| Chromium | 10×10 | Drag dopo l’onda | 6 | 2.4 / 3.1 / 3.1 | 2.6 / 4.7 / 4.7 | 33.1 / 34.2 / 34.2 | 33.6 / 34.1 / 34.1 |
| Chromium | 10×10 | Prossimo livello | 6 | 3.3 / 3.9 / 3.9 | 2.8 / 3.8 / 3.8 | 27.1 / 27.8 / 27.8 | 29.0 / 31.6 / 31.6 |
| WebKit | 7×7 | Primo accesso | 24 | 193.5 / 222.2 / 222.5 | 188.4 / 244.6 / 285.0 | — | — |
| WebKit | 7×7 | Apertura | 24 | 13.0 / 18.0 / 23.0 | 13.0 / 17.0 / 18.0 | 71.0 / 85.0 / 108.0 | 79.0 / 93.0 / 104.0 |
| WebKit | 7×7 | Tap | 6 | 3.5 / 4.0 / 4.0 | 3.0 / 4.0 / 4.0 | 33.5 / 43.0 / 43.0 | 33.0 / 41.0 / 41.0 |
| WebKit | 7×7 | Doppio tap | 6 | 3.0 / 3.0 / 3.0 | 3.0 / 3.0 / 3.0 | 38.0 / 45.0 / 45.0 | 29.5 / 43.0 / 43.0 |
| WebKit | 7×7 | Drag iniziale | 6 | 8.0 / 9.0 / 9.0 | 8.0 / 8.0 / 8.0 | 34.5 / 53.0 / 53.0 | 29.5 / 32.0 / 32.0 |
| WebKit | 7×7 | Drag dopo l’onda | 6 | 5.0 / 6.0 / 6.0 | 5.0 / 7.0 / 7.0 | 36.5 / 40.0 / 40.0 | 22.5 / 34.0 / 34.0 |
| WebKit | 7×7 | Prossimo livello | 6 | 19.5 / 20.0 / 20.0 | 19.0 / 28.0 / 28.0 | 72.5 / 87.0 / 87.0 | 61.5 / 102.0 / 102.0 |
| WebKit | 10×10 | Primo accesso | 24 | 196.0 / 268.0 / 270.3 | 193.0 / 233.5 / 260.2 | — | — |
| WebKit | 10×10 | Apertura | 24 | 15.0 / 24.0 / 24.0 | 15.0 / 22.0 / 23.0 | 83.5 / 120.0 / 135.0 | 93.0 / 122.0 / 126.0 |
| WebKit | 10×10 | Tap | 6 | 3.5 / 5.0 / 5.0 | 3.0 / 5.0 / 5.0 | 40.0 / 53.0 / 53.0 | 36.5 / 43.0 / 43.0 |
| WebKit | 10×10 | Doppio tap | 6 | 3.0 / 3.0 / 3.0 | 3.0 / 3.0 / 3.0 | 34.0 / 40.0 / 40.0 | 37.0 / 43.0 / 43.0 |
| WebKit | 10×10 | Drag iniziale | 6 | 8.0 / 9.0 / 9.0 | 7.5 / 9.0 / 9.0 | 37.5 / 60.0 / 60.0 | 40.0 / 55.0 / 55.0 |
| WebKit | 10×10 | Drag dopo l’onda | 6 | 5.0 / 6.0 / 6.0 | 5.5 / 7.0 / 7.0 | 34.0 / 36.0 / 36.0 | 28.5 / 34.0 / 34.0 |
| WebKit | 10×10 | Prossimo livello | 6 | 21.0 / 25.0 / 25.0 | 21.0 / 24.0 / 24.0 | 91.0 / 99.0 / 99.0 | 90.0 / 104.0 / 104.0 |

Il primo gesto è partito durante l’onda in tutti i 72 campioni F6.7 previsti. Nei 24 drag tardivi l’onda era conclusa. L’apertura ha mediane DOM entro 0,4 ms dalla baseline in tutti i gruppi. In Chromium il drag iniziale aggiunge 1,2–1,5 ms di mediana DOM, con proxy visivo allineato. Il primo tap in Chromium ha una mediana DOM di 1,4–2,0 ms e un aumento del proxy visivo di 13,1 ms su 7×7 e 5,8 ms su 10×10. In WebKit il proxy del primo tap è allineato o inferiore alla baseline, mentre cresce quello dell’apertura. Questi scarti del proxy sono inferiori a un intervallo da 60 Hz. La variabilità del proxy e la numerosità limitata lasciano la conferma della resa su hardware reale alla checklist.

Chromium ha osservato cinque long task per build su 60 contesti ciascuna, da 53 a 92 ms per la baseline e da 51 a 75 ms per F6.7, considerando l’intera finestra di misura. Per WebKit, la Long Tasks API non era esposta. I costi a freddo e la variabilità WebKit di F6.6 restano documentati nel [rapporto precedente](../f66/consegna.md#chiusura-f66-e-f6).

## Foundation

| Comando | Esito |
| --- | --- |
| `npm run lint` | PASS |
| `npm run format:check` | PASS |
| `npm run typecheck` | PASS |
| `npm run audit` | PASS con le eccezioni moderate già approvate |
| `npm test` | 228 PASS |
| `npm run build` | PASS |
| `npm run test:e2e -- --workers=2 --reporter=dot` | 323 PASS, 1 skip previsto del drag CDP su WebKit |

La suite conserva la copertura F6.6d e aggiunge 34 esecuzioni. La matrice dell’onda copre tutte le cinque griglie e le quattro viewport in entrambi i motori. Le fixture funzionano senza Worker e i casi di produzione includono la creazione del Worker, la transizione al livello successivo e la ripresa offline nell’ambientazione orbitale. La prova di drag durante l’onda usa input mouse nei due motori. Il drag touch e la resa acustica e visiva su hardware reale sono nella checklist.

## Checklist su iPhone e Android reali

- Avviare un nuovo tentativo su 7×7 e 10×10. Osservare la propagazione dall’angolo superiore sinistro e il ritorno alla palette originale.
- Durante l’onda, provare tap, doppio tap e drag in tentativi separati. Controllare che il primo gesto sia recepito, che la pulsazione sparisca e che i consueti feedback restino leggibili.
- Ripetere dopo «Prossimo livello» e «Ricomincia», anche dopo una sconfitta. Riprendere una partita dalla Home, ricaricare e tornare dal background. La ripresa resta senza onda.
- Verificare audio e Microanimazioni separatamente e con Riduci movimento. Aprire Prova e gli aiuti durante l’onda, verificando l’interruzione.
- In Collezione scegliere uno sfondo con un tap e verificare scena, «In uso» e permanenza nella schermata. Aprire e chiudere l’anteprima dell’altro con l’occhio. Verificare anche la scelta da anteprima.
- Ripetere offline con partita in corso. Controllare scelta, avanzamento e marcature dopo riapertura. Con un profilo parziale verificare che lo sfondo bloccato non sia selezionabile.
- Con VoiceOver e TalkBack verificare nomi, stato attivo, focus e separazione di carta e anteprima.
