# Pawzzle · Direzione artistica F6.1

Componenti e due illustrazioni approvati e integrati nella tavola autonoma. Collaudo estetico conclusivo completato con 25/25 PASS. [Verbale](verbale-chiusura.md) [Tavola](mockups.html) · [Kit originale](art/ui-kit/studio.html) · [Catalogo](catalogo.md)

## Baseline e piano

Inventariare la consegna, confrontare WebP a tre qualità, integrare nel prototipo senza ritocchi, verificare offline nelle quattro viewport e conservare il pacchetto fuori dalla build. La baseline F5 mantiene palette, meccaniche, progressione, Worker, salvataggi e precache esistenti.

## Identità, componenti e colori approvati

| Ruolo | Decisione |
|---|---|
| Marchio | Storybook vettoriale, terracotta #BB6345, varianti positive, inverse, mono e compatta del kit. |
| Icona | Carta stampata, esportazioni PNG standard e maskable. Verificare su iPhone la variante installata in F6.2/F6.6. |
| Tipografia | Nunito Sans proposta per l’interfaccia, system-ui di riserva nella tavola. Lettering Storybook riservato al logo, già a tracciati. |
| Regioni | Vivace in ordine esatto 0–9 dai token approvati. Nessuna dipendenza dallo sfondo. |
| Marcature normali | Pennellata asciutta e impronta A timbro, avorio #FFF9EF. |
| Marcature speciali | Sigillo dorato e sigillo rosso consegnati. |
| Prova | Viola #643D8F funzionale, contorno tratteggiato anche nella cella svuotata. |
| Vite e comandi | Cuori pieni e vuoti del kit, dischi Contorno, fondo avorio, bordo e simbolo terracotta, etichette scure. |
| Medaglioni | Due stati passivi e un riepilogo numerico. Rivelata e confermata usano lo stesso asset complete. Prova usa le regioni certificate dello stato sottostante. |

Identità moderna e accogliente, con personalità felina discreta. Terracotta per il marchio, avorio per le superfici e le marcature, #49332B per il testo. Conservare il sottotitolo «Un’impronta alla volta.». Proposta di scala funzionale a 16 px per corpo, 14 px per etichette e 13–14 px per statistiche, con interlinea 1,4–1,5, passo 4 px e superfici da 16 px. I testi funzionali usano il colore scuro. Il prototipo non carica font da remoto. In implementazione valutare Nunito Sans WOFF2 locale con licenza, revisione e fallback. [Licenza Nunito Sans](https://github.com/google/fonts/blob/main/ofl/nunitosans/OFL.txt)

### Contrasto e geometria

I rapporti di luminanza del kit sono 11,19:1 per testo scuro su avorio, 4,02:1 per terracotta su avorio e 1,93:1 per contorno del cuore vuoto su avorio. Le marcature normali in avorio non raggiungono 3:1 su nessuna delle dieci regioni. Il minimo è 1,46:1 sul giallo. La verifica visiva del committente sul giallo è positiva, mentre il criterio numerico resta aperto. I colori e gli SVG sono quelli consegnati, senza contorni o ombre aggiunti alle marcature normali. Verificare su iPhone soprattutto giallo, cuore vuoto, medaglioni e sigilli. [Misurazioni consegnate](art/ui-kit/tokens/contrast.json)

Celle quadrate, angoli visivi a 6 px e separatori da 2 px. Box SVG comune al 94% della cella, così i sigilli mantengono le proporzioni interne originali. I comandi hanno dischi da 44 CSS px o più e nomi leggibili. La riga compatta è mostrata nel mockup per lasciare visibile più sfondo. Le marcature sono stati fissi. Nessuna croce automatica, hitbox o nuova interazione di gioco. Prova, vittoria e ricompensa conservano la posizione e la dimensione della griglia. Una vista di verifica 6×6 usa un layout legacy fuori dalla navigazione principale.

## Home, vittoria e collezione

Home mantiene logo, motto, Continua, indicazione di avanzamento, collezione, impostazioni e strumenti di collaudo. Il confronto esterno può mostrare Il rifugio, Orizzonte orbitale o Neutro. La scelta dallo strumento di confronto serve ad osservare la scena anche prima dello sblocco. Nella collezione simulata lo stato bloccato resta tale fino alla vista di vittoria con ricompensa. Sblocco e selezione sono distinti. F6.3e colloca la prossima ricompensa nel pannello compatto della Collezione, con miniatura trattata come la carta bloccata.

La tavola F6.1 resta il riferimento per gli asset. In F6.3c l’intestazione accoglie Home senza disco, i cuori passano al banner e la vittoria mantiene le marcature visibili con le statistiche compatte subito sotto il banner secondo la revisione F6.3d. In vista ricompensa si mostra Orizzonte orbitale, sbloccato al livello 10, con anteprima facoltativa sotto i comandi e senza cambio automatico. Nel catalogo compaiono solo due carte, con miniature integrali, stato e soglia. L’anteprima mostra il fotogramma intero con object-fit contain e un link al WebP a piena risoluzione. Home e gameplay usano cover per riempire il viewport, con taglio centrato e superfici opache sotto dati, testo e marcature.

Sblocco dal completamento salvato, retroattivo anche per asset aggiunti in futuro. Scelta persistente attraverso Home, cambio livello, nuovo tentativo, riapertura, aggiornamento e offline. Un reset del tentativo non altera la collezione. Il reset del profilo ripristina lo sfondo iniziale e le soglie. Oltre il livello 10 resta possibile proseguire normalmente, senza soglie promesse per asset futuri.

## Asset, persistenza e cache

La resa finale degli sfondi è digitale, atmosferica, pittorica o fumettistica, con dettaglio ambientale e un gatto nascosto. La tavola integra solo esportazioni tecniche WebP e miniature prive di ritaglio arbitrario. La produzione futura è a cura del committente. [Inventario, provenienza e confronto WebP](asset-integrati.md)

Per F6.3, derivare lo sblocco dal totale dei livelli completati e dal manifesto versionato. Proporre nel profilo solo ID stabile dello sfondo e preferenze scalari autorizzate. Conservare i dati esistenti con una scrittura validata atomica, compresi identità del puzzle, marcature, vite, statistiche, saldo, suggerimento acquistato, Prova, Undo e riserva. Un ID indisponibile rimane memorizzato mentre la scena ha fallback neutro o iniziale. L’aggiunta di una voce non richiede una migrazione dedicata.

I due WebP e le miniature pesano **1.188.410 byte**. Raccomando **precache completo** degli asset web effettivamente utilizzati insieme alla shell, dopo verifica di quota, installazione, aggiornamento e disponibilità offline su iPhone. Riduce gli stati intermedi e garantisce che una ricompensa raggiunta offline sia già visibile. La preparazione separata e riprendibile è un’alternativa se il catalogo cresce o il collaudo rivela un costo eccessivo. Escludere PNG originali delle scene, documenti sorgente, master e risorse del kit che la PWA non usa. Cache e decodifica sono distinte. Usare miniature in collezione e decodificare una scena completa per vista. La mancanza di un’immagine lascia disponibile il gioco e conserva l’ID selezionato. Nessuna implementazione di cache o migrazione in F6.1.

## Passaggi successivi

- **F6.2**. Dopo autorizzazione, integrare kit e HUD verificando geometria, regioni, ipotesi e marcature nelle partite attive e nelle 6×6 legacy. Misurare contrasto e leggibilità a dimensione reale. Qualsiasi correzione estetica richiede approvazione.
- **F6.3**. Dopo autorizzazione, integrare manifesto, scene, miniature, sblocco, collezione, selezione, precache e persistenza. Verificare installazione e aggiornamenti PWA, errori di scrittura, cache incompleta e fallback.
- **F6.4–F6.6**. Restano pianificati feedback, impostazioni e collaudo reale. Gli effetti devono lasciare spazio alle interazioni rapide già approvate.
