# F6.11 · Collaudo fisico accelerato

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
     const ms = new Date(2026, 1, 1, 12).getTime() + h * 3600000
     Date.now = () => ms
     document.dispatchEvent(new Event('visibilitychange'))
   }
   window.saldo = () => JSON.parse(localStorage.getItem('pawzzle.savegame')).availableHints
   ora(0)
   ~~~

## Sequenza

- Vincere a ora(0), poi a ora(2). Tornare ogni volta in Home. Atteso 1 in entrambi i casi. Usare gli aiuti per abbreviare le partite.
- A ora(22) verificare il segno rosso e 4 ore residue. Vincere a ora(23) e ora(46). Atteso 3 con premio da 1. Leggere saldo(), riscuotere e verificare +1 anche dopo reload, senza secondo premio.
- A ora(71) sono passate 25 ore. Attesi freccia viola e 23 ore residue. Ripartire da questa sequenza in un nuovo profilo per ciascuna variante.
  1. Senza giocare andare a ora(93). Toccare «Simula recupero · solo test». Attesi 3, un’ora residua e nessuna seconda simulazione. A ora(94) attesi 0, record 3 e saldo intatto.
  2. Vincere a ora(71) senza scegliere prima. Attesi 1 e precedente 3. Simulare il recupero a ora(72). Attesi 4 e 23 ore residue. Controllare il livello successivo e l’assenza del secondo premio da 1. Vincere a ora(94), ora(117) e ora(140) per raggiungere 7 e riscuotere 2 aiuti.
  3. Vincere a ora(71) e rinunciare al recupero. Attesi 1, record 3 e nessuna freccia. Ripetere senza rinunciare e arrivare a ora(94). Attesi 1 e un’ora residua della nuova serie.
- Annotare modello, versione OS, browser, variante, saldo, esito e screenshot. Chiudere la scheda e arrestare la preview. L’orologio simulato scompare con la pagina.

Il collaudo fisico è da eseguire. Le soglie fino a 545 sono coperte separatamente da npm test -- tests/unit/streak.test.ts.
