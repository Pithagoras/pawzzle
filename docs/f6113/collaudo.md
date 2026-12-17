# F6.11.3 · Collaudo fisico accelerato

Usare una build regression privata su origine di test esclusiva, un profilo browser nuovo e una scheda dedicata. Nessuna operazione sul sito pubblico, sui dati del profilo abituale o sull’ora del dispositivo. Per ogni variante usare un nuovo profilo di test. Non usare Reset profilo.

## Preparazione

1. Eseguire localmente i comandi seguenti.

   ~~~sh
   npx vite build --mode regression --outDir dist-regression/site
   npm run preview -- dist-regression --base /pawzzle/ --host 127.0.0.1 --port 4174 --strictPort --outDir site
   ~~~

2. Usare sul telefono un collegamento privato sicuro al server locale. Per Android via USB usare il port forwarding di Chrome DevTools da 4174 a localhost:4174 e aprire http://localhost:4174/pawzzle/. Per iPhone usare una connessione HTTPS di laboratorio già attendibile verso la stessa preview, con porta 4174 e origine dedicata. Collegare Safari Web Inspector da Mac. Un semplice indirizzo HTTP della LAN non garantisce Web Locks. Non disabilitare controlli di sicurezza.
3. Nella console remota della pagina demo eseguire questo blocco solo nella scheda di test. Se si ferma, controllare origine e profilo senza cancellare nulla.

   ~~~js
   if (!isSecureContext || location.port !== '4174' || localStorage.getItem('pawzzle.savegame') ||
       !navigator.locks || document.querySelector('.flame')) throw Error('Verificare ambiente isolato')
   sessionStorage.setItem('pawzzle-test-legacy','true')
   location.reload()
   ~~~

4. In Home verificare serie zero. Nella console impostare questo orologio della sola pagina. La data iniziale è locale e lontana dal cambio d’ora. Il cronometro di gioco continua a usare performance.now(). Dopo un reload ripetere il blocco e impostare nuovamente l’ultima ora di prova prima di giocare.

   ~~~js
   if (location.port !== '4174' || !sessionStorage.getItem('pawzzle-test-legacy') ||
       !document.querySelector('.flame')) throw Error('Scheda di test non attiva')
   window.ora = h => {
     const ms = new Date(2032, 1, 1, 12).getTime() + h * 3600000
     Date.now = () => ms
     document.dispatchEvent(new Event('visibilitychange'))
   }
   window.saldo = () => JSON.parse(localStorage.getItem('pawzzle.savegame')).availableHints
   ora(0)
   ~~~

## Checklist sul dispositivo

Le ore sono relative al primo giorno. Eseguire ora(h) nella console sostituendo h con il valore della prova. Vincere un puzzle per ogni orario indicato e tornare alla Home. Annotare modello, sistema, browser, modalità PWA, saldo, esito ed eventuali screenshot. Usare un profilo isolato nuovo per ogni variante.

### Serie continua e premi simultanei

- [ ] A ora(0) vincere due volte. In Home verificare fiamma 0 e nel dettaglio 1/7. Annotare saldo(). A ora(23) vincere e verificare serie 2 e 2/7.
- [ ] Vincere a 46, 69, 92 e 115 ore. Verificare che la soglia 3 non abbia prodotto aiuti o immagini mancanti. Controllare sei indicatori pieni e la miniatura di Orizzonte orbitale al prossimo traguardo.
- [ ] A ora(138) controllare il preavviso rosso. Dopo l’installazione della PWA passare offline, vincere e verificare entrambe le congratulazioni in un unico pannello. Verificare saldo aumentato di 2, 7/7 e serie 7.
- [ ] Chiudere e riaprire offline. Ripristinare l’orologio di prova. Nessun doppio accredito. In Collezione verificare 2/2 e Il rifugio ancora in uso. Aprire l’anteprima e selezionare Orizzonte orbitale. Verificare la selezione dopo reload.
- [ ] Vincere a 210, 233, 256, 279, 302, 325 e 348 ore. Alla prima vittoria la serie precedente è scaduta, la partecipazione riparte visivamente da 1/7. Alla quattordicesima giornata altri 2 aiuti e nessun nuovo sblocco dello stesso sfondo.

### Varianti indipendenti

- [ ] Date non consecutive. Vincere a 0, 72, 144, 216, 288, 360 e 432 ore. Attesi solo 2 aiuti e nessuno sfondo. Ripetere una vittoria nella stessa data senza altro premio.
- [ ] Completare dieci puzzle nella stessa data. Verificare 1/7 e Orizzonte orbitale ancora bloccato.
- [ ] Vincere a 0 e 23 ore. Aggiungere un Freeze dal riepilogo di collaudo, passare a 49 ore e scegliere il Freeze. Tornare in Home senza vincere. Attesi saldo Freeze zero, partecipazione 2/7 e saldo aiuti invariato. Ripetere in un profilo separato con pubblicità simulata.
- [ ] Preparare sei giornate fino a ora(115). Avviare a ora(138), vincere a ora(140). Alla scelta provare in sessioni distinte recupero e rinuncia. Attesi sempre 2 aiuti e 7/7. Solo il recupero completa la serie da 7. Verificare dopo riapertura.
- [ ] Con un profilo di laboratorio F6.11.2 già al livello 10 completato, verificare conservazione di sfondo, selezione e aiuti. Partecipazione iniziale 0/7.
- [ ] Controllare leggibilità, area sicura, sette indicatori, scorrimento e pulsanti accessibili su schermo stretto e con VoiceOver. Verificare assenza di comandi di simulazione nella build ordinaria.

Al termine chiudere la scheda e arrestare la preview. Nessuna modifica all’orologio del telefono. Collaudo fisico da eseguire.
