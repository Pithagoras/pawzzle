# Pawzzle UI Kit v1.0

Candidato all’integrazione **nel mockup F6.1**, non autorizzazione a modificare la PWA o iniziare F6.2. Tutti i concept sono approvati esteticamente; verifica su iPhone e approvazione finale restano aperte.

## Inventario e integrazione

- `tokens/palette.json` e `palette.css`: palette Vivace in ordine esatto, indice regione 0–9; mantenere invariata l’associazione regione/indice e non ricalcolare i colori per tema. Token marchio separati da Prova. Celle 6 px, gap 2 px, comandi ≥44 CSS px.
- `marks/cross.svg`, `paw.svg`, `error.svg`, `revealed.svg`: SVG autonomi trasparenti con viewBox 60×60. Usare lo stesso box di rendering (94% della cella) per tutti; i sigilli riducono internamente la sagoma come nelle anteprime approvate. Nessun cambiamento alle hitbox. Non aggiungere croci automatiche. Errori e rivelate conservano immutabilità. Differenze in Prova mantengono trattamento viola distinto, anche su celle svuotate; non utilizzare i sigilli per ipotesi.
- `hud/region-XX-pending.svg` / `complete.svg`: 20 asset, due soli stati. Medaglioni passivi; regione rivelata = completata, ipotesi non confermata non conta. In Prova usare lo stato certificato sottostante, non quello ipotetico; nessun terzo stato o sigillo. Riepilogo accessibile, nessun nuovo contatore obbligatorio. Adattare 7–10 regioni; compatibilità 6 per partite già assegnate.
- `hud/heart-full.svg` e `heart-empty.svg`: tre vite, terracotta e contorno neutro; valore accessibile testuale.
- `brand/logo-positive.svg`, `logo-negative.svg`, `logo-mono.svg`, `symbol.svg`: Storybook terracotta/avorio. Lettering in tracciati, senza dipendenze da font. Georgia non disponibile nel runtime: usato Noto Serif Bold (fallback serif) con gli scostamenti e rotazioni approvati. La resa va confrontata col concept sul PC dell’utente. Nessun file font incluso. Sottotitolo separato in HTML: «Un'impronta alla volta.»; usare testo scuro per leggibilità.
- `brand/app-icon.svg`: master quadrato opaco, cornice Carta stampata. PNG 180 (Apple touch), 192, 512, 1024. `app-icon-maskable.svg` e PNG 192/512: cornice e simbolo ridimensionati per la zona sicura circolare (raggio 40%); variante tecnica da verificare. Non applicare angoli trasparenti al master: maschera OS.
- `icons/`: 12 SVG originali a tratto, viewBox 24×24. Disco avorio, bordo terracotta 2px, icona terracotta, etichetta e nome accessibile, focus visibile, bersaglio ≥44px. Nessun comando aggiuntivo; il set è una libreria, non prescrive la disposizione di ogni schermata. Non cambiare semantica dei comandi esistenti.
- `studio.html`: tavola autonoma offline, non contiene dipendenze esterne o codice di gioco. Campione 10×10 non certificato, destinato esclusivamente alla verifica visiva. I 28/36/50 px sono nominali e si restringono in viewport piccole.

## Criticità aperte

Rapporti di contrasto calcolati in `tokens/contrast.json`. Avorio sulle regioni: minimo 1.46:1; 10/10 regioni sotto 3:1. Terracotta su avorio 4.02:1: adeguato alla soglia 3:1 per simboli, non 4,5:1 per testo ordinario. Cuore vuoto 1.93:1. Valutare correzioni solo dopo confronto e approvazione; non dichiarare conformità WCAG. Anche i medaglioni vuoti richiedono verifica. Usare testo scuro per etichette funzionali. I bordi dei sigilli e la distinguibilità dei due stati vanno verificati a dimensione reale. Nessuna modifica unilaterale alla palette o alle marcature.

## Per Codex (quando autorizzato)

Importare esclusivamente nel mockup F6.1. Preservare geometria, navigazione, palette indipendente dagli sfondi, regole, salvataggi, Trial e Undo. Nessun punteggio, topino, aiuto aggiuntivo o testa di gatto. Testare 320×568, 390×844, 430×932 e iPhone reale; riportare criticità senza correggere unilateralmente. Non distribuire, non pushare, non iniziare F6.2. Sfondi e audio esclusi da questo kit.
