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
SPK, F1, F2, F3 e F4 sono conclusi. La revisione grafica degli angoli delle celle è autorizzata prima di F5.1.
Il piano F5.1 è approvato e il perimetro di sviluppo del motore è limitato alla sola F5.1 in `docs/06-development-roadmap.md`. Ogni passaggio alla sottofase successiva richiede approvazione esplicita. Preservare il comportamento approvato su iPhone.
Il workflow Pages pubblica dopo un push su `main` o un avvio manuale da `main`, a controlli superati. Le pull request e gli altri branch sono esclusi dalla pubblicazione.

## Controlli Foundation
Eseguire lint, controllo della formattazione, typecheck, audit, unit, build ed E2E su Chromium e WebKit. Il gate audit ammette soltanto gli advisory moderati accettati nel design tecnico, nella catena autorizzata. Ogni altro rilievo richiede valutazione e blocca la pubblicazione.
