# Pawzzle · Direzione artistica F6.1

Direzione generale approvata. Revisione dei mockup in attesa di approvazione estetica. [Tavola autonoma](mockups.html) · [Catalogo di produzione](catalogo.md)

## Piano e baseline

1. Rilevare geometria, stati, comandi, persistenza e packaging offline della PWA.
2. Fissare identità, token, tipografia e componenti. Misurare i contrasti dei ruoli funzionali.
3. Prototipare i nove stati con la palette di gioco esistente e due scene schematiche, confrontabili con una superficie neutra.
4. Specificare i 31 asset, le regole della collezione, il piano di cache e la migrazione. Verificare che il prototipo rimanga fuori dalla build e presentarlo per approvazione.

La baseline F5 usa font di sistema, palette delle regioni indipendente, celle con trattamento visivo a 6 px e separatori da 2 px. La griglia usa larghezza fluida con limite verticale, comandi a due colonne da almeno 44 px e vittoria compatta con statistiche sopra la griglia. Prova e aiuti hanno stati distinti. La PWA usa Workbox con precache locale, un Worker di generazione e salvataggio locale a schema versionato. F6.1 si limita a specifiche e prototipo.

## Identità e logo

Minimalismo moderno dominante, superfici calde e una personalità felina misurata. La lavanda organizza azioni e identità. Il cozy emerge dalle ambientazioni e dalla luce, mentre la griglia resta cromaticamente stabile. Riferimento verbale «Un’impronta alla volta.». Escludere asset, forme identificative riprese da altri giochi, mascotte ripetitive, neon aggressivi e decorazioni sopra il puzzle.

Consegnare wordmark «Pawzzle» con impronta originale a quattro cuscinetti, composizione orizzontale, variante compatta con solo segno, variante monocromatica e versioni positive e inverse. Proporre un margine libero pari ad almeno un cuscinetto su tutti i lati. Per il segno piccolo, eliminare dettagli interni e verificare silhouette e spazi a 16, 24 e 32 CSS px. Consegnare master SVG, esportazioni PNG 192/512 per il manifest, una variante maskable con segno nella zona sicura e master quadrato per un’eventuale app mobile. Provare ritagli circolari e arrotondati. La tavola mostra un segno provvisorio in positivo e inverso. Il committente approva il wordmark e le esportazioni definitive.

Icone funzionali coerenti a tratto arrotondato, griglia 24×24 indicativa, valori di errore o ricompensa accompagnati da forma o testo. Cuore per vite, lucchetto per blocco, anello e nome per rivelazione, contorno tratteggiato e dicitura per ipotesi. Ogni pulsante iconografico ha nome accessibile, focus visibile e area da almeno 44×44 CSS px.

## Palette e contrasti di riferimento

Rapporti su colori sRGB pieni, calcolati con la luminanza relativa lineare e (L maggiore + 0,05)/(L minore + 0,05). Obiettivi WCAG 2.2 AA di 4,5:1 per testo ordinario, 3:1 per testo grande e segnali grafici funzionali pertinenti. Queste misure verificano gli abbinamenti elencati. I compositi finali, gli asset e la messa a fuoco richiedono verifica su schermo. [WCAG 2.2](https://www.w3.org/TR/WCAG22/#contrast-minimum)

| Ruolo | Primo piano | Fondo | Rapporto |
|---|---|---|---:|
| Testo principale su avorio | #40364D | #FAF7F2 | 10,61 |
| Testo secondario su avorio | #6B6074 | #FAF7F2 | 5,53 |
| Lavanda identitaria e decorazioni | #8B72AC | #FAF7F2 | 3,85 |
| Testo CTA primaria | #FFFFFF | #674C8A | 7,05 |
| Testo CTA secondaria e focus | #674C8A | #FAF7F2 | 6,60 |
| Testi su salvia | #40364D | #A3B8A0 | 5,35 |
| Testi su oro tenue | #40364D | #E5C28A | 6,70 |
| Errore testuale | #9D3048 | #FAF7F2 | 6,66 |
| Prova | #63487D | #EFE7F7 | 6,33 |
| Logo inverso | #FFFFFF | #40364D | 11,33 |
| Stato disabilitato | #6B6074 | #E9E1E9 | 4,62 |

Sulle dieci tinte esistenti, i minimi calcolati per la tavola sono 4,68:1 per croci e impronte prugna, 4,13:1 per la croce di errore, 3,15:1 per il tratteggio Prova e 3,51:1 per il bordo scuro della rivelazione. I simboli e le differenze di forma affiancano il colore. La lavanda chiara è un accento decorativo e un riferimento di branding. Per testo piccolo e pulsanti usare il viola funzionale #674C8A. Le dieci tinte di regione attuali non derivano da questo set e rimangono opache. Le marcature della PWA sono la baseline. Nella tavola croci e impronte sono rese in prugna, gli errori hanno croce in rosso più scuro e la rivelazione un anello oro con bordo scuro. Il colore di Prova resta un ruolo dedicato. Per le immagini usare superfici opache sotto testi, HUD e comandi, con attenuazione della sola scena. Il salvia segnala riscontro positivo con testo o simbolo.

## Tipografia e componenti di riferimento

Proposta Nunito Sans, pesi 400/600/700/800, fallback system-ui. Prototipo usa la famiglia se già presente sul sistema e altrimenti il fallback. Per la produzione valutare un solo WOFF2 variable locale per il latino, comprensivo di accenti italiani e segni di interpunzione. Conservare file OFL, attribuzioni, origine e revisione. La famiglia è SIL Open Font License 1.1. Nessuna richiesta a servizi font remoti. Verificare reflow e leggibilità anche con fallback. [Licenza Nunito Sans](https://github.com/google/fonts/blob/main/ofl/nunitosans/OFL.txt)

| Elemento | Proposta |
|---|---|
| Wordmark e titolo | 32–40 px e 22–26 px, peso 800/700, linea 1,1–1,2. |
| Corpo, etichette, statistiche | 16 / 14 / 13–14 px, linea 1,4–1,5, numeri tabulari dove utile. |
| Azione primaria | Viola funzionale e testo bianco, peso 700, angolo 12 px. |
| Azione secondaria | Fondo avorio/crema, testo viola e bordo visibile. |
| Pressione, focus, disabilitato | Pressione immediata senza movimento del layout. Focus da 3 px su superfici chiare. Disabilitato semanticamente e visivamente. |
| Card e dialoghi | Superficie opaca #FFFDF9, 16 px di raggio e ombra morbida. Dialogo con titolo, azione primaria e annullamento, focus contenuto solo quando modale. |
| Messaggi e indicatori | Testo leggibile su superficie opaca, icona e nome oltre al colore. Gli errori conservano la causa e l'azione possibile. |
| Spaziature | Base 4 px, scala 4/8/12/16/24/32. Safe area e minimo 44 px per i comandi già approvati. |
| Griglia | Separatore da 2 px, angolo visivo da 6 px, bersaglio quadrato, nessun bordo o filtro che modifichi l'area interattiva. |

## Flussi e mockup

| Vista | Criteri del mockup e dell’integrazione |
|---|---|
| Home | Logo, sottotitolo, scena visibile, Continua, progressione, prossima soglia reale, collezione, impostazioni e strumenti di collaudo esistenti fino a F7. |
| Gameplay 7×7 e 10×10 | Due esempi del catalogo approvato con marcature fisse. Griglia prioritaria, scena visibile negli interstizi dell’interfaccia, geometria e ordine dei comandi conservati. |
| Prova | Ipotesi riconoscibile tramite tratteggio e nome. L’HUD non conta l’ipotesi come completata, anche quando il colore coincide. Undo, Conferma, Home, Annulla nelle posizioni approvate. |
| Vittoria | Stessa posizione e misura della griglia, con le marcature conservate. Tempo, errori e aiuti sopra il tabellone. Livello successivo e Home restano accessibili. |
| Vittoria con sblocco | Card di ricompensa sotto i comandi, con anteprima facoltativa. Nessuna finestra obbligatoria, ritardo o cambio automatico di sfondo. |
| Collezione | Totale, miniature, titoli, stato bloccato/disponibile/in uso e soglia. Mostrare lo stato anche come testo. La tavola mostra un estratto di quattro elementi. |
| Anteprima completa | Scena senza tabellone, con ritorno, titolo, descrizione e scelta. In produzione, la vista completa deve offrire un modo per vedere anche le zone ritagliate sul telefono. |
| Impostazioni | Audio, riduzione movimento, neutro da confermare e verifica di disponibilità aptica. La tavola simula i controlli in memoria. |

Il prototipo è una pagina locale senza richieste, cache, storage o dati della PWA. La navigazione tra viste, la scelta della scena e i controlli delle impostazioni servono al confronto visivo. Le illustrazioni schematiche sono segnaposto originali, non un campione di qualità pittorica definitiva. Le variazioni Neutral, Il rifugio e Hanami consentono di confrontare lo stesso tabellone. Con lo schermo piccolo è ammesso lo scorrimento. Le animazioni, l’audio e la registrazione di progressi non fanno parte del mockup.

## Catalogo, sblocco e presentazione

Il catalogo propone 31 illustrazioni, una iniziale e 30 sbloccabili. Per l’indice 1…30, la soglia è 10 + 20 × (indice − 1). La vittoria del livello 590 sblocca l’ultimo asset della prima release. Oltre quella soglia il gioco prosegue. Home indica il prossimo asset effettivamente disponibile, altrimenti può mostrare «Collezione completata». La collezione è cosmetica, senza valuta, rarità o premi casuali.

Il gatto nascosto è una firma artistica riconoscibile dopo l’individuazione, distribuita in profondità e lontano dal centro quando possibile. La collezione permette di vedere l’immagine per intero senza la griglia. Il gatto non ha hitbox, conteggi, premi o obiettivi. La nuova ambientazione si sblocca al completamento salvato del livello, indipendentemente da tempo, errori, vite, aiuti e tentativi. Lo sfondo in uso rimane quello scelto. La celebrazione fa riferimento a un passaggio da precedente a nuovo totale durante la vittoria, mentre l’accesso si ricalcola sempre dal totale persistito, anche se la UI non ha potuto mostrare il messaggio. [Catalogo e schede di produzione](catalogo.md)

## Specifica asset, cache e migrazione

Produzione a cura del committente. Per ogni scena prevedere master verticale editabile e un export di revisione. Provare un master 9:16 o 2:3 e immagini web di 900–1.300 px di larghezza come intervallo iniziale, con mini da 240–360 px. Confrontare con prototipi qualitativi sui tre viewport. La composizione deve tollerare il ritaglio centrale, permettere un punto focale per scena e lasciare zone periferiche morbide dietro il gioco. Aprire l’originale completo in collezione. Controllare nitidezza dei dettagli felini, banding, contrasto e memoria sul dispositivo prima di fissare limiti. SVG per logo e icone originali e WebP/AVIF per le illustrazioni pittoriche da confrontare su Safari e PWA reale. Tenere un formato compatibile di riserva se necessario. Audio breve locale, confronto fra formati verificati in Safari standalone, licenze e permessi tracciati. Non prevedere musica.

Confrontare precache unico e preparazione per manifesto. Il precache unico è semplice e rende immediata la disponibilità offline dopo installazione, ma lega l’avvio e gli aggiornamenti al peso dell’intero catalogo. Con 31 illustrazioni, la proposta è **precache del nucleo** con shell, icone, font, scena iniziale, miniature e manifesto versionato. Preparare in anticipo tutte le immagini della release in una cache locale separata, con download a concorrenza limitata, stato di avanzamento e ripresa. Dopo preparazione completa, ogni selezione e anteprima è locale, inclusi sblocchi ottenuti successivamente offline. Conservare la versione precedente fino al completamento di quella nuova quando spazio e compatibilità lo permettono. Rimuovere solo asset obsoleti del namespace della collezione. Misurare byte, quota, installazione, update, ricaricamento e decodifica prima di approvare l’implementazione. La griglia non attende gli asset artistici. Se una risorsa manca, mostrare il fallback neutro o iniziale conservando l’ID selezionato. Miniature per elenco e una sola immagine piena attiva per vista, senza decodifica di tutte le immagini all’avvio.

Proporre un’aggiunta versionata al record del profilo, con ID stabile dello sfondo e preferenze scalari per audio, aptica supportata, movimento e, se approvati, intensità o neutro. Calcolare gli sblocchi da livelli completati e manifesto, senza lista ridondante. Conservare un ID mancante o momentaneamente non disponibile finché il giocatore non cambia scelta. L’apertura di profili esistenti usa lo sfondo iniziale e deriva accesso retroattivo senza notifiche in serie. La migrazione conserva sessione, identità del puzzle, marcature, vite, errori, timer, statistiche, saldo, suggerimento acquistato, Prova, Undo, riserva e progressione. Una sola scrittura validata. Fino a scrittura riuscita il profilo precedente rimane disponibile. Il reset del tentativo non tocca la collezione. Il reset del profilo ripristina sfondo, preferenze predefinite e condizioni iniziali, lasciando intatte le cache degli asset. Implementazione e test di migrazione in F6.3, verifica complessiva in F6.6.

## Decisioni prima delle fasi successive

- **F6.2**. Approvare wordmark, palette e densità HUD a 10×10. Sostituzione proposta del contatore visivo con silhouette, preservando un riepilogo accessibile. Verificare stati Normale, rivelato e ipotetico dopo aiuto, reset, Undo, Conferma, Annulla e reload.
- **F6.3**. Approvare stile e ritaglio su due master campione prima di produrre le altre scene, poi validare formati, peso e gestione quota su iPhone. Approvare insieme l’eventuale opzione neutra, l'intensità dello sfondo e la politica di aggiornamento a cache parziale.
- **F6.4–F6.6**. Animare solo proprietà di presentazione senza modifiche alla geometria. Rispettare la riduzione del movimento. Audio breve attivato dopo interazione, effetti rapidi limitati al necessario. Aptica solo a supporto effettivo, nessuna impostazione inattiva. Validare su hardware reale e collaudare offline dopo preparazione, aggiornamento interrotto e cache incompleta.

Per l’approvazione F6.1 esaminare la tavola a 320×568, 390×844, 430×932 e desktop. I colori sono misurati su campiture piene e il mockup non equivale a verifica di accessibilità, resa dello sfondo definitivo o performance su iPhone reale.

## Verifiche F6.1

Chromium e WebKit hanno aperto offline tutte le nove viste a 320×568, 390×844, 430×932 e 1280×900. Verificati assenza di overflow orizzontale, comandi del mockup da almeno 44 px, assenza di richieste remote, conteggi delle celle e passaggio da ricompensa ad anteprima e selezione. Le viste 10×10, Prova e vittoria con e senza sblocco mantengono la stessa posizione della griglia. Le larghezze rilevate sono 296, 366, 406 e 416 px, rispettivamente. Il catalogo ha 31 ID distinti e tutte le soglie attese, fino a 590.

Superati lint, format check, typecheck, audit gate, 227 test unitari, build PWA e regressione completa Chromium e WebKit con un worker, 123 PASS e uno skip previsto. Inventariati gli asset di dist e verificata l’assenza del mockup, dei segnaposto e di riferimenti F6.1 dal precache. La verifica su viewport emulate resta una prova del prototipo su desktop. L’approvazione dei mockup, la leggibilità con asset definitivi e il collaudo su iPhone reale restano aperti.

## Revisione estetica della tavola

Restano approvati Nunito Sans, eleganza e carattere felino discreto, composizione Home, prossima ricompensa, collezione, stati bloccati, anteprima completa, regole di sblocco e catalogo di 31 ambientazioni. La tavola consente di confrontare le proposte sulla stessa scena e geometria. Le novità sono sperimentali e rimangono nel mockup.

### Colore

I selettori sono indipendenti per interfaccia e stati, regioni, colori delle marcature, simboli, comandi e HUD. Le righe di campioni rendono visibili le tavolozze insieme. Cambiare l’ambientazione non modifica le regioni.

Per l’interfaccia propongo **Viola intenso** con crema #FFFAF5, accento #7851AE, azione primaria #643D8F, testo #2E2339, salvia #83B69A e oro #EFB95F. Bianco su azione primaria 8,06:1, testo su crema 14,30:1, accento su crema 5,64:1, errore #99233E su crema 7,60:1.

Ho misurato tutte le 45 coppie di regione per tavolozza, convertendo sRGB lineare in CIELAB con bianco D65 e distanza euclidea ΔE76. Gli ID sono 0–9 nell’ordine della tavola. I rapporti con le marcature sono i minimi sulle dieci regioni di ogni gruppo.

| Regioni | Coppia più vicina | ΔE76 minimo | Prugna rinforzato | Errore rinforzato | Prova rinforzata | Bordo oro rinforzato |
|---|---|---:|---:|---:|---:|---:|
| Attuali | 3–5, viola/rosa | 19,39 | 6,00:1 | 5,56:1 | 4,73:1 | 4,67:1 |
| Vivaci | 1–8, verde/turchese | 24,29 | 5,05:1 | 4,68:1 | 3,98:1 | 3,93:1 |
| Intense | 1–8, verde/turchese | 25,02 | 4,13:1 | 3,82:1 | 3,25:1 | 3,21:1 |

Le versioni rinforzate sono #30243D per impronta e croce normale, #59142B per la croce con badge di errore, #492D62 per il contorno tratteggiato di Prova e #50350E per il bordo dell’oro. L’abbinamento raccomandato è **Vivace con marcature rinforzate**. La variante Intensa separa ulteriormente alcuni colori, con meno margine per le marcature. La combinazione tra regioni intense e marcature di riferimento è utile come confronto diagnostico, con alcuni minimi sotto 3:1. ΔE76 è un confronto riproducibile, non una garanzia per tutte le visioni del colore o per condizioni reali. Confermare a schermo le coppie verde/turchese e viola/rosa a 7×7 e 10×10, incluse celle non adiacenti.

### Comandi, simboli e HUD

Il set proposto affianca etichette leggibili a icone originali in dischi da 44 CSS px. Play sulla Home ha un disco da 48 px. Casetta, ingranaggio, freccia di ripartenza, lampadina, matraccio per Prova, Undo, spunta, croce e immagini mantengono silhouette distinte. La riga unica in gioco lascia più scena visibile. La vittoria offre due azioni affiancate e la ricompensa resta dopo i comandi. I pulsanti rettangolari sono conservati come confronto. Le dimensioni e la posizione della griglia nei tre stati e i bersagli minimi restano invariati. La riga compatta richiede approvazione prima di essere adottata in F6.2.

Le **Morbide** sono la proposta principale, con cuscinetti pieni e croce arrotondata regolare. **A timbro** ha un’impronta più piena e tratti più pesanti. **Organiche** arrotonda ulteriormente i cuscinetti e usa diagonali curve. Le sagome SVG occupano circa quattro quinti della larghezza utile, con piccoli margini attorno al disegno. La rivelazione riusa la stessa sagoma e misura con riempimento oro e contorno. L’errore combina una croce rosso scuro con badge separato. L’ipotesi conserva un contorno tratteggiato. Le tre coppie sono visibili insieme e applicabili a entrambe le taglie di griglia nel mockup.

Nell’HUD, la regione irrisolta ha una silhouette vuota, la confermata una silhouette piena, la rivelata un anello pieno e l’ipotesi una silhouette vuota con contorno tratteggiato. L’opzione raccomandata aggiunge «4 / 10 regioni» per orientare il primo utilizzo. Una regione ipotetica non incrementa il conteggio. Le silhouette sono accompagnate da nomi accessibili con regione e stato. La tavola consente anche il confronto senza riepilogo.

La scena è visibile nei margini, tra l’intestazione e la griglia e attorno ai comandi compatti. Intestazione, testi e dati conservano superfici a contrasto controllato. In Home e nell’anteprima la scena è il contenuto principale. Le celle restano opache.

### Resa richiesta agli illustratori

Il minimalismo riguarda l’interfaccia. Le scene definitive sono illustrazioni digitali originali ad alta risoluzione, con illuminazione atmosferica e dettagli ambientali. La resa può essere pittorica, fumettistica o affine all’illustrazione ambientale di anime e videogiochi. Cozy, giapponese, fantasy e fantascientifica conservano personalità distinte e coerenza di luce, composizione e dettaglio. Evitare flat design come resa finale, vettoriale elementare, low-poly, schizzi, bozzetti e fondi geometrici astratti. Ogni scena integra un gatto nascosto riconoscibile nell’anteprima completa. Le 31 illustrazioni definitive sono a cura del committente. [Catalogo di produzione](catalogo.md)

Restano da approvare palette, icone, densità dei comandi e stile delle marcature prima della chiusura F6.1. La prova su iPhone con asset definitivi rimane da svolgere.

### Verifiche della revisione

La tavola aggiornata ha superato la verifica offline delle nove viste su Chromium e WebKit a 320×568, 390×844, 430×932 e 1280×900. Verificati cambi di variante, assenza di overflow orizzontale o richieste remote, dimensioni minime dei pulsanti, uguale misura di impronta normale e rivelata e griglia ferma tra Normale, Prova e vittoria. L’ipotesi conserva il proprio stato e non altera il riepilogo delle regioni completate. Questi controlli su viewport desktop emulate non sostituiscono il collaudo su iPhone.

Superati lint, format check, typecheck, audit gate, 227 test unitari, build PWA e regressione Chromium e WebKit con 123 PASS e uno skip previsto. Gli asset della build PWA e il precache escludono la tavola e le varianti.
