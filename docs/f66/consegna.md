# Pawzzle · F6.6 Rifinitura e consolidamento

F6.6 e F6 sono chiuse dopo il collaudo del committente su iPhone reale. [Chiusura F6.5](../f65/consegna.md#chiusura-f65)

## Piano seguito

1. **F6.6a.** Integrare Risveglio nella riproduzione esistente, ridisegnare Impostazioni e misurare il contrasto senza modificare i simboli di gioco.
2. **F6.6b.** Confrontare le build, isolare il costo di apertura audio, dividere la matrice WebKit in casi indipendenti e rivalutare l’audit.
3. **F6.6c.** Provare aggiornamento e offline con dati persistiti, eseguire sessioni prolungate e Foundation, raccogliere le verifiche per iPhone.

## F6.6a · Jingle e Impostazioni

Solo `A-risveglio.wav` è stato estratto da `pawzzle-jingle-inizio.zip`. SHA-256 archivio `e9af2994ca5e1fb8857b4246d1c923828e0aa111893b7d1eaee4ad21169c7d5a`. SHA-256 WAV `d73d23101ed5d6db2324add38a3a705a01b21cbb8947d7ea6091b0e102a5b4f3`. WAV PCM mono 44.100 Hz, 16 bit, 850 ms, 75.014 byte. Il precache comprende gli [altri sette effetti](../f65/rifinitura-audio.md#inventario-definitivo) e il jingle.

Il jingle è associato alla creazione del tentativo, compresa la vittoria seguita da Prossimo livello e il riavvio esplicito. La ripresa mantiene il tentativo e prepara solo i buffer. La finestra iniziale di disponibilità del jingle è 350 ms e non ritarda l’accesso. L’interazione sonora e il cambio di modalità Prova interrompono il jingle e cancellano un eventuale avvio pendente. La navigazione ferma l’audio precedente. Rimangono un contesto condiviso, i buffer riutilizzati, gli switch esistenti, il guadagno e i 100 ms per il drag.

Impostazioni presenta pannelli allineati, switch nativi con ruolo semantico, descrizioni accessibili, stato indicato dalla posizione del cursore e guida espandibile. Il logo e il comando Home riusano il kit approvato. Le icone delle nuove righe usano i token del kit. Le due scene si conservano tornando alla Home. Gli screenshot di Orizzonte orbitale mostrano il controllo aptico con disponibilità simulata in Chromium.

| Viewport | Il rifugio | Orizzonte orbitale |
|---|---|---|
| 320×568 | [Screenshot](screenshots/il-rifugio-320.png) | [Screenshot](screenshots/orizzonte-orbitale-320.png) |
| 390×844 | [Screenshot](screenshots/il-rifugio-390.png) | [Screenshot](screenshots/orizzonte-orbitale-390.png) |
| 430×932 | [Screenshot](screenshots/il-rifugio-430.png) | [Screenshot](screenshots/orizzonte-orbitale-430.png) |
| 1280×900 | [Screenshot](screenshots/il-rifugio-1280.png) | [Screenshot](screenshots/orizzonte-orbitale-1280.png) |

### Accessibilità

Rapporti di luminanza sRGB sui token CSS e sui riempimenti o contorni SVG effettivamente usati. L’avorio delle marcature su giallo è **1,46:1**. Il cuore vuoto su avorio è **1,93:1** come nel riferimento storico. Nel gioco corrente il cuore vuoto è **1,55:1 in Normale** sul banner `#e7e1d6` e **3,98:1 in Prova** sul viola. Croce e impronta sono simboli funzionali. I cuori comunicano lo stato, con conteggio accessibile in parallelo.

In Impostazioni il testo su avorio è **11,19:1**, il terracotta su avorio **4,02:1**, lo stato neutro su avorio **5,23:1**, il contorno di focus viola su avorio **7,69:1**. Le etichette attivano l’intera riga (almeno 56 CSS px), ciascuno switch misura 44×26 CSS px. Gli E2E verificano nome, descrizione, stato, focus, tastiera e persistenza. Il test esistente verifica Riduci movimento. Sono controlli mirati relativi a WCAG 2.2 1.4.3, 1.4.11, 2.4.7, 2.5.8 e 4.1.2. L’effettivo annuncio VoiceOver appartiene al collaudo su dispositivo. [WCAG 2.2](https://www.w3.org/TR/WCAG22/)

La [proposta grafica attuale e dopo](proposta-contrasto.svg) applica un contorno `#68402c` alle marcature avorio. Il rapporto **5,82:1** riguarda il contorno contro il giallo, asterisco in figura. La proposta usa `#806658` per il cuore vuoto in Normale, **4,08:1**, preservando il contorno attuale in Prova. Le modifiche sono illustrate per approvazione e restano fuori dalla build. Contrastare adeguatamente le forme richiede anche il riscontro alla scala reale di gioco.

## F6.6b · Dipendenze e geometria

Produzione npm usa React e React DOM 19.3.1, con scheduler transitivo. `npm audit --omit=dev --json` ha registrato zero advisory. Sviluppo usa Node 24.13.0 in locale e Node 24 in CI, Vite 8.4.1, vite-plugin-pwa 2.0.0, Workbox 7.4.1 e Playwright 1.65.2 nella stessa versione del container CI. L’audit completo ammette le eccezioni moderate esistenti per glob, minimatch, vite-plugin-pwa e workbox-build. Il fix automatico propone vite-plugin-pwa 1.1.0, un cambio di major. Workbox 7.4.1 è l’ultima versione interrogata e richiede glob ^11.0.1. Le versioni di glob fuori dalla catena vulnerabile esulano da questo intervallo. Vite 8.4.2 risulta disponibile e non risolve la catena Workbox. Il lockfile, `npm ci` in CI e il workflow restano ai riferimenti esistenti.

Il vecchio caso geometrico eseguiva cinque taglie in un unico budget di 30 s. Per ciascuna taglia effettuava navigazione, pulizia e reload, decodifica del secondo sfondo, interrogazioni del DOM, Prova e completamento. I timeout si verificavano negli ultimi doppi tap o nello scroll alla vittoria. La suite ora usa venti casi per browser con contesto nuovo, uno per viewport e taglia. Elimina la seconda navigazione per caso e mantiene tutte le asserzioni e il limite di 30 s.

## F6.6c · Aggiornamento e sessione

L’aggiornamento da `1d1be42` copre anche un’altra finestra aperta, profilo procedurale con riserva completa, aiuti, cronologia Prova e timer. Un secondo caso confronta i digest degli otto WAV via fetch offline, compreso il jingle, e verifica i dati dopo riapertura. La suite include aggiornamento degli sfondi, decodifica e cache delle risorse grafiche, salvataggi non scrivibili, reset, riserva e ripristino.

## Prestazioni cumulative

A è la build pre-restyling `c56dba4` già archiviata in `dist-regression/f62-baseline`. B è la build ricostruita con Vite da un archivio Git di `1d1be42`. C è la build finale F6.6. A ha il catalogo e i gesti comparabili e usa il layout antecedente al restyling. Precede le ambientazioni, le microanimazioni e l’audio F6.5. La condizione Orizzonte orbitale confronta quindi B e C. L’apertura del livello successivo è misurata nella sequenza statica Il rifugio, per evitare di includere la generazione del puzzle nel tempo di apertura.

`node scripts/benchmark-reactivity.js --f66 dist-regression/f62-baseline dist-regression/f66-b dist`, due contesti per condizione (`PAWZZLE_REACTIVITY_RUNS=2`), ordine ruotato, con `PAWZZLE_REACTIVITY_EFFECTS=off` e `on`. Chromium 159.0.8154.6 e WebKit 27.2 headless su Windows, viewport 390×844, griglie 7×7 e 10×10, Worker con carico riproducibile e inattivo. Il proxy visivo usa due callback di frame dopo la mutazione osservata. Le misure DOM, mediana, p95, massimo, numerosità, primo campione e long task sono nei dati. Totale **6.320 campioni di gameplay**, **160 primi accessi** e **96 aperture del livello successivo**. I gruppi da due campioni hanno p95 uguale al massimo. [Effetti disattivati](benchmark-off.jsonl) · [Effetti attivi](benchmark-on.jsonl)

Esempio con effetti attivi, Chromium, 10×10, Il rifugio, Worker attivo. Valori frame in ms come mediana / p95 / massimo.

| Operazione | n per build | A | B | C |
|---|---:|---:|---:|---:|
| Inserimento | 24 | 29,20 / 30,80 / 31,10 | 28,80 / 30,00 / 30,30 | 29,05 / 30,40 / 31,60 |
| Rimozione | 24 | 29,35 / 30,60 / 30,80 | 28,95 / 30,30 / 30,30 | 28,80 / 30,20 / 30,30 |
| Doppio tap | 18 | 27,00 / 29,60 / 29,60 | 26,10 / 28,10 / 28,10 | 26,35 / 28,40 / 28,40 |
| Drag | 12 | 33,20 / 34,00 / 34,00 | 33,55 / 34,90 / 34,90 | 33,85 / 34,80 / 34,80 |
| Conferma Prova | 2 | 27,55 / 27,60 / 27,60 | 30,50 / 30,70 / 30,70 | 28,45 / 29,10 / 29,10 |
| Vittoria | 2 | 27,30 / 27,70 / 27,70 | 25,75 / 25,90 / 25,90 | 26,25 / 26,60 / 26,60 |
| Primo accesso | 2 | 37,65 / 38,20 / 38,20 | 40,15 / 41,20 / 41,20 | 45,35 / 45,40 / 45,40 |
| Nuovo livello | 2 | 28,50 / 29,20 / 29,20 | 27,85 / 28,50 / 28,50 | 27,65 / 27,70 / 27,70 |

In Chromium l’aumento massimo del p95 di C rispetto a B a gioco aperto è 2,4 ms con effetti attivi. In WebKit le differenze cumulative rispetto ad A sono più visibili nell’apertura. Per il 10×10 con Worker attivo il primo accesso ha p95 in A/B/C di 45/107/121 ms a effetti disattivati e 36/104/121 ms a effetti attivi. Nella stessa cella della matrice, il p95 DOM a effetti attivi è 9/16/24 ms. La parte maggiore dello scarto riguarda i frame successivi al commit DOM. Per il livello successivo C è più lento di B nel giro disattivato (117 contro 70 ms) e più veloce in quello attivo (81 contro 148 ms). La ripetizione del divario A/B indica un costo cumulativo già presente prima di F6.6. Il confronto B/C lascia visibile la variabilità WebKit e il campione di apertura è ridotto. Nessuna modifica prestazionale al layout di gioco è stata applicata sulla base di questi scarti.

La ripetizione mirata WebKit con `--f66 --worker-10`, cinque contesti per build e ambientazione e le preferenze attive, conferma lo scarto cumulativo rispetto ad A. Nel Rifugio le mediane di primo accesso A/B/C sono 32/85/83 ms e i p95 36/126/107 ms. In Orizzonte orbitale le mediane B/C sono 100/92 ms e i p95 119/94 ms. Il precedente scarto del primo accesso a sfavore di C non si riproduce. Per il livello successivo nel Rifugio, le mediane A/B/C sono 22/119/134 ms e i p95 32/142/147 ms. Il differenziale B/C cambia direzione tra le campagne. Nella stessa ripetizione, il p95 del drag nel Rifugio è 59/87/70 ms e quello del doppio tap è 30/58/58 ms. In Orizzonte orbitale il massimo del doppio tap di B arriva a 229 ms, con p95 59 ms e mediana 38 ms, a fronte di 59/57/38 ms in C. Questi risultati mantengono aperta la variabilità desktop senza indicare un intervento mirato sul codice F6.6. I dati includono n, mediana, p95 e massimo per DOM e frame. [Ripetizione WebKit](benchmark-webkit-ripetizione.jsonl)

### Audio a freddo

F6.5 aveva osservato un task di **116 ms** nel giro principale. Nel giro mirato, un task di **86 ms** sul comando Continua conteneva **61,2 ms** nel costruttore nativo. Nel confronto F6.6 il primo contesto audio di B in un processo nuovo ha riprodotto il fenomeno: **72 ms** di task a Continua, di cui **47,8 ms** di costruttore. Un caso su 16 contesti B con audio attivo. Negli altri contesti B il minimo osservato è 3,3 ms. In C il costruttore è 3,2–7,1 ms e gli otto buffer sono pronti in 44,2–58,9 ms dopo Continua. I 16 contesti C usavano lo stesso processo del gruppo e la sua prima inizializzazione audio era già avvenuta in B. L’assenza di task in C in questo giro non dimostra l’eliminazione del costo a processo freddo.

Una prova separata ha alternato tre nuovi processi Chromium per B e tre per C, sul primo livello. Il long task di ingresso è presente in 3/3 processi per build, 88–96 ms in B e 87–93 ms in C. Il costruttore occupa 60,9–66,5 ms in B e 55,0–60,8 ms in C. Il successivo primo tap ha mutato il DOM in 2,4–3,0 ms in B e 2,0–2,5 ms in C. [Misure a processo freddo](audio-processo-freddo.jsonl)

Il costo è sull’entrata, prima della disponibilità della prima cella. Nei campioni a gioco aperto la marcatura e la prima chiamata audio restano distinte. La riproduzione rispetta il gesto di attivazione, le operazioni di gioco non attendono la decodifica e la fase mantiene l’inizializzazione esistente. WebKit headless su Windows non espone AudioContext o Long Tasks API. I risultati desktop non verificano il costo o l’autonomia su iPhone.

## Sessione procedurale e risorse

`PAWZZLE_BENCHMARK_MEMORY=1 node scripts/benchmark-integration.js 2` ha riempito la riserva in 2/2 contesti con Worker attivo (mediana 1.114 ms). La sessione a seed fisso ha eseguito dieci passaggi procedurali offline, zero casi con riserva vuota alla vittoria e assegnazione mediana 38,9 ms, p95 e massimo 48,1 ms. Il benchmark separato dei livelli 101–120 ha avuto 19 esiti pronti e un esaurimento al livello 111, entro i limiti esistenti. I test coprono Riprova. Nessuna modifica al generatore.

Il campionamento CDP dopo GC passa da 3,23 a 4,11 MB di heap JS. Dopo la prima transizione i documenti si stabilizzano a 35 e i nodi oscillano fra 688 e 785. Il campione breve mostra crescita iniziale e incrementi più piccoli in seguito. Serve osservazione più lunga per distinguere cache di avvio e crescita persistente. Gli E2E con sorgenti strumentate coprono tre vittorie offline, navigazione e ripristino. Nella sessione sono stati osservati un contesto, otto decodifiche, al massimo una sorgente attiva e zero sorgenti dopo Home. [Misure della sessione](sessione-procedurale.jsonl)

## Peso di produzione

| Build | File complessivi in byte | Precache |
|---|---:|---:|
| A · Prima del restyling | 352.286 | 9 voci, 327,86 KiB |
| B · F6.5a.1 | 1.877.308 | 29 voci, 1.809,36 KiB |
| C · F6.6 | 1.955.424 | 30 voci, 1.885,70 KiB |

Da B a C l’incremento è 78.116 byte. Il WAV pesa 75.014 byte. Il bundle principale di C pesa 96,00 kB gzip e il CSS 3,98 kB gzip secondo Vite.

## Foundation

Sono passati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit`, `npm test` e `npm run build`. I test unitari hanno registrato **228 PASS**. Un `npm ci` in directory isolata ha installato 466 pacchetti dal lockfile e riportato le quattro voci moderate già ammesse dal gate.

`npm run test:e2e -- --workers=2 --reporter=list`, con `CI=true`, progetti Chromium e WebKit iPhone e baseline PWA, ha dato **285 PASS e 1 SKIP** previsto per il drag CDP. La verifica locale usa Windows e le versioni del repository. Nelle due Foundation, i cinque casi WebKit a 1280×900 sono passati con massimi rispettivamente di 6,9 e 4,9 s. La verifica mirata con `--repeat-each=3 --workers=2` ha registrato **15/15 PASS**, massimo 5,0 s. Il timeout di 30 s resta per caso.

## Checklist separata su iPhone reale

- [ ] Annotare modello, versione iOS, modalità Safari o installata e condizioni di prova. Giocare una sessione prolungata in entrambe le ambientazioni, con audio e microanimazioni attivi e disattivati.
- [ ] Provare primo avvio, nuovo livello, riavvio volontario e dopo sconfitta. Confermare che Risveglio ceda al gioco e sia silenzioso durante la ripresa, in offline e al ritorno dal background.
- [ ] Ripetere sequenze di tap, doppio tap e drag su 7×7 e 10×10 mentre il Worker riempie la riserva. Usare Prova, Undo, aiuto, reset e passaggio tra più livelli.
- [ ] Aggiornare da F6.5a.1 con una seconda finestra aperta. Controllare timer, preferenze, riserva, marcature, ambientazione attiva e gli otto suoni dopo riapertura offline.
- [ ] Con VoiceOver verificare i nomi e gli stati degli switch, il focus, la guida, le marcature e il conteggio vite. Con Riduci movimento verificare che gli effetti siano soppressi.
- [ ] Valutare i campioni grafici a dimensione reale e annotare i casi di leggibilità. Registrare eventuali ritardi di avvio, variazioni termiche o consumo percepito durante la sessione.

## Rifinitura F6.6d

Il committente ha approvato il contorno marrone sottile delle marcature e il nuovo contorno del cuore vuoto in Normale. I campioni di riferimento precedenti rimangono nella proposta. [Confronti e verifiche su palette e tabelloni](contrasto.md)


## Chiusura F6.6 e F6

La baseline applicativa consolidata è `2a4ca57`. La pipeline GitHub della build collaudata si è conclusa con successo. [CI e GitHub Pages](https://github.com/Pithagoras/pawzzle/actions/runs/48879967136)

Il committente ha registrato 45 verifiche su iPhone reale, con 43 PASS, 0 FAIL e 2 non eseguite.

| Area | PASS |
| --- | ---: |
| Aggiornamento e persistenza | 5/5 |
| Jingle Risveglio | 8/8 |
| Impostazioni | 6/6 |
| Contrasto e grafica | 9/9 |
| Reattività e sessione prolungata | 9/9 |
| Offline e accessibilità | 6/8 |

Le due verifiche non eseguite riguardano esclusivamente VoiceOver e sono state considerate non bloccanti dal committente. Rimangono da verificare su dispositivo e il collaudo non attesta la conformità WCAG.

Sono approvati il contrasto definitivo, il jingle, il restyling delle Impostazioni e il consolidamento prestazionale. Il committente accetta lo scarto cumulativo rispetto alla baseline precedente al restyling, il costo di apertura in WebKit, il costo di inizializzazione dell’AudioContext a freddo e la variabilità WebKit documentati nel rapporto. Le misurazioni desktop conservano i limiti indicati sopra.
