# Diagnostica mirata · Chiusura e salvataggi concorrenti

## Evidenza iniziale

Nel [job WebKit](https://github.com/Pithagoras/pawzzle/actions/runs/50084911310/job/154415202202), artefatto 17131553790, la prima uguaglianza a tests/e2e/profile-access.spec.ts:115 ha letto PROC_52, 0 aiuti e 70 ms contro PROC_58, 7 aiuti e 0 ms. Il test si è fermato prima della verifica del lock e della riapertura. Il valore del cronometro è compatibile con un checkpoint. L’artefatto non registra chi abbia scritto per ultimo né il contenuto dopo una nuova apertura.

Il test nasce in 1fa18cf. c73a0ce aggiunge il controllo del rilascio e della riacquisizione **dopo** il primo confronto. Il [precedente storico](../experiments/grid-11x11/06d1-ci-profile-close.md) riguardava invece un timeout alla riapertura. Fra a6af1f7 e c8f15ac sono identici test, fixture grid11 e profile-access.ts. Restano invariati ordine del checkpoint e rilascio in App.tsx. La logica premi aggiunta in persist segue writeProfile.

## Metodo

Due worker, nessun retry, sei repliche per cella. In A la partita 52 detiene il lock. B è un SVG della stessa origine e inietta direttamente 58 senza partecipare al lock. A blocca intenzionalmente la gestione applicativa dell’evento storage. La chiusura può attivare saveTime prima di access.pause. Il confronto sincrono dei byte in access.check blocca una scrittura se vede già la modifica di B.

- Originale con lettura immediata dopo close.
- Traccia della scrittura, notifica, visibilità, pagehide e letture. Si confrontano i byte subito, a zero lock e zero richieste, in un nuovo documento indipendente e dopo riapertura con un lock e zero richieste.
- Visibilità confermata con lo stesso protocollo, verificando prima della chiusura che A legga i byte di B. Solo variante diagnostica, senza pause fisse.

Chromium locale e WebKit su Linux. Nel [primo run mirato](https://github.com/Pithagoras/pawzzle/actions/runs/50090703699) i casi originali sono passati. Vite ha impedito il secondo avvio della preview nel container. Il [secondo run](https://github.com/Pithagoras/pawzzle/actions/runs/50091064637) separa le sole varianti mancanti in job distinti. Strumentazione sul ramo diagnostic/stale-close-c8f15ac, commit 7cc359c e 0c2963c. Nessuna modifica applicativa.

## Risultati

| Browser | Build | Originale | Traccia | Visibilità confermata |
|---|---|---:|---:|---:|
| Chromium | a6af1f7 | 6/6 | 6/6 | 6/6 |
| Chromium | c8f15ac | 6/6 | 6/6 | 6/6 |
| WebKit | a6af1f7 | 6/6 | 6/6 | 6/6 |
| WebKit | c8f15ac | 6/6 | 6/6 | 6/6 |

In tutti i 72 casi B ha letto esattamente il profilo 58/7 subito dopo close e alla riapertura. Lock osservati 0 detenuti e 0 pendenti prima della nuova apertura, poi 1 e 0. Le 48 prove strumentate confermano gli stessi byte dopo il rilascio e nel documento indipendente.

Chromium mostra 58/7 al pagehide e nella lettura di controllo in tutte le 24 tracce. WebKit registra in A le 24 notifiche storage per 58/7. Le 12 prove con verifica preventiva confermano anche la lettura prima della chiusura. La console di A su WebKit non riporta il pagehide finale. Non si può dedurre se il checkpoint sia avvenuto. Il momento esatto del rilascio rispetto alla lettura immediata non è misurato.

Su c8f15ac, due repliche per scenario con due worker e zero retry, sia Chromium sia [WebKit](https://github.com/Pithagoras/pawzzle/actions/runs/50091064637/job/154437074591) hanno superato 18/18 prove streak ciascuno. Scadenza in partita 6/6 (rinuncia, rewarded, scadenza), seconda e terza giornata offline 2/2, premi simultanei 10/10 su cinque viewport. Queste prove usano la fixture aggiornata con doppio clic Playwright. Il doppio tocco fisico rimane nella [checklist iPhone](iphone.md).

## Conclusione per la review

Nessuna regressione dimostrata fra le build. L’episodio storico rimane indeterminato. Una lettura transitoria e una riscrittura concorrente sono entrambe possibili. Il writer sintetico aggira volontariamente il lock e scrive mentre A è attiva. Un evento storage osservato in una replica riuscita non prova la propagazione nel run fallito. Non introdurre una barriera nel test ordinario perché potrebbe nascondere la finestra di conflitto.

Se ricapita, conservare il primo confronto come vincolante e raccogliere anche le letture dopo rilascio e in un documento nuovo. Se queste tornano a 58/7, il dato iniziale era transitorio. Se restano a 52/0, verificare la provenienza dell’ultima scrittura e la persistenza alla riapertura. Nessuna correzione applicativa giustificata ora. Solo timeout globale dello step E2E a 20 minuti su main locale (a4211df), senza variazioni di soglie, timeout individuali o asserzioni. Nessuna Foundation completa o pubblicazione.

## Prossima CI pianificata · Runtime delle Actions

Manutenzione distinta dalla diagnosi WebKit. Il warning Node 20 non dimostra un nesso con i fallimenti. Verificati i manifesti di checkout v7.0.1, setup-node v7.2.0, upload-artifact v7.0.2 e deploy-pages v5.0.1, tutti su node24. La composita upload-pages-artifact v5.0.1 usa upload-artifact v7.0.1. Restano invariati Node 24 per Pawzzle, lockfile, permessi, trigger, condizioni Pages e timeout.

- Checkout v7 limita i fork per pull_request_target e workflow_run, entrambi assenti. Il workflow non richiede accesso Git autenticato dopo checkout. La persistenza delle credenziali è disabilitata.
- Setup-node mantiene la cache npm esplicita con il lockfile alla radice. Il rilevamento automatico non serve. Non usiamo always-auth, registry-url o il token fittizio rimosso. Rimane npm ci.
- Nel prossimo run autorizzato controllare nei log l’assenza di avvisi di runtime forzato, il checkout nel container, Node 24, ripristino o salvataggio della cache npm e upload dei report presenti. Una cache inizialmente vuota è valida. Controllare i passaggi Pages solo quando la pubblicazione sarà autorizzata. Nessun run aggiuntivo.
