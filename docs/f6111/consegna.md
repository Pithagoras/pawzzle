# F6.11.1 · Serie e Streak Freeze

Baseline locale verificata su main a d510578, pulita prima dell’intervento. Questa versione sostituisce il contratto di recupero F6.11. Nessun push o deploy.

## Contratto RF66

T è l’istante dell’ultima vittoria effettiva. Si confrontano millisecondi assoluti, indipendenti da fuso e ora legale. La data locale registrata alla vittoria serve a contare al massimo una volta ogni giorno. Le altre vittorie rinnovano la finestra, anche con errori, aiuti o Prova confermata. Un arretramento rispetto al riferimento non produce una nuova data artificiale. Aperture, sconfitte e puzzle incompleti non rinnovano il tempo.

| Tempo da T | Senza protezione | Dopo un recupero, senza altre vittorie |
| --- | --- | --- |
| Meno di 20 ore | Attivo | — |
| Da 20 a meno di 24 ore | In scadenza, ! rosso | — |
| Da 24 a meno di 44 ore | Recuperabile | Attivo |
| Da 44 a meno di 48 ore | Recuperabile | In scadenza, ! rosso |
| Da 48 ore incluse | Interrotto | Interrotto |

La serie parte da zero. La fiamma apre il riepilogo, senza elenco delle date. Quando la serie è recuperabile, Continua, Prossimo livello e Ricomincia richiedono una decisione prima del gioco. Il dialogo nativo è modale. Escape e sfondo non lo chiudono. La navigazione non registra decisioni. Uscendo e rientrando si ripete il controllo.

- Guarda una pubblicità richiederà un esito completed di RewardedService. In produzione è disabilitato. La simulazione è etichettata e confinata alla build regression.
- Usa uno Streak Freeze è disponibile anche offline con saldo positivo. Il saldo parte da zero. Solo in regression, dopo la prima vittoria, il riepilogo offre +1 Freeze di prova. Nessuna fonte di ottenimento in produzione.
- Continua senza recuperare è sempre libero. Azzera la serie, mantenendo record, traguardi, storico e premi anche non riscossi. La successiva vittoria valida avvia una nuova serie da uno.

Proteggere non incrementa la serie e non sposta T. A T + 47 ore resta un’ora e la stessa interruzione non può essere protetta di nuovo. Una vittoria valida rinnova il ciclo. Se il termine assoluto arriva a dialogo aperto si procede senza protezione né consumo.

Se scadono le 24 ore durante il gioco si termina normalmente. Alla sconfitta si chiede la scelta senza accreditare vittorie. Alla vittoria il primo salvataggio contiene già sessione, livello completato, statistiche e un singolo evento waitingWin con livello, data locale e istante originali. Il dialogo ricompare anche al reload. La decisione attribuisce la vittoria una sola volta alla serie protetta o a una nuova serie in caso di rinuncia o scadenza. La data del tocco non sostituisce quella della vittoria. Nessuna seconda serie simultanea.

## Dati e compatibilità

Il campo opzionale streak di pawzzle.savegame passa alla versione 2. Il profilo esterno mantiene il proprio schema. La migrazione da v1 conserva run corrente, record, level, history, milestones e ricevute. Se esisteva una scelta sospesa viene mantenuta la serie più recente e scartata la vecchia opzione di recupero. Nessuna fusione, revoca o richiesta di reset. Nessuna operazione sui profili reali durante il collaudo.

La chiave della decisione combina id della serie e istante T. Il dominio ricontrolla saldo, stato, scadenza e chiave. Una sola scrittura sotto ProfileAccess registra decisione, eventuale decremento di freezes, attribuzione di waitingWin e premi maturati. Se fallisce, il riferimento in memoria viene ripristinato e la modale consente il ritentativo. Lo storico distingue vittoria, protezione con relativo metodo, rinuncia e scadenza del dialogo. La cronologia resta locale. Nessun backend o SDK.

Le ricompense sono quelle della [tabella approvata](../f611/consegna.md#premi-e-confronto-esaustivo), poi 90 aiuti ogni 90 unità dopo 365. L’id serie/soglia deduplica il premio. Saldo aiuti e ricevuta sono salvati insieme. Traguardi e ricompense restano distinti.

## File e verifiche

- src/domain/streak.ts e src/application/streak.ts per regole, attribuzione e riscossione. src/infrastructure/profile-storage.ts per migrazione e validazione.
- src/presentation/App.tsx, StreakPanel.tsx e streak.css per controllo degli accessi e dialoghi. Nessuna modifica a motori, classificatore, curva, flag, logo o ingranaggio.
- tests/unit/streak.test.ts e tests/e2e/streak.spec.ts per il nuovo contratto. Aggiornati i documenti 01, 02, 03, 05 e 06 e questa cartella.

| Verifica locale | Risultato |
| --- | --- |
| git status -sb, git log -1 --oneline, git diff --check | Base confermata e diff senza errori |
| npm run lint, npm run build con typecheck | PASS |
| npm run audit | PASS con sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm run format:check | 41 file preesistenti CRLF segnalati in Windows. PASS su copia LF e in workspace con -- --end-of-line auto |
| npm test | 294/294, inclusi 10 test della serie, migrazione e bilanciamento |
| npx vite build --mode regression --outDir dist-regression/site | PASS. Nei bundle ordinari assenti testFreeze, +1 Freeze e la dicitura di simulazione |
| npx playwright test streak.spec --project=chromium --workers=3 | 8/8. Inclusi Escape, sfondo, Indietro, riavvio, errore di scrittura, consumo offline, conferma, rinuncia, scadenza a dialogo aperto e persistenza della vittoria |
| npx playwright test --project=chromium --workers=5 | 234/234, inclusi protezione concorrente e gameplay |

### WebKit · blocco ambientale

Con npx playwright test --project=webkit-iphone --workers=1 --max-failures=1 il primo avvio è fallito prima della navigazione, 233 prove non eseguite. WebKit 2388 termina con 0xC0E90002. Il registro Windows Code Integrity indica nghttp3.dll. Nessuna modifica o elusione della policy. Foundation incompleta fino alla verifica WebKit in CI. Nessun iPhone fisico verificato.

### Evidenze visive

Screenshot Chromium 390×844, generati con PAWZZLE_STREAK_SCREENSHOTS=1. Build ordinaria con [riepilogo](serie.png) e [azioni indisponibili](ordinaria.png). Build regression con [Home](home.png), [premio](premio.png), [pubblicità simulata](recupero.png), [Freeze disponibile](freeze.png) e [vittoria in attesa di attribuzione](vittoria.png).

[Procedura accelerata e checklist fisica](collaudo.md). Entrambi i blocchi console sono stati eseguiti in Chromium isolato su loopback con ora(93) al 5 febbraio 2032 ore 09 locali. Restano da eseguire il collaudo sul dispositivo e la review conclusiva.
