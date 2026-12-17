# F6.11.4 · Checklist fisica accelerata

Usare soltanto un’origine locale dedicata, sicura e un profilo browser di laboratorio vuoto. Non utilizzare dati reali, reset o modifiche all’orologio del telefono. Annotare modello, versione OS, browser, modalità standalone, esito ed eventuali foto.

## Soglie e premi

- [ ] Seguire soltanto la preparazione 1–4 della [procedura regression](../f6113/collaudo.md) su porta 4174. Usare ora(h) nella console della scheda di collaudo.
- [ ] Prima della prima vittoria verificare 1/11 e prossimo Giardino giapponese a 3. Scorrere fino a Il giardino delle stelle, verificare titoli, requisito e assenza di selezione sui bloccati.
- [ ] Vincere un puzzle per ciascuna ora simulata 0, 23, 46, 69, 92, 115, 138. Al terzo giorno verificare congratulazioni e 2/11. Al settimo controllare 3/11, Orizzonte orbitale, due aiuti e i due messaggi leggibili. Il rifugio resta in uso.
- [ ] Selezionare Orizzonte orbitale, passare a ora(210) e vincere. Confermare che la serie è ripartita, la collezione è conservata e la partecipazione avanza.

## Record storico e prova di tutti gli sfondi

In un secondo profilo di laboratorio vuoto usare la preview di produzione locale su 4173 con origine sicura dedicata e connessione privata come nella preparazione. Avviare con npm run preview -- --base /pawzzle/ --host 127.0.0.1 --port 4173 --strictPort. Prima di aprire il gioco visitare direttamente /pawzzle/backgrounds-manifest.json su questa origine. In questo modo nessun salvataggio automatico può interferire. Dalla console remota eseguire il blocco seguente.

~~~js
const key = 'pawzzle.savegame'
if (!isSecureContext || location.port !== '4173' ||
    location.pathname !== '/pawzzle/backgrounds-manifest.json' ||
    localStorage.getItem(key) !== null) throw Error('Verificare ambiente vuoto e dedicato')
const demo = {
  schemaVersion: 4, catalogVersion: 2, completedLevelIds: [], session: null,
  availableHints: 17, backgroundId: 'orizzonte-orbitale', unlockedBackgrounds: ['orizzonte-orbitale'],
  streak: {version: 2, freezes: 1, record: 7, level: 2, history: [], milestones: [],
    run: {id: 'demo', count: 2, recovered: false,
      last: {at: Date.now(), date: new Date().toLocaleDateString('sv-SE')}}}
}
demo.streak.record = 365
localStorage.setItem(key, JSON.stringify(demo))
location.replace('/pawzzle/')
~~~

- [ ] Confermare 11/11 senza raffica di notifiche, saldo e selezione invariati. Riaprire due volte.
- [ ] Per ogni voce dell’[inventario](inventario.md) aprire anteprima integrale, selezionare e controllare Home e partita. Verificare contrasto, ritaglio, scorrimento, area intorno alla fotocamera e barra inferiore. Osservare eventuali lampi o scatti ai cambi di schermata.
- [ ] Aprire Aiuto, Suggerimento logico, Utilizza aiuto o Riapri suggerimento. Controllare oscuramento e celle illuminate. Chiudere con Ho capito.
- [ ] Dopo il controllo del Service Worker sulla preview di produzione ripetere in modalità aereo dopo chiusura completa. Verificare selezione, miniature, salvataggio e ripresa. Su installazione precedente di laboratorio verificare anche Aggiorna Pawzzle e misurare il tempo su rete reale.
- [ ] Chiudere il profilo di prova e arrestare la preview. Il collaudo fisico è ancora da eseguire.
