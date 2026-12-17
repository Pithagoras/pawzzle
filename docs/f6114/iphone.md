# F6.10 e F6.11.4 · Collaudo iPhone dopo la pubblicazione

Annotare modello, iOS, modalità Safari o PWA ed esito per punto. Prima di iniziare annotare livello, saldo aiuti e sfondo. Non cancellare i dati, non usare Reset profilo e non modificare l’orologio.

- [ ] Aprire Pawzzle online e accettare Aggiorna Pawzzle se proposto. Riaprire e verificare livello, partita, saldo e selezione.
- [ ] Verificare ingranaggio in alto a destra, apertura e ritorno dalle impostazioni. Controllare fiamma, numero e riepilogo senza sovrapposizioni.
- [ ] Scorrere le 11 schede fino a Il giardino delle stelle. Verificare requisiti, anteprima, selezione e stato In uso.
- [ ] Riprendere la partita. Controllare ritaglio, contrasto, comandi vicino ai bordi e oscuramento durante un suggerimento logico.
- [ ] Completare un puzzle e verificare la partecipazione. Una seconda vittoria nella stessa data non deve far avanzare il contatore.
- [ ] Chiudere la PWA, attivare la modalità aereo e riaprire. Controllare salvataggio, collezione, sfondo scelto e ripresa. Tornare online.
- [ ] Solo in laboratorio, seguire il [collaudo accelerato](collaudo.md) e le [varianti di recupero](../f6113/collaudo.md) per soglie, premi simultanei, preavviso, rinuncia e Freeze.

## Rilievi da monitorare

- Nel [test locale di aggiornamento immediato](misure.md) la cache si è aggiornata ma la prima pagina poteva restare aperta. Se persiste il pulsante dopo la conferma, annotarlo, chiudere e riaprire senza eliminare la PWA.
- Il test audio del primo jingle ha avuto un timeout isolato in parallelo. Tre repliche e la suite Chromium completa sono poi passate. Controllare l’audio al primo avvio con suoni abilitati.
- WebKit locale è bloccato da Windows Code Integrity. Il workflow verifica WebKit su Linux prima del deploy. Il collaudo iPhone resta manuale.

## Verifiche CI prima della pubblicazione

Le due esecuzioni del [run 50079993484](https://github.com/Pithagoras/pawzzle/actions/runs/50079993484) hanno bloccato il deploy. Su WebKit la fixture ricaricava la pagina durante la prima installazione e attendeva poi il Service Worker senza completare. In altri casi due azioni di tap separate non hanno completato il puzzle. La fixture ora attende il controllo della pagina prima della ricarica e usa un unico comando Playwright per il doppio clic. Asserzioni e codice applicativo invariati. I 17 test streak Chromium sono passati localmente. Su iPhone controllare esplicitamente il doppio tocco durante Prova e la conferma della vittoria.
