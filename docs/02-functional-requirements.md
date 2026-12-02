# Requisiti consolidati v1.3

O = obbligatorio MVP; F = futuro/non incluso. Gli identificativi storici rimangono stabili.

| ID | Requisito | Stato |
|---|---|---|
| RF01 | Visualizzazione tabellone | O |
| RF02 | Dimensioni 4×4–10×10 | O |
| RF03 | N regioni colorate e connesse | O |
| RF04 | Tap singolo differito: croce/cancellazione | O |
| RF05 | Doppio tap temporizzato: paw | O |
| RF06 | Validazione regole solo su richiesta | O |
| RF07 | Completamento su verifica corretta | O |
| RF08 | Reset partita con conferma | O |
| RF09 | Salvataggio automatico | O |
| RF10 | Ripristino sessione | O |
| RF11 | Selezione livelli | O |
| RF12 | Sblocco sequenziale e replay | O |
| RF13 | Generatore procedurale offline CLI | O |
| RF14 | Sistema aiuti | O |
| RF15 | Contatore verifiche errate senza limite | O |
| RF16 | Timer solo statistiche finali | O |
| RF17 | Undo multiplo solo in Prova | O |
| RF18 | Audio | F |
| RF19 | Animazioni di completamento | F |
| RF20 | Tutorial interattivo | F |
| RF21 | Installazione PWA | O |
| RF22 | Offline | O |
| RF23 | Attivazione Prova | O |
| RF24 | Conservazione stato consolidato | O |
| RF25 | Modifica temporanea celle editabili | O |
| RF26 | Conferma ipotesi | O |
| RF27 | Annullamento totale ipotesi | O |
| RF28 | Distinzione visiva ipotesi | O |
| RF29 | Persistenza Prova | O |
| RF30 | Persistenza Undo | O |
| RF31 | Nessuna verifica durante Prova | O |
| RF32 | Nessuna penalità durante Prova | O |
| RF33 | Rivela impronta corretta mancante | O |
| RF34 | Gestione saldo aiuti | O |
| RF35 | Visualizzazione saldo | O |
| RF36 | Persistenza saldo | O |
| RF37 | Immutabilità paw rivelati | O |
| RF38 | Distinzione paw rivelati | O |
| RF39 | Aiuti disabilitati in Prova | O |
| RF40 | Statistica aiuti usati | O |
| RF41 | Conservazione paw rivelati al reset | O |
| RF42 | Acquisizione nuovi aiuti | F |
| RF43 | Riserva globale aiuti | O |
| RF44 | Nessun limite di aiuti per partita oltre al saldo | O |
| RF45 | Deduzione delle esclusioni | F |
| RF46 | Evidenziazione deduzioni | F |
| RF47 | Spiegazione deduzioni | F |
| RF48 | Nessuna modifica visiva durante attesa secondo tap | O |

| ID | Requisito non funzionale |
|---|---|
| RNF01 | Nessun backend |
| RNF02 | Offline dopo precache completo |
| RNF03 | Salvataggio a ogni gesture riconosciuta/azione persistente |
| RNF04 | Layout responsive mobile-first |
| RNF05 | Safari/iPhone reale |
| RNF06 | Risposta visiva immediata dopo riconoscimento gesture |
| RNF07 | Risorse locali, nessuna dipendenza runtime da CDN |
| RNF08 | Dominio indipendente da UI |
| RNF09 | Test automatici del dominio |
| RNF10 | Validazione automatica unicità catalogo |
| RNF11 | Ripristino dopo chiusura normale, nei limiti dello storage locale |
| RNF12 | Nessuno scroll richiesto durante partita sui dispositivi target, da validare nello spike |
| RNF13 | Soglia configurabile nel codice, default 300 ms |

## Invarianti
Una sessione corrente; nessun saldo negativo; nessun completamento senza verifica manuale; nessuna modifica a un paw rivelato; un solo paw per riga, colonna e regione in una soluzione; nessun contatto tra paw; nessun puzzle non univoco nel catalogo; niente modifica al board consolidato durante Prova; nessun consumo di aiuti senza rivelazione effettiva.
