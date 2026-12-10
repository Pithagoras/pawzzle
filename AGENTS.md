# Pawzzle — Istruzioni per gli agenti

## Obiettivo
PWA puzzle logico mobile-first, inizialmente gratuita, per validare una pipeline di vibe coding. Nessun backend.

## Fonti normative
Leggere `docs/01-functional-analysis.md`, `02-functional-requirements.md`, `03-technical-design.md`, `04-puzzle-engine.md`, `05-test-strategy.md`, `06-development-roadmap.md`. Le specifiche prevalgono sugli esempi e sui mockup precedenti. In caso di conflitto segnalare, non inventare requisiti.

## Regole di lavoro
- Implementare solo la fase assegnata. Non anticipare funzionalità future.
- TypeScript strict; logica di dominio pura, indipendente da React, DOM e storage.
- KISS: niente Redux, backend, Docker, account, DI enterprise o dipendenze superflue.
- Non cambiare regole, UX, soglia tap (250 ms) o scope senza approvazione.
- Testare prima di dichiarare concluso un task; non alterare test per nascondere difetti.
- Bloccare versioni compatibili nel package-lock.json; usare npm ci in CI.
- Asset originali, locali, SVG/CSS; niente copia di asset di Meowdoku.
- Non inserire segreti nel repository; non pubblicare o attivare servizi a pagamento senza consenso.
- A fine fase riportare file modificati, comandi eseguiti, risultati test, problemi aperti e verifiche manuali da svolgere. Non dichiarare verificato un iPhone non realmente testato.

## Fase autorizzata
SPK, F1, F2, F3, F4, F5.1, F5.2, F5.2b, F5.3, F5.4, F5.5 e F5.6 sono conclusi.
F5.7a–F5.7e e la macrofase F5.7 sono concluse con accettazione funzionale e prestazionale. La selezione A è la baseline distribuita. Le criticità qualitative rimangono nel backlog. F6.1 è chiusa con collaudo estetico 25/25. F6.2 e F6.2a sono chiuse con collaudo mirato 8/8 e accettazione del rilievo prestazionale residuo. È autorizzata soltanto F6.3 per ambientazioni, collezione e ricompense estetiche, inclusi F6.3a per la rifinitura del layout, F6.3b per la distribuzione verticale adattiva, F6.3c per la semplificazione del gameplay, F6.3d per la correzione del layout di vittoria e sconfitta e F6.3e per il pannello della prossima ricompensa. F6.4 e le fasi successive richiedono autorizzazione esplicita.
Il workflow Pages pubblica dopo un push su `main` o un avvio manuale da `main`, a controlli superati. Le pull request e gli altri branch sono esclusi dalla pubblicazione.

## Controlli Foundation
Eseguire lint, controllo della formattazione, typecheck, audit, unit, build ed E2E su Chromium e WebKit. Il gate audit ammette soltanto gli advisory moderati accettati nel design tecnico, nella catena autorizzata. Ogni altro rilievo richiede valutazione e blocca la pubblicazione.
