# F6.11.2 · Collaudo fisico accelerato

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

## Sequenza di base

La data di prova è futura per evitare che un reload faccia scadere la serie prima di reinstallare l’orologio. Impostare le ore dalla console. Tornare in Home dopo ogni vittoria. Ripetere la sequenza con un profilo di prova nuovo per ogni variante.

1. Vincere a ora(0) e ora(2). Attesi fiamma 0 e record 0. A ora(22) nessun esclamativo. In una prova separata arrivare direttamente a ora(26) e toccare Continua. Nessuna modale, neppure con un Freeze di prova. Dopo una vittoria il valore visibile resta 0.
2. Nella sequenza principale vincere a ora(23). Attesi serie 2 e record 2. A ora(43) controllare il solo ! rosso. Leggere saldo() e passare offline.
3. Vincere a ora(46). Attesi serie 3, breve congratulazione e saldo() aumentato di 1 senza pulsante. Ricaricare offline, ripristinare ora(46) e ricontrollare il saldo. Nessun secondo accredito. Per la sola variante Freeze usare «+1 Freeze · solo test» nel riepilogo.

## Varianti da spuntare

- [ ] A ora(71) verificare fiamma 3 senza altri simboli. Toccare Continua. Attesi dialogo con tre azioni e 23 ore residue. Sfondo e Indietro non autorizzano il gioco.
- [ ] A ora(93) premere «Guarda una pubblicità» nella simulazione. Tornare in Home senza vincere. Attesi 3 e ! rosso, a ora(94) zero e record 3.
- [ ] Aprire una partita a ora(65), tornare in Home e riprendere offline a ora(71). Usare il Freeze due volte rapidamente. Attesi saldo 0 e serie 3 anche al reload. Vincere a ora(72) per arrivare a 4.
- [ ] A ora(71) continuare senza recuperare. Attesi 0 anche dopo la prima nuova vittoria e record 3. Alla successiva giornata valida la serie passa a 2.
- [ ] Iniziare a ora(69), passare a ora(71) durante il gioco e vincere. Solo ora appare la scelta. Ricaricare prima di scegliere e ripristinare ora(71). Con recupero attesi 4, senza recupero 0. Il livello avanza solo una volta. Ripetere lasciando la modale aperta fino a ora(94). Attesi 0 e nessun addebito.
- [ ] Dopo il recupero con vittoria a ora(72), vincere a ora(94), ora(117) e ora(140). Alla soglia 7 verificare altri 2 aiuti accreditati automaticamente.
- [ ] Su schermo piccolo verificare leggibilità, assenza di badge e freccia, statistiche e pulsante del prossimo livello utilizzabili durante le congratulazioni.

Annotare dispositivo, sistema, browser, variante, saldo ed esito. Chiudere la scheda e arrestare la preview. Il collaudo fisico resta da eseguire.
