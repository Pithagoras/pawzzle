# Roadmap e Definition of Done

Una fase per volta; attendere approvazione utente prima della successiva. Le funzionalità future non vanno implementate anticipatamente.

## SPK — Spike tecnologico (primo incarico)
Obiettivo: validare pipeline Windows→build web→hosting HTTPS→iPhone PWA e gesture. Realizzare una semplice griglia 4×4 (layout dimostrativo, non necessariamente puzzle giocabile), croce e paw SVG originali, tap singolo differito/doppio a 300 ms, cancellazione e salvataggio/ripristino locale. Configurare Vite, TypeScript, React, PWA, manifest e icone minime; predisporre build e workflow GitHub Pages (non pubblicare senza accesso/consenso). Usare test mirati sulle gesture con fake timer e smoke build. Nessun motore di gioco, verifica, Prova, aiuto, progressione, generator o rifinitura artistica.

Criteri di accettazione:
- [ ] Progetto eseguibile localmente da Windows; istruzioni e comandi reali.
- [ ] Griglia 4×4 e asset locali originali.
- [ ] Primo tap nessuna croce durante 300 ms; scadenza singolo; doppio direttamente paw.
- [ ] Tap differenti, cancellazione, triplo tap, no eventi duplicati; test automatici.
- [ ] Reload ripristina celle.
- [ ] Build produzione e PWA precache funzionanti; workflow Pages pronto.
- [ ] URL HTTPS effettivamente pubblicato, quando autorizzato.
- [ ] iPhone: nessuno zoom involontario, Home/standalone, gesture confortevoli.
- [ ] iPhone: avvio in modalità aereo, modifica e ripristino.
- [ ] Aggiornamento PWA senza perdita di salvataggio.

Separare verifiche automatizzate da quelle manuali. Se manca accesso GitHub o iPhone, consegnare quanto verificato e segnare i gate manuali come pendenti; non dichiarare SPK completato. Lo spike può essere incorporato nella foundation, senza duplicare progetti.

## F0 — Foundation
Consolidare struttura, dipendenze/lockfile, comandi, lint/typecheck, unit/component/E2E, CI, storage versionato e documentazione setup. DoD: pipeline verde; nessuna logica futura anticipata; gestire eventuale migrazione dei soli dati demo senza fingere che siano partite reali.

## F1 — Core gameplay
Griglie 4..10, regioni, input definitivo, fixture certificata, validator, Verifica manuale, contatore errori e vittoria. DoD: RF01–08, RF15, RF48 e test relativi; nessun feedback anticipato; fixture controllata con enumerazione indipendente prima del solver completo.

## F2 — Modalità Prova
Working board, snapshots, Undo, Conferma, Annulla, indicatori temporanei e guardie. DoD: RF17,23–28,31–32; doppio tap una mossa; no undo normale; E2E04–06.

## F3 — Persistenza e progressione
Home, livelli statici certificati, una sessione, sblocco sequenziale, replay, timer/statistiche, restore prova/Undo, reset e abbandono. DoD: RF09–12,16,29–30; offline save e migrazioni verificati, E2E08–10.

## F4 — Aiuti
Rivela impronta, saldo iniziale configurabile (10), debug refill solo dev, immutabilità, persistenza atomica, stats/reset. DoD: RF14,33–41,43–44, E2E07/13. Nessun reward service, pubblicità o acquisto.

## F5 — Puzzle Engine
Solver completo, generatore CLI deterministico, validazione catalogo, benchmark per tutte le dimensioni, catalogo revisionato manualmente. DoD: RF13/RNF10; ogni puzzle unico e connesso; seed riproducibili; limite tentativi gestito; nessun generator runtime. Quantità livelli e classificazione finale da concordare dopo risultati empirici.

## F6 — Direzione artistica
Fase separata da definire con utente; non è un gate estetico dell'MVP funzionale. Cornici, sfondi, animazioni, audio sono fuori baseline. Nessuna copia di asset di terzi.

## F7 — Release candidate PWA
Regression suite, validazione catalogo, aggiornamento offline e collaudo iPhone reale. DoD: tutti RF obbligatori e RNF verificati, bug bloccanti risolti o dichiarati; deploy autorizzato, setup e note di release aggiornati. App Store escluso.

## DoD generale
Codice limitato allo scope; tests e build riusciti; documentazione coerente; nessuna regressione nota nascosta; elenco file, comandi, risultati e limiti; approvazione utente prima di avanzare.
