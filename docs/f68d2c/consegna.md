# F6.8d.2c · Impaginazione delle spiegazioni estese

La review di Alberto e ChatGPT ha approvato i testi e le evidenze di [F6.8d.2b](../f68d2b/consegna.md) e la correzione [F6.8d.1](../f68d1/consegna.md). Prima dell’intervento main locale era pulito a 5743ebe, origin/main a cf25aa2. Commit applicativo fbd9068. Nessun push o deploy.

## Criterio di lettura

Quando una T7 include conseguenze intermedie, il titolo e i paragrafi occupano tutta la larghezza utile. «Ho capito» segue la conclusione, a destra. È una scelta determinata dalla prova alla sua apertura, senza misurazioni del DOM né soglie di caratteri. Tutte le sette T7 certificate sono multiparagrafo. La T7 diretta isolata e i messaggi T1–T6 conservano la disposizione compatta, compresa la variante a colonna singola sotto 360 px. T2-05 a 414 px richiede ancora un breve scorrimento. Il confronto non ha motivato una seconda regola per i testi lunghi su un solo paragrafo.

[spotlight.ts](../../src/presentation/spotlight.ts) compone la stessa sequenza di parole e separatori come parti semplici o in grassetto. I punti di enfasi provengono dall’ipotesi iniziale, dalla posizione obbligata di ciascuna T2 pertinente e dall’istruzione reale finale. Le esclusioni intermedie restano in peso normale. [LogicalHintPanel.tsx](../../src/presentation/LogicalHintPanel.tsx) rende stringhe e strong con React senza interpretare HTML. [style.css](../../src/presentation/style.css) usa il peso 800 del carattere esistente e conserva la riga di separazione tra paragrafi. Nessun cambio a deduzioni, selettore, prova conservata, azioni, persistenza o saldo.

![T7-07, prima e dopo](confronti/T7-07-414.png)

## Altezza dell’intera pagina

Ogni cella indica prima → dopo in pixel CSS. Le misure usano document.documentElement.scrollHeight a font e immagini caricati nella stessa vista di regressione Game. Ogni collegamento apre una tavola Chromium a pagina completa con intestazioni esterne al gioco. Per WebKit è stato usato Playwright desktop con le stesse dimensioni CSS. Nessuna misura su telefono fisico.

| Caso | Viewport | Chromium | WebKit |
|---|---|---:|---:|
| [T7-05](confronti/T7-05-320.png) | 320×568 | 1455 → 1455 | 1455 → 1455 |
| [T7-05](confronti/T7-05-414.png) | 414×848 | 1559 → 1425 | 1578 → 1425 |
| [T7-05](confronti/T7-05-430.png) | 430×932 | 1609 → 1475 | 1609 → 1475 |
| [T7-06](confronti/T7-06-320.png) | 320×568 | 1436 → 1436 | 1436 → 1436 |
| [T7-06](confronti/T7-06-414.png) | 414×848 | 1540 → 1407 | 1559 → 1407 |
| [T7-06](confronti/T7-06-430.png) | 430×932 | 1590 → 1457 | 1590 → 1457 |
| [T7-07](confronti/T7-07-320.png) | 320×568 | 1455 → 1455 | 1455 → 1455 |
| [T7-07](confronti/T7-07-414.png) | 414×848 | 1559 → 1425 | 1596 → 1425 |
| [T7-07](confronti/T7-07-430.png) | 430×932 | 1609 → 1475 | 1609 → 1475 |
| [T7-01](confronti/T7-01-414.png) | 414×848 | 1034 → 994 | 1034 → 994 |
| [T7-02](confronti/T7-02-414.png) | 414×848 | 940 → 938 | 940 → 938 |
| [T7-03](confronti/T7-03-414.png) | 414×848 | 1053 → 1013 | 1071 → 1013 |
| [T7-04](confronti/T7-04-414.png) | 414×848 | 1184 → 1107 | 1184 → 1107 |

A 320 px il testo sfruttava già tutta la larghezza. Cambiano l’enfasi e l’allineamento del pulsante. A 414 e 430 px le tre pagine più lunghe si accorciano di 133–171 px. Rimane necessario scorrere volontariamente per leggere la conclusione. La posizione finale del pulsante evita che sembri terminata una spiegazione ancora in corso.

## Verifiche

- npm run lint, npm run typecheck, npm run build e npm run audit superati. Audit con le sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build.
- npm run format:check segnala i 37 file preesistenti estranei al diff nel checkout Windows. Controllo completo superato sull’albero Git della candidata estratto con core.autocrlf=false e fine riga LF.
- npm test supera 264 test in 25 file. Riutilizzate le evidenze deduttive [sui sette casi T7](../f68d2b/t7.md). Confrontati con i dati locali F6.8d.2b i 688 prefissi e la variante T2-06. Testi integrali, passi, suggerimenti, azioni, indici illuminati e sottosequenze sono rimasti identici.
- npm run test:e2e -- hint-layout hints.spec --workers=3 supera 70/70 su Chromium e WebKit. [Matrice geometrica ampliata](../../tests/e2e/hint-layout.spec.ts) alle sette T7 e alla T2 monocella. Controllati testo DOM, numero e posizione dei grassetti iniziale e finale, larghezza, pulsante sotto il testo a destra, raggiungibilità, fine del testo accessibile, assenza di clipping, sovrapposizioni, overflow orizzontale e scroll all’apertura. Verificati anche stabilità della griglia, oscuramento di cornice e interstizi, Spotlight, X vuote, marcature, ripristino e interazioni.
- Misure locali prima e dopo su entrambi i motori con stati e suggerimenti delle [schede approvate](../f68d2b/schede.md). Controllati testo, indici di regione, illuminazione e anteprime. I PNG Chromium a 414×848 di T2-01, [T2-05](confronti/T2-05-414.png), T2-06, T4-02 e T6-03 coincidono byte per byte fra le due versioni. Il commit documentale comprende questo verbale e 14 confronti PNG.

## Raccomandazione

Dopo review favorevole di Alberto e ChatGPT e superamento della Foundation CI, pubblicare insieme F6.8d.1, F6.8d.2b e F6.8d.2c per il ricollaudo privato. Verificare su iPhone cornice e interstizi, lettura delle posizioni in grassetto, scorrimento fino alla conclusione e ritorno alle gesture. Restano aperti il FAIL fisico dell’oscuramento, il collaudo Android e il playtest qualitativo. F6.8, EXP11.6d ed EXP11 restano aperte. Nessuna altra fase avviata.

## Ricollaudo fisico F6.8 su iPhone

Esito comunicato da Alberto sulla stabile 155e318 **7 PASS, 0 FAIL, 2 N.E.** Il precedente FAIL sull’oscuramento di cornice e interstizi è risolto su dispositivo. Le due verifiche sulle T7 articolate restano non eseguite. Restano aperti il collaudo Android e il playtest qualitativo. F6.8, EXP11.6d ed EXP11 rimangono aperte.
