# F6.11.1 · Collaudo fisico accelerato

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

La data di prova è futura per evitare che un reload faccia scadere la serie prima di reinstallare l’orologio. Impostare le ore dalla console. Non modificare la data del telefono. Tornare in Home dopo ogni vittoria. Ripetere la sequenza di base con un profilo di test nuovo per ciascuna variante.

1. Vincere a ora(0) e ora(2), anche con aiuti. Atteso 1 in entrambi i casi. A ora(22) verificare esclamativo e quattro ore residue.
2. Vincere a ora(23) e ora(46). Aprire la fiamma. Attesi 3, record 3, saldo Freeze 0 e premio +1. Nessun elenco delle date. Controllare saldo() prima e dopo la riscossione, poi ricaricare e ripristinare ora(46). Il premio è già riscosso.
3. Per la sola variante Freeze usare «+1 Freeze · solo test» nel riepilogo. Verificare saldo 1. Chiudere il riepilogo.

## Varianti da spuntare

- [ ] A ora(71) toccare Continua. Attesi serie 3, 23 ore residue, Freeze indisponibile a saldo zero. Toccare lo sfondo e usare Indietro. Anche rientrando o ricaricando, non si deve poter giocare prima della decisione.
- [ ] Pubblicità simulata. A ora(93) premere «Guarda una pubblicità» con dicitura «Simulazione · solo test». Tornare in Home senza vincere. Attesi 3, un’ora residua e nessuna nuova offerta. A ora(94) attesi 0, record 3 e premio conservato.
- [ ] Freeze. Aprire una partita a ora(65), tornare in Home e passare offline. A ora(71) riprendere e usare il Freeze. Provare due tocchi ravvicinati. Saldo 0, serie 3 e 23 ore residue anche alla riapertura. Vincere a ora(72) per arrivare a 4 e rinnovare le 24 ore.
- [ ] Rinuncia. A ora(71) continuare senza recuperare. Serie zero prima della vittoria e 1 dopo. Record e saldo aiuti invariati.
- [ ] Scadenza in partita. Iniziare a ora(69), passare a ora(71) durante il gioco e vincere. La scelta appare al termine. Ricaricare prima di scegliere e ripristinare ora(71). Con recupero attesi 4, senza recupero 1. Verificare in entrambi i casi il passaggio al livello successivo una volta sola. Ripetere lasciando la modale aperta fino a ora(94). Attesi 1 e un’ora residua, nessun addebito.
- [ ] Dopo il recupero con vittoria a ora(72), vincere a ora(94), ora(117) e ora(140). Riscuotere 2 aiuti alla soglia 7 una volta sola.

Annotare dispositivo, sistema, browser, variante, saldo ed esito. Chiudere la scheda e arrestare la preview. Il collaudo fisico resta da eseguire.
