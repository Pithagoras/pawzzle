# Pawzzle — Istruzioni per gli agenti

## Obiettivo
PWA puzzle logico mobile-first, inizialmente gratuita, per validare una pipeline di vibe coding. Nessun backend.

## Principio pre-release
Pawzzle è attualmente in fase pre-release. Gli unici tester sono Alberto e sua moglie. Non introdurre migrazioni complesse, retrocompatibilità funzionale o attribuzioni retroattive delle ricompense, salvo esplicita richiesta di Alberto. Preservare i salvataggi ordinari senza introdurre complessità non necessarie.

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
F5.7a–F5.7e e la macrofase F5.7 sono concluse con accettazione funzionale e prestazionale. La selezione A è la baseline distribuita. Le criticità qualitative rimangono nel backlog. F6.1 è chiusa con collaudo estetico 25/25. F6.2 e F6.2a sono chiuse con collaudo mirato 8/8 e accettazione del rilievo prestazionale residuo. F6.3 e le relative rifiniture sono chiuse. F6.4 è chiusa con collaudo su iPhone. F6.5 è chiusa con collaudo funzionale e artistico su iPhone. F6.6 e F6 sono chiuse dopo il collaudo su iPhone. F6.7a–F6.7c e F6.7 sono chiuse dopo il ricollaudo su iPhone reale (13/13 PASS). La baseline applicativa consolidata è `73eb7dd`. La preparazione del branch `experiment/grid-11x11` e la fase F7 richiedono autorizzazione esplicita. [Verbale di chiusura](docs/f67c/consegna.md#chiusura-f67)
Il workflow Pages pubblica dopo un push su `main` o un avvio manuale da `main`, a controlli superati. Le pull request e gli altri branch sono esclusi dalla pubblicazione.

## Controlli Foundation
Eseguire lint, controllo della formattazione, typecheck, audit, unit, build ed E2E su Chromium e WebKit. Il gate audit ammette soltanto gli advisory moderati accettati nel design tecnico, nella catena autorizzata. Ogni altro rilievo richiede valutazione e blocca la pubblicazione.
