# Pawzzle · Consegna artistica integrata F6.1

[Tavola di collaudo](mockups.html) · [Manifesto v1](backgrounds-manifest.json) · [Direzione artistica](direzione-artistica.md)

## Provenienza e inventario

La cartella C:/pawzzle/art-delivery non era presente. La consegna è stata trovata in Documents/pawzzle/art-delivery del committente. Lo ZIP v1 ha SHA-256 2acb6aadfac52cf907c3887a0fd1384815ca6f03e550f6e9642577d6bd5296a9. I 56 file estratti corrispondono byte per byte allo ZIP. Autori individuali e condizioni di licenza degli asset non sono specificati nella consegna. L’inventario registra la provenienza dal committente e l’approvazione per il mockup F6.1.

| Percorso nel kit | Inventario | Ruolo nella tavola |
|---|---|---|
| tokens/ | Palette CSS/JSON e misure dei contrasti | CSS originale per colori, geometria e dimensioni minime, documenti per confronto. |
| marks/ | Quattro SVG | Pennellata, A timbro, sigillo rosso, sigillo dorato. |
| hud/ | 20 SVG dei medaglioni e due cuori | Medaglioni pending e complete 00–09, vite piene e vuote. |
| icons/ | 12 SVG | Comandi Contorno, mantenendo colore e geometria forniti. |
| brand/ | Sei SVG e sei PNG | Logo positivo in tavola, varianti e master archiviati, icona Carta stampata 192 in confronto. PNG 180, 192, 512 e 1024, maskable 192/512. |
| README.md, VERIFICHE.txt, studio.html | Specifica, riscontri e tavola consegnata | Riferimenti originali, studio separato dal mockup applicativo. |

I 44 SVG sono XML validi. I sei PNG del kit corrispondono alle risoluzioni dichiarate. Il lettering Storybook consegnato è vettorializzato. Nel kit è documentata la scelta originaria di Noto Serif Bold con adattamento dei tracciati. Nunito Sans rimane la proposta funzionale e nessun font è stato aggiunto alla tavola. [README del kit](art/ui-kit/README.md) · [Tavola del kit](art/ui-kit/studio.html)

I PNG originali delle scene restano separati nella cartella di consegna.

| Originale | SHA-256 |
|---|---|
| rifugio_accogliente_con_gatto_addormentato.png | 6f5d6cd4a652a944258c54311f5812ded9b1040c2889a08f079b1f8e8bc2e4fd |
| osservatorio_spaziale_tra_le_stelle.png | 32a0d2175cea47e887a96bb21c41ba16e0e975efd740acf4edcd840be043aa1f |

## Forma tecnica delle immagini

Esportazione lossy tramite Canvas WebP in Chromium 159.0.8154.6, con dimensioni intrinseche conservate, senza crop o upscaling. Miniatura da 300 px di larghezza, altezza arrotondata a 533 px, ridimensionamento di qualità alta dal PNG e qualità WebP 0,86. Gli export conservano la composizione e nessun elemento della scena è stato ritoccato.

| Scena | Originale | Peso originale | WebP pieno | Peso pieno | Miniatura | Peso miniatura | Riduzione pieno |
|---|---:|---:|---:|---:|---:|---:|---:|
| Il rifugio | 941×1672 | 2.997.997 B | 941×1672, q 0,93 | 611.980 B | 300×533, q 0,86 | 60.676 B | 79,59% |
| Orizzonte orbitale | 941×1672 | 2.718.084 B | 941×1672, q 0,93 | 468.788 B | 300×533, q 0,86 | 46.966 B | 82,75% |

| Qualità pieno | Il rifugio, byte / PSNR RGB | Orizzonte orbitale, byte / PSNR RGB |
|---|---:|---:|
| 0,76 | 278.626 / 32,09 dB | 212.738 / 33,06 dB |
| 0,86 | 418.074 / 33,92 dB | 315.684 / 34,87 dB |
| 0,93 | 611.980 / 35,17 dB | 468.788 / 36,15 dB |

Il PSNR confronta campioni RGB dei due raster decodificati alla stessa risoluzione. Il confronto visivo ha usato immagini intere e porzioni di controllo. A 0,76 si attenuano dettagli del tappeto, delle superfici lignee e del cielo stellato. La qualità 0,86 recupera parte del dettaglio. È stata scelta 0,93 per le immagini piene, dove conta anche l’osservazione ravvicinata. I due pieni insieme restano sotto 1,1 MB decimali. Verificare anche zoom, dettagli fini e resa dello schermo su iPhone.

## Manifesto e offline

Il manifesto v1 contiene entrambe le immagini disponibili e usa gli ID come chiavi stabili del profilo futuro. La tavola integra una copia degli stessi dati per aprirsi direttamente da file locale, dove un fetch JSON può essere limitato dal browser. I due documenti sono confrontati nella verifica. L’aggiunta di una nuova voce richiede approvazione della soglia, asset e aggiornamento del manifesto, senza migrazione per ogni ID. Le descrizioni e le alternative testuali non indicano la posizione dei gatti. [Manifesto](backgrounds-manifest.json)

## Risultati delle verifiche

- Chromium e WebKit, a 320×568, 390×844, 430×932 e 1280×900. Nove viste e controllo 6×6 legacy con risorse locali decodificate offline, nessuna richiesta remota, risorsa mancante o overflow orizzontale. Anche lo studio consegnato si apre offline.
- Tabelloni con 36, 49 o 100 celle, separatore 2 px, angolo visivo da 6 px e altezza/larghezza quadrata. Posizione e larghezza 10×10 stabili tra Normale, Prova e vittoria con o senza sblocco. Comandi del mockup da almeno 44×44 CSS px.
- Medaglioni 6/7/10 e indice coerente con Vivace. In Prova i riferimenti dei medaglioni coincidono con Normale anche con una nuova ipotesi e una cella svuotata. Le etichette descrivono regioni, marcature e vite.
- Due anteprime iniziali, una bloccata. La celebrazione del livello 10 rende disponibile Orizzonte orbitale senza cambiare selezione. L’anteprima carica l’intero raster 941×1672 con contain. Il confronto con Orizzonte orbitale o Neutro resta separato dalla selezione della collezione.
- Foundation superata. Lint, format check, typecheck, audit gate, 227 test unitari, build PWA e 123 E2E Chromium/WebKit con uno skip previsto. Gli asset F6.1 sono assenti da dist e dal precache distribuito.

Per il collaudo estetico su iPhone aprire Home con Il rifugio, poi 7×7 e 10×10 con entrambi gli sfondi e con Neutro. Confrontare avorio su giallo, sigilli, cuori e medaglioni, anche in Prova e nel 6×6 legacy. Provare vittoria con sblocco, selezione di Orizzonte orbitale, visualizzazione completa e lettura dei particolari a piena risoluzione. La prova desktop non attesta contrasto conforme dove il rapporto è insufficiente, leggibilità sul dispositivo reale o prestazione di un futuro precache applicativo.
