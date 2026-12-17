# F6.11 · Serie giornaliera

Consegna locale per review su main, base ba15f33 (F6.10), inizialmente pulita e avanti di due commit su origin/main. Le indicazioni ferme a 73eb7dd sono storiche. RF65 e F6.10 erano già utilizzati. F7 resta separata. Nessun push o deploy.

## Contratto temporale

Il tempo è la differenza in millisecondi tra istanti assoluti. Una giornata di durata vale sempre 86 400 000 ms. La data civile locale alla vittoria determina solo l’incremento. Si conserva la data osservata anche dopo un viaggio. Una data già giocata non vale due volte. Se l’orologio torna indietro oltre l’ultimo riferimento si mantiene quel riferimento senza sottrarre giorni né produrre un incremento artificiale. Un dispositivo offline non può certificare l’ora reale.

| Tempo trascorso | Stato | Home |
| --- | --- | --- |
| Nessuna vittoria | Interrotto | 0 |
| Da 0 a meno di 20 h | Attivo | Fiamma e valore |
| Da 20 a meno di 24 h | In scadenza | Esclamativo rosso |
| Da 24 a meno di 48 h | Recuperabile | Viola e freccia |
| Da 48 h | Interrotto | 0 |

Ogni vittoria aggiorna il riferimento, anche nella stessa data. Il valore scaduto è azzerato in lettura senza scritture periodiche. Record, premi, storico e traguardi rimangono. Solo una vittoria valida avvia una nuova serie. Una conferma rewarded valida copre un solo intervallo mancato e conserva il valore. La cronologia mostra la data della conferma come recupero. Senza nuove vittorie resta il termine originario T + 48 h, con T pari all’ultima vittoria. Dopo la conferma la serie torna attiva fino a T + 44 h, poi in scadenza fino a T + 48 h escluso e infine interrotta. Una conferma a T + 47 h lascia esattamente un’ora. Una vittoria prima del termine riporta alle finestre ordinarie dal nuovo istante. Serve una vittoria prima di un altro recupero. Nessun limite mensile.

### Regola approvata · Vittoria prima del recupero

La prima vittoria tardiva inizia subito una serie provvisoria. La precedente conserva la scadenza originale e il pannello espone entrambi i valori. Le nuove vittorie rinnovano solo la nuova finestra. Una conferma entro la vecchia scadenza riunisce le date valide una volta sola sotto la vecchia serie e mantiene l’ora dell’ultima vittoria reale. Il recupero non assegna punti. I traguardi attraversati derivano dalle vittorie. Ad esempio, con 6 e una vittoria tardiva si vede 1 e si possono recuperare 6. Alla conferma si ottiene 7 e un premio da 2 aiuti. Senza conferma resta 1. Annullamento, indisponibilità, risposta tardiva o duplicata non modificano il profilo. La produzione non offre ancora il servizio. La simulazione è visibile solo in regression.

La scelta è facoltativa. Chiudere il pannello o annullare una pubblicità lascia disponibile il recupero. «Rinuncia al recupero» con serie provvisoria la rende subito definitiva. Alla scadenza il medesimo effetto è calcolato in lettura. Una conferma successiva viene ignorata. Nessuna decisione riscrive risultati, livelli o statistiche delle partite.

La fusione trasferisce le soglie provvisorie alla serie precedente conservando quantità e ricevute. Se cambi di fuso rendono possibile raggiungere nella provvisoria una soglia già ottenuta nella serie precedente, il secondo premio rimane sospeso fino alla decisione. Con la fusione vale una sola volta, con la rinuncia o scadenza è riscuotibile per la nuova serie. I premi già accreditati restano nel saldo.

## Modello e integrazione

- src/domain/streak.ts contiene regole pure, configurazione rewards, eventi Milestone e contratto RewardedService. La richiesta è legata a serie e riferimento temporale. Solo completed può confermare.
- src/application/progression.ts e src/application/streak.ts definiscono il profilo e la riscossione. pawzzle.savegame conserva gli schemi esistenti. Il campo facoltativo streak contiene version 1, record, level (ultima vittoria processata), run e, se presente, pending. Una serie ha id win/livello iniziale, count, last con at Unix in ms e date ISO locale, e recovered per il blocco consecutivo. Il livello monotono scarta replay anche fuori ordine.
- history conserva le date valide e i recuperi con id evento, serie, tipo e istante. Il pannello mostra gli ultimi sette eventi. milestones conserva serie, soglia, istante, data, quantità e claimedAt opzionale. L’id serie/soglia identifica anche la riscossione. Il futuro achievement userà la sola soglia come chiave permanente, sbloccabile una volta nella bacheca generale insieme a progressione, velocità, precisione, abilità logica e tenacia.
- src/infrastructure/streak-clock.ts legge l’orologio. src/infrastructure/profile-storage.ts valida il campo e usa lo stesso salvataggio del gioco. App.tsx rileva il progresso ordinario e da aiuto. La riscossione produce un nuovo profilo con saldo e ricevuta insieme. Una sola setItem sotto ProfileAccess pubblica entrambi. Su errore viene ripristinato il riferimento precedente per consentire il ritentativo. Un’interruzione lascia il vecchio o il nuovo profilo. Nessun reset o archivio separato.
- src/presentation/Screens.tsx, StreakPanel.tsx e streak.css aggiungono fiamma SVG, badge premio e dialogo nativo. Nessuna modifica a logo, ingranaggio, consumo aiuti, motori, classificatore o curva.

## Premi e confronto esaustivo

| Serie | Aiuti | Totale | Massimo frazionando |
| ---: | ---: | ---: | ---: |
| 3 | 1 | 1 | 0 |
| 7 | 2 | 3 | 2 |
| 30 | 12 | 15 | 12 |
| 45 | 9 | 24 | 21 |
| 60 | 10 | 34 | 30 |
| 90 | 20 | 54 | 49 |
| 120 | 22 | 76 | 69 |
| 180 | 44 | 120 | 110 |
| 270 | 72 | 192 | 174 |
| 365 | 78 | 270 | 247 |
| 455 | 90 | 360 | 324 |
| 545 | 90 | 450 | 414 |

Tabella integralmente confermata. Dopo 365 spettano 90 aiuti ogni ulteriori 90 unità. Ogni premio resta riscuotibile senza scadenza o pubblicità, anche dopo un’interruzione. Il test calcola B(0)=0 e B(n) come massimo tra il cumulato continuo e tutti i valori B(i)+B(n−i) per 0<i<n. Ogni partizione propria ammette un primo taglio. La superiorità è richiesta solo alle soglie. Oltre 545 ogni serie di almeno 455 si riduce di 90 perdendo esattamente 90 aiuti. Se tutte le parti sono inferiori a 455, ciascuna rende al massimo 270/365 per unità, meno della serie continua alle soglie successive. Nessuna misura anti-farming.

## Collaudo fisico da effettuare

[Procedura accelerata su profilo isolato](collaudo.md)

- [ ] iPhone reale in Safari e PWA, Home stretta, aree sicure, logo e impostazioni liberi, dialogo scorrevole e VoiceOver.
- [ ] Profilo esistente, saldo e partita invariati. Aprire, sospendere e riprendere senza vittoria.
- [ ] Vincere normalmente, con errori, aiuto e Prova. Ripetere nella stessa data e oltre mezzanotte.
- [ ] In profilo di test verificare 20, 24 e 48 ore, cambio fuso e ritorno dal background.
- [ ] Solo in regression simulare recupero prima e dopo una nuova vittoria. Provare doppio tap e mancata conferma.
- [ ] Riscuotere offline, chiudere subito e riaprire. Controllare saldo, record e seconda finestra concorrente.
- [ ] Verificare assenza di simulazione nella build ordinaria.

Screenshot Chromium 390×844 con profilo di test e tempo controllato. [Home](home.png) · [Premio](premio.png) · [Recupero simulabile](recupero.png)

## Evidenze Foundation · 17 dicembre 2026

| Comando | Esito |
| --- | --- |
| git status -sb, git log -3 --oneline, git diff --check | Base verificata e diff senza errori |
| npm run lint, npm run typecheck, npm run build | PASS, build PWA con 30 risorse in precache |
| npm run audit | PASS con sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm run format:check | 41 file preesistenti CRLF segnalati in Windows. PASS su copia temporanea LF e nel workspace con -- --end-of-line auto |
| npm test | 291/291 in 27 file. Due timeout iniziali durante gli E2E, superati al riesame separato senza cambiare i timeout |
| npm run test:e2e | Eseguito sui due progetti. Rilevato e corretto overflow a 320 px. WebKit bloccato all’avvio |
| npx playwright test streak.spec settings.spec --project=chromium --workers=2 | 12/12 dopo correzione, inclusi Prova offline e recupero |
| npx playwright test --project=chromium --workers=5 | 228/228 sulla build finale, inclusi accessi concorrenti, gameplay, aiuti e PWA |
| npx playwright install webkit e npx playwright test streak.spec --workers=1 | WebKit 2388 termina prima della navigazione con 0xC0E90002. Windows Code Integrity segnala nghttp3.dll. Nessuna modifica alle policy |

Test aggiunti in tests/unit/streak.test.ts e tests/e2e/streak.spec.ts. Screenshot rigenerabili con PAWZZLE_STREAK_SCREENSHOTS=1 durante il test Chromium. Aggiornati docs/01-functional-analysis.md, 02-functional-requirements.md, 03-technical-design.md, 05-test-strategy.md e 06-development-roadmap.md. Nessuna dipendenza aggiunta. Review funzionale favorevole. WebKit è demandato alla CI. Collaudo fisico e review conclusiva restano aperti. Foundation incompleta.

## Riscontro dopo la review funzionale · 17 dicembre 2026

Corretti il termine del recupero senza vittoria e la riconciliazione delle soglie provvisorie. Aggiunta la rinuncia esplicita. Tabella e periodicità confermate senza modifiche. Preservate sopra le evidenze della prima esecuzione.

- npm run lint, npm run typecheck, npm run build e npm run format:check -- --end-of-line auto superati. Audit precedente invariato, dipendenze invariate.
- npm test superato con 294/294, inclusi 10 test mirati della serie. Verificati anche la conferma a un’ora dal termine, il replay, il trasferimento della ricevuta e la sovrapposizione delle soglie.
- npx vite build --mode regression --outDir dist-regression/site e npx playwright test --project=chromium --workers=5 completati con 230/230. Fusione e rinuncia conservano sessione, livelli e saldo dopo riapertura.
- Ispezione dei bundle JS con Select-String. «Simula recupero», «Recupero simulato riuscito» e il prefisso eventi recovery/ sono assenti da dist e presenti solo in dist-regression/site. Il ramo di conferma simulata in App e il pulsante in StreakPanel richiedono entrambi la modalità regression.
- I due blocchi console di collaudo.md sono stati eseguiti con Node, Vite preview e Chromium isolato su loopback. Verificato ora(93) al 5 febbraio 2026 ore 09 locali. Nessun profilo reale usato.
- WebKit non rieseguito dopo la review. Windows Code Integrity blocca nghttp3.dll. Nessuna modifica o elusione della policy. Il workflow Pages esegue npm run test:e2e anche su WebKit. Foundation resta incompleta fino alla verifica CI. Nessun push o deploy, pubblicazione subordinata alla review conclusiva.
