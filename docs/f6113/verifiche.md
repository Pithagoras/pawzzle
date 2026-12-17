# F6.11.3 · Registro delle verifiche

## Risultati locali

| Comando | Evidenza |
| --- | --- |
| git status -sb e git log -1 --oneline | main a 5639dbd, inizialmente pulito e avanti di cinque commit rispetto a origin/main |
| git ls-files e inventario di public/art/backgrounds | Due scene e due miniature. Nessun nuovo asset grafico di gioco |
| npm run lint e npm run typecheck | PASS |
| npm run audit | PASS con sole eccezioni ammesse per glob, minimatch, vite-plugin-pwa e workbox-build |
| npm run format:check | 39 file preesistenti con CRLF segnalati in Windows. PASS su copia temporanea LF e nel workspace con -- --end-of-line auto |
| npm test | 299/299 in 27 file |
| npm run build | PASS, 30 voci in precache |
| npx vite build --mode regression --outDir dist-regression/site | PASS, 31 voci in precache |
| npx playwright test --project=chromium --workers=5 | 244/244 |
| npx playwright test streak.spec --project=chromium | 17/17 anche dopo la pulizia delle destinazioni degli screenshot |
| git diff --check | PASS |

## Casi verificati

- tests/unit/streak.test.ts copre date consecutive e distanti, ripetizioni, accrediti 7 e 14, replay, scadenze, cambio fuso e ora legale, riapertura, vittoria in attesa, Freeze e rewarded, record e soglie fino a 545 senza ricompense indefinite.
- tests/unit/backgrounds.test.ts verifica corrispondenza tra soglia configurata e asset, unicità, disponibilità e selezione. Le nuove regole di partecipazione non sono applicate allo storico precedente.
- tests/e2e/streak.spec.ts esercita offline i premi simultanei e la riapertura a 320×568, 390×844, 414×896, 430×932 e 1280×900. Verifica separatamente le due notifiche, il mancato doppio accredito e la conservazione della selezione.
- tests/e2e/collection.spec.ts verifica che completare oggi il livello 10 non sblocchi lo sfondo e che i vecchi profili con 10 o 11 livelli conservino i diritti. Audio, microanimazioni, ripristino, accessi concorrenti e gameplay sono inclusi nella suite Chromium. Le prove condizionate a build storiche esterne non sono incluse nel conteggio se la relativa fixture non è configurata.
- Le prime esecuzioni hanno evidenziato il ritorno dell’avviso dopo l’anteprima, una prova offline avviata prima del controllo del service worker e una modifica superflua ai profili procedurali in lettura. Corrette la chiusura del messaggio, la preparazione offline e la lettura dei diritti precedenti. Ripetute le suite.

## WebKit e limiti

npx playwright test --project=webkit-iphone --workers=1 --max-failures=1 ha interrotto la suite al primo avvio. Il processo WebKit 2388 è terminato con 0xC0E90002 prima della navigazione, 243 casi non avviati. Il registro Microsoft-Windows-CodeIntegrity/Operational indica il blocco di nghttp3.dll. Nessuna modifica o elusione delle policy. Verifica WebKit demandata alla CI. Foundation incompleta. Nessun iPhone fisico verificato.

## Riproduzione delle evidenze

Dopo entrambe le build impostare PAWZZLE_STREAK_SCREENSHOTS=1 nell’ambiente del processo Playwright ed eseguire la suite streak su Chromium. Le immagini della consegna sono a 390×844. I controlli invariati rispetto a F6.11.2 non vengono duplicati nel catalogo.
