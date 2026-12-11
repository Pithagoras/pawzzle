# Pawzzle · F6.6d Contrasto delle marcature e dell’HUD

La review tecnica di `6d0e88a` ha avuto esito favorevole. Il committente ha approvato la riorganizzazione dei test geometrici, le dipendenze attuali e le eccezioni moderate già autorizzate. Restano documentati e accettati in attesa del collaudo iPhone lo scarto cumulativo rispetto al pre-restyling, il costo di apertura in WebKit, il costo di avvio dell’AudioContext a processo freddo e la variabilità WebKit. [Rapporto e misure F6.6](consegna.md)

## Intervento e confronto

Croci e impronte ordinarie usano il contorno **#68402C** da **1 unità nel viewBox 60×60**. Per la croce il tratto locale è 0,74074074, compensato dalla scala interna preesistente 1,35. Il riempimento **#FFF9EF** è tracciato sopra il contorno di entrambe le forme. Questo lascia la parte esterna del tratto visibile e conserva i punti d’incrocio senza linee interne. Tracciati, trasformazioni, viewBox e dimensioni CSS sono quelli originali. La proposta iniziale usava 1,7 unità locali, pari a circa 2,30 nel viewBox della croce.

Il cuore vuoto in modalità Normale usa **#806658**. In Prova, e nella schermata di sconfitta, mantiene il contorno precedente. Cuori pieni, sigilli, medaglioni, palette, tempi delle microanimazioni, spaziatura e dimensioni delle celle conservano gli asset e le regole già approvati.

- [Palette completa con tutte e tre le varianti](contrasto/palette.png)
- [Tabellone 7×7 su 320×568](contrasto/tabellone-7.png)
- [Tabellone 10×10 su 320×568](contrasto/tabellone-10.png)

I confronti dei tabelloni sono catture Chromium del gameplay di produzione, affiancate alla scala originale. I tre pannelli riproducono le stesse marcature nei livelli 1 e 9. Il primo mostra anche il vecchio contorno del cuore vuoto, mentre il secondo e il terzo mostrano il nuovo. La proposta iniziale è ricostruita con lo spessore del confronto F6.6 sugli stessi tracciati.

## Rapporti aggiornati

Rapporti di luminanza relativa sRGB, arrotondati a due decimali.

| Regione | Colore | Contorno marrone | Riempimento avorio |
|---:|---|---:|---:|
| 0 | #EE9A54 | 3,98:1 | 2,14:1 |
| 1 | #66B37B | 3,52:1 | 2,42:1 |
| 2 | #F1CF3C | 5,82:1 | 1,46:1 |
| 3 | #A988E1 | 3,09:1 | 2,75:1 |
| 4 | #60B5E5 | 3,92:1 | 2,17:1 |
| 5 | #DF83C2 | 3,46:1 | 2,46:1 |
| 6 | #A7CE4D | 4,91:1 | 1,73:1 |
| 7 | #C9A585 | 3,90:1 | 2,18:1 |
| 8 | #4BC6B6 | 4,26:1 | 1,99:1 |
| 9 | #E87889 | 3,17:1 | 2,68:1 |

Sul banner Normale `#E7E1D6` il cuore vuoto passa da **1,55:1 a 4,08:1**. In Prova rimane **3,98:1** sul banner `#643D8F`. Il precedente **1,93:1** era misurato sull’avorio.

Il rapporto del contorno descrive due colori uniformi. Con una cella di circa 27 CSS px, l’immagine occupa il 94% della cella e un’unità del viewBox corrisponde a circa 0,42 CSS px, di cui circa la metà rimane oltre il riempimento. L’antialiasing rende il tratto più discreto, soprattutto sul 10×10. Le misure e le catture non costituiscono una verifica di conformità WCAG. La leggibilità effettiva resta da valutare su iPhone alla scala di gioco. [WCAG 2.2, contrasto non testuale](https://www.w3.org/TR/WCAG22/#non-text-contrast)

## Prestazioni mirate

`node scripts/benchmark-reactivity.js dist-regression/f66d-baseline dist` confronta `6d0e88a` e la build F6.6d su Chromium e WebKit headless per Windows. Il test usa Il rifugio, griglie 7×7 e 10×10, viewport 390×844, Worker attivo e inattivo, due contesti per condizione e build. I dati distinguono mutazione DOM, proxy visivo a due frame e primo campione. Il confronto include 1.072 campioni a caldo e 128 primi campioni. [Dati e distribuzioni](contrasto/benchmark.jsonl)

Esempio Chromium, 10×10 e Worker attivo. Valori frame in ms come mediana / p95 / massimo.

| Gesto | n per build | F6.6 | F6.6d |
|---|---:|---:|---:|
| Inserimento | 22 | 28,45 / 29,60 / 29,70 | 28,90 / 30,40 / 30,80 |
| Rimozione | 22 | 28,05 / 29,80 / 29,90 | 28,75 / 29,90 / 30,10 |
| Doppio tap | 16 | 27,20 / 27,90 / 27,90 | 26,20 / 28,00 / 28,00 |
| Trascinamento | 10 | 33,70 / 34,30 / 34,30 | 33,30 / 34,80 / 34,80 |

In Chromium l’aumento maggiore del p95 visivo fra i quattro gesti e le condizioni è 1,1 ms. Il benchmark registra un long task da 107 ms nella baseline e nessuno nel candidato. Il metodo aggrega i long task della sessione e non attribuisce quello della baseline a un’operazione. WebKit per Windows non espone la misura dei long task. Sul 7×7 WebKit il primo giro ha rilevato p95 del drag 49→93 ms con Worker inattivo e 54→87 ms con Worker attivo. Questi gruppi hanno n=10 e p95 coincidente con il massimo.

La ripetizione WebKit ha usato la sola griglia 7×7 e sette contesti per build in ciascuno dei due stati del Worker. Con 35 campioni a caldo per condizione, il p95 del drag passa da 52 a 51 ms con Worker inattivo e da 54 a 55 ms con Worker attivo. I p95 DOM corrispondenti passano da 24 a 21 ms e da 30 a 29 ms. Gli scarti di coda del primo giro non si sono riprodotti. [Ripetizione WebKit 7×7](contrasto/benchmark-webkit-7.jsonl)

## Foundation e collaudo

Sono passati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm test` e `npm run build`. Audit con le sole eccezioni moderate autorizzate. **228 test unitari passati.** `npm run test:e2e -- --workers=2 --reporter=list`, con `CI=true`, Chromium e WebKit iPhone e le baseline locali di aggiornamento PWA, ha registrato **289 PASS e 1 SKIP** previsto per il drag CDP. Include i 285 casi già passati in F6.6 e quattro esecuzioni aggiuntive per il contrasto.

I nuovi test usano le griglie 7×7 e 10×10 a 320×568. Verificano la presenza del contorno nei pixel rasterizzati del simbolo, i margini dell’immagine, il picco di espansione del timbro e del cuore, la separazione fra cuori e la stabilità del tabellone e dell’HUD in coordinate di documento. Verificano anche il ritorno al contorno precedente in Prova.

Per la review conclusiva su iPhone, controllare le marcature alla scala di gioco soprattutto sul 10×10, sulla regione gialla e sulla viola. Confrontare i cuori pieni e vuoti in Normale e Prova durante il gioco e al picco dell’animazione. Il collaudo prolungato e le criticità residue rimangono nel [rapporto F6.6](consegna.md#checklist-separata-su-iphone-reale).
