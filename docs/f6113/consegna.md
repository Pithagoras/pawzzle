# F6.11.3 · Rapporto di consegna

Base verificata su main locale a 5639dbd con working tree inizialmente pulito. La review funzionale F6.11.2 è favorevole. Questa fase sostituisce le precedenti regole economiche e lo sblocco al livello 10. Nessun push o deploy. Pubblicazione in attesa di review di Alberto e ChatGPT.

## Comportamento

Ogni data locale con almeno una vittoria dopo l’attivazione vale una giornata di partecipazione. Vittorie ulteriori nella stessa data rinnovano la finestra della serie senza aggiungere giornate. Le date possono essere distanti fra loro. Ogni settima data distinta accredita 2 aiuti, senza limiti né scadenze. Il pannello mostra sette indicatori. Dopo 7/7 si passa a 1/7 alla nuova giornata valida senza azzerare il totale storico.

La serie resta visibile da due giorni, con finestre effettive di 24 e 48 ore e preavviso di quattro ore. Il conteggio della partecipazione è indipendente. Una vittoria durante il recupero viene registrata subito per la partecipazione. Solo il contributo alla serie attende la scelta prevista da F6.11.1. La visione di una pubblicità o il consumo di un Freeze non aggiungono date. Se una decisione è in corso, la comunicazione del premio attende la chiusura del dialogo.

Ogni soglia della serie può assegnare un solo sfondo permanente. Le soglie senza asset conservano il traguardo e non producono premi. Nessun nuovo aiuto di serie. I due messaggi di congratulazioni condividono un unico avviso non bloccante, con due righe separate quando i premi coincidono. In vittoria resta disponibile Osserva. Aprire l’anteprima chiude l’avviso. La scelta dello sfondo è sempre manuale.

## Decisioni per la review

Il rifugio resta gratuito. Propongo Orizzonte orbitale a 7 giorni, per consentire anche lo sblocco simultaneo al primo ciclo di partecipazione. Nove soglie attendono opere distinte. Si applicano i record di serie già documentati per riconoscere gli sfondi disponibili. Il contatore di partecipazione parte invece dalla prima nuova vittoria. Nessuna ricostruzione delle giornate pregresse. [Inventario e configurazione](inventario.md).

## Dati e compatibilità

- Il profilo locale conserva streak v2. Le nuove milestone registrano soglia, serie, id e istante senza importi in aiuti. Le ricevute pregresse restano valide e gli eventuali arretrati documentati del vecchio sistema sono liquidati una sola volta.
- participation v1 contiene days con data locale, timestamp assoluto e livello della prima vittoria. Il totale è la lunghezza della lista. La data identifica il giorno nel profilo e il livello protegge dal replay. La settima, quattordicesima e ogni successiva settima registrazione determinano l’accredito. Il saldo disponibile resta availableHints.
- unlockedBackgrounds conserva gli id permanenti, separati da backgroundId. Se il vecchio profilo non contiene ancora il nuovo sistema, il diritto precedentemente maturato al livello 10 viene letto senza riscrivere il profilo. La prima vittoria successiva acquisisce i diritti calcolati prima dell’avanzamento. Chi passa ora da nove a dieci livelli non riceve lo sfondo.
- ProfileAccess protegge la scrittura unica di sessione, date, serie, saldo e proprietà. Riapertura e consegna ripetuta non duplicano premi. Per una futura sincronizzazione sono disponibili le date locali con provenienza e gli id degli sfondi. Serviranno regole di riconciliazione del saldo tra dispositivi. Nessun servizio remoto, achievement o sfida introdotti.

## File modificati

- src/domain/participation.ts e streak.ts per date, soglie ed eventi. src/application/progression.ts e streak.ts per profilo e attribuzione. src/infrastructure/profile-storage.ts per validazione e lettura.
- public/backgrounds-manifest.json e src/data/backgrounds.ts per catalogo e diritti. src/presentation/App.tsx, Collection.tsx, StreakPanel.tsx e streak.css per le interfacce.
- tests/unit/backgrounds.test.ts e streak.test.ts, tests/fixtures/streak.ts e test E2E audio, collection, microanimations, pwa-update e streak. Aggiornati i documenti 01, 02, 03, 05 e 06 e questa cartella.
- Nessuna modifica ai motori, alla curva, alle regole di gioco, ai flag applicativi o agli asset di produzione.

## Evidenze

[Registro delle verifiche](verifiche.md) e [checklist fisica](collaudo.md). Foundation incompleta per WebKit. Collaudo fisico da eseguire.

Screenshot Chromium 390×844 con dati di prova. [Dettaglio](dettaglio.png) · [Partecipazione](partecipazione.png) · [Sfondo](sfondo.png) · [Premi simultanei](simultanee.png) · [Collezione](collezione.png) · [Serie già premiata](serie.png) · [Recupero](recupero.png) · [Vittoria in attesa](vittoria.png).
