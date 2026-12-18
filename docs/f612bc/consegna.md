# F6.12b–c · I miei traguardi

Review locale su main dalla baseline 315a3f6. [Catalogo dei 28 ID](../f612a/catalogo.md) · [Celebrazione](celebrazione.png) · [Bacheca a 3/28](bacheca.png).

## Implementazione

Il profilo salva contatori e date insieme al risultato. La prima vittoria successiva all’attivazione vale un puzzle indipendentemente dal livello. Costanza usa soltanto le nuove giornate valide, anche se la serie esisteva già. La vittoria in attesa di recupero aggiorna subito le altre famiglie. La decisione completa la sola Costanza alla data della vittoria. Nessuna ricompensa consumabile.

I 28 WebP originali occupano 2.643.772 byte. I nomi corrispondono agli ID del catalogo. Confronto SHA-256 con le singole voci dello ZIP superato. La build ordinaria include 77 risorse in precache per 10.313,90 KiB.

La modale presenta le medaglie una alla volta dopo gli avvisi della vittoria. Se si tocca subito «Prossimo livello», la nuova partita inizia dopo l’ultima conferma. La coda vive solo in memoria. Ricaricando si conservano tutte le medaglie, anche quelle ancora in coda, senza riaprire la modale.

## Verifiche locali

- TypeScript, ESLint mirato, Prettier e build Vite ordinaria e regression completati.
- Vitest, 6 test superati nelle due suite achievement. Verificate le soglie fino a 1.000 vittorie, persistenza, deduplicazione, sconfitte, recupero, tempi e aiuti.
- Playwright Chromium, 15 test mirati superati senza retry automatici. Bacheca offline su cinque viewport, decodifica dei 28 WebP a 512×512 con trasparenza, sblocco singolo e multiplo, audio attivo e disattivato, movimento ridotto, recupero con Freeze seguito da sfondo e medaglia, reload e navigazione.
- Nella prima verifica dei percorsi di avanzamento il gestore Playwright intercettava il proprio clic di conferma. Il gestore ora viene rimosso prima della conferma esplicita. Timeout e asserzioni invariati. In profile-access il solo percorso advance usa la conferma delle medaglie. La diagnostica close di F6.11.6 resta separata.

## Collaudo fisico da svolgere

1. Su un profilo di prova, concludere il primo puzzle velocemente e senza errori. Controllare ordine, riflesso, scintille e volume della fanfara.
2. Confermare le medaglie, aprire la bacheca, verificare date e barre e tornare alla Home. Riaprire offline e controllare che le celebrazioni non si ripetano.
3. Provare uno sblocco con effetti sonori disattivati e Riduci movimento attivo su iPhone. Verificare assenza di audio e animazioni e accessibilità di Continua.

WebKit e iPhone fisico non verificati in questa sottofase. Nessuna Foundation completa, pubblicazione o modifica ai motori.
