# F6.11.2 · Serie da due giorni e premi automatici

Base verificata su main locale a 78431db con working tree pulito. Questo contratto sostituisce le parti di F6.11.1 relative a origine, indicatore e premi. Nessun push o deploy.

## Contratto RF66

T è l’ultima vittoria effettiva. Ogni vittoria aggiorna T anche con errori, aiuti o Prova confermata. Solo la prima vittoria per data locale incrementa il conteggio. Le durate sono assolute, indipendenti da fuso e ora legale.

- Prima data valida. Il profilo conserva run.count 1 come origine interna, visibile come 0. Nessun record di un giorno, avviso o recupero. Da T + 24 ore l’origine è inefficace. Il calcolo avviene in lettura, senza timer di scrittura. La successiva vittoria riparte da una nuova origine.
- Seconda data valida prima di T + 24 ore. La serie passa direttamente a 2. Il record è il massimo delle sole serie effettive.
- Da 2 giorni. La Home mostra fiamma e numero, con ! rosso da T + 20 ore fino a T + 24 ore escluse. Durante la recuperabilità resta visibile il valore proteggibile, senza altri simboli o variazioni di colore. Il riepilogo consente la consultazione.
- Da T + 24 ore a T + 48 ore escluse. La modale si apre automaticamente prima di avvio, ripresa o riavvio e al termine di una partita che attraversa la scadenza. Si applicano le [tre scelte e il consumo del Freeze](../f6111/consegna.md). Nessuna protezione da sola sposta T. Dopo il recupero senza nuove vittorie il preavviso va da T + 44 a T + 48 ore. A T + 48 la serie è interrotta. Una vittoria già salvata in attesa di attribuzione conserva data e ora originali.
- Premi. Resta la [tabella approvata](../f611/consegna.md#premi-e-confronto-esaustivo), da +1 aiuto al giorno 3 fino a 270 cumulativi al giorno 365 e poi +90 ogni altre 90 unità. Ogni premio è ripetibile in nuove serie. Nessuna pubblicità o azione di riscossione. Dopo la scrittura di un nuovo traguardo compare una congratulazione per 3,2 secondi, senza bloccare i tocchi. Il messaggio scompare anche tornando in Home o avviando il livello successivo.

## Profili e atomicità

Il formato streak v2 resta compatibile. La chiave serie/soglia deduplica i premi. creditRewards prepara saldo e ricevute claimedAt nello stesso profilo per la scrittura unica protetta da ProfileAccess. Vale sia per le vittorie dirette e con aiuto sia per quelle conteggiate dopo la scelta di recupero. La riapertura legge le ricevute già registrate. In caso di interruzione prima della scrittura gli arretrati sono ricalcolati sul vecchio saldo.

La migrazione accredita solo gli arretrati e conserva gli importi originari. Un vecchio record di 1 diventa 0. Se una vittoria era in attesa di recupero su una serie di un giorno, viene acquisita come nuova origine senza modale né addebito. Nessun reset. Nessuna modifica a motori, classificatore, curva, flag, dipendenze o servizi.

## File e comandi

- src/domain/streak.ts, src/application/streak.ts e src/infrastructure/profile-storage.ts per soglia, accredito e compatibilità.
- src/presentation/App.tsx, StreakPanel.tsx e streak.css per indicatore, riepilogo e feedback.
- tests/unit/streak.test.ts e tests/e2e/streak.spec.ts per le regressioni. Aggiornati i documenti 01, 02, 03, 05 e 06, questa cartella e il [collaudo accelerato](collaudo.md).

| Comando | Risultato |
| --- | --- |
| git status -sb, git log -1 --oneline, git diff --check | Base verificata e diff senza errori |
| npm run lint, npm run build con typecheck | PASS |
| npm run audit | PASS con sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm run format:check | 41 file preesistenti CRLF segnalati in Windows. PASS su copia LF e in workspace con -- --end-of-line auto |
| npm test | 297/297, inclusi 13 test della serie |
| npx vite build --mode regression --outDir dist-regression/site | PASS |
| npx playwright test streak.spec --project=chromium --workers=3 | 10/10. Inclusi scadenza senza scelta della prima data, passaggio 0 → 2 → 3, accredito offline, migrazione con premio già ricevuto e arretrato, reload, modale e Freeze |
| npx playwright test --project=chromium --workers=5 | 236/236 inclusi gameplay e accessi concorrenti |

### WebKit e verifiche aperte

Con npx playwright test --project=webkit-iphone --workers=1 --max-failures=1 il primo avvio è fallito prima della navigazione, 235 prove non eseguite. WebKit 2388 termina con 0xC0E90002. Il registro Windows Code Integrity indica nghttp3.dll. Nessuna modifica o elusione della policy. Foundation resta incompleta fino alla verifica WebKit in CI. Collaudo fisico da eseguire, nessun iPhone verificato.

## Screenshot Chromium 390×844

Rigenerabili con PAWZZLE_STREAK_SCREENSHOTS=1 durante la suite mirata. Origine e primo premio usano le soglie reali. Le dimostrazioni di recupero usano 7 giorni.

- [Prima giornata](origine.png) · [Serie attiva](attivo.png) · [Ultime quattro ore](home.png)
- [Riepilogo](serie.png) · [Primo accredito automatico](premio.png)
- [Modale ordinaria](ordinaria.png) · [Simulazione pubblicitaria](recupero.png) · [Freeze disponibile](freeze.png) · [Vittoria in attesa](vittoria.png)
