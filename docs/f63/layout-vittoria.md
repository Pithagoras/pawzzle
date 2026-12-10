# Pawzzle · Layout di vittoria F6.3d

Il committente ha valutato positivamente i nuovi comandi F6.3c su iPhone. Nella vittoria le statistiche cadevano oltre il bordo inferiore. La revisione porta tempo, errori e aiuti su una riga subito sotto il banner. La sconfitta usa la stessa fascia per tempo e impronte corrette. Il banner mantiene l’indicazione delle vite esaurite. I comandi di esito restano sotto i medaglioni e la ricompensa li segue nel flusso.

`Game.tsx` ospita il riepilogo nella fascia comune, `Screens.tsx` conserva la lettura delle statistiche e le azioni, e `style.css` riserva almeno 46 CSS px in tutti gli stati. La fascia usa lo spazio adattivo esistente quando supera questa misura. Il tempo «Non disponibile» conserva il testo e usa il formato compatto. La posizione della griglia è uguale in Normale e negli esiti a parità di viewport. Celle, marcature, safe area e regole di gioco restano invariati.

## Riscontri prima e dopo

| Viewport e scenario | F6.3c | F6.3d |
|---|---|---|
| 320×568, 9×9, Orizzonte orbitale | [Prima](f63d/320x568-prima.png) | [Dopo](f63d/320x568-dopo.png) |
| 390×844, 7×7, Il rifugio | [Prima](f63d/390x844-prima.png) | [Dopo](f63d/390x844-dopo.png) |
| 430×932, 9×9, Orizzonte orbitale | [Prima](f63d/430x932-prima.png) | [Dopo](f63d/430x932-dopo.png) |
| 1280×900, 9×9, Il rifugio | [Prima](f63d/1280x900-prima.png) | [Dopo](f63d/1280x900-dopo.png) |
| 390×844, build di produzione, livello 1 con Prossimo livello | [Prima](f63d/390x844-livello-prima.png) | [Dopo](f63d/390x844-livello-dopo.png) |

Il CSV riporta 80 confronti tra F6.3c (`e6d3a69`) e F6.3d su Chromium e WebKit. Comprende le quattro viewport, cinque griglie dal 6×6 legacy al 10×10 ed entrambe le immagini. Il WebP è sostituito sullo stesso elemento nelle fixture per isolare il layout. Nelle fixture a puzzle unico, il dato del piè di pagina misura il messaggio di fine catalogo. Gli screenshot di produzione usano il primo livello per misurare il vero comando Prossimo livello. [Misure complete](f63d/geometrie.csv)

| Viewport, 10×10 | Quota griglia prima → dopo | Larghezza cella | Riepilogo prima → dopo | Altezza documento in vittoria prima → dopo |
|---|---:|---:|---:|---:|
| 320×568 | 125 → 161 | 27,80 | 522,84–630,84 → 110–156 | 651 → 568 |
| 390×844 | 228 → 228 | 34,80 | 801,84–909,84 → 110–156 | 930 → 844 |
| 430×932 | 252 → 252 | 38,80 | 889,84–997,84 → 110–156 | 1018 → 932 |
| 1280×900 | 231 → 231 | 39,80 | 857,84–965,84 → 110–156 | 986 → 900 |

Valori in CSS px, con inset nativi desktop a zero. A 390×844 nel livello 1, Prossimo livello resta a quota 764,17–828,17 e il riepilogo passa da 844,17–952,17 a 110–156. Nelle viewport corte la quota della griglia cresce anche in Normale per riservare la fascia. Con il comando reale e con inset iOS, lo scorrimento può essere necessario. L’avviso di sblocco può estendere la pagina dopo il comando. I test verificano il passaggio a vittoria e sconfitta, lo sblocco offline con griglia stabile, il tempo migrato e gli inset simulati.

## Foundation

Superati `npm run lint`, `npm run format:check`, `npm run typecheck`, `npm run audit` e `npm run build`. L’audit ha ammesso le eccezioni moderate già approvate. `npm test` ha registrato **227 PASS**. `npm run test:e2e -- --workers=3` ha registrato **167 PASS** su Chromium e WebKit, con lo skip previsto per il drag touch via CDP su WebKit. La sessione usa `PLAYWRIGHT_BROWSERS_PATH=0` e i riferimenti `PAWZZLE_F62_BASELINE` e `PAWZZLE_F63_BASELINE` per gli aggiornamenti offline.

## Collaudo su iPhone reale

Verificare che entrambe le righe informative di ogni scheda siano leggibili in vittoria e sconfitta, anche con «Non disponibile». Controllare che Prossimo livello sia raggiungibile con una ricompensa e che la griglia mantenga la stessa posizione del gioco attivo. Verificare su un display corto che il comando resti sopra l’inset inferiore a fine scroll.
