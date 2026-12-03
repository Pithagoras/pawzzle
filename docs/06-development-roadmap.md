# Roadmap e Definition of Done

Una fase per volta; attendere approvazione utente prima della successiva. Le funzionalità future non vanno implementate anticipatamente.

## SPK — Spike tecnologico (primo incarico)
Obiettivo: validare pipeline Windows→build web→hosting HTTPS→iPhone PWA e gesture. Realizzare una griglia demo 4×4, croce e paw SVG originali, tap singolo immediato al rilascio e doppio entro 250 ms, feedback di pressione, trascinamento bidirezionale, impronte bloccate, reset generale e salvataggio/ripristino locale. Configurare Vite, TypeScript, React, PWA, manifest e icone minime; predisporre build e workflow GitHub Pages (non pubblicare senza accesso/consenso). Usare test mirati sulle gesture con clock controllato e smoke build. Nessun motore di gioco, verifica, Prova, aiuto, progressione, generator o rifinitura artistica.

### Verifiche locali

- [x] Progetto eseguibile su Windows, con istruzioni e comandi verificati.
- [x] Griglia 4×4 e asset locali originali.
- [x] Singolo al rilascio senza attese. Doppio entro 250 ms inclusi, coperto dai test a 249, 250 e 251 ms.
- [x] Interruzione del riconoscimento del doppio alla pressione di un’altra cella o all’avvio di un trascinamento. Sequenze rapide, cancellazione e triplo tap.
- [x] Lieve feedback di luminosità alla pressione.
- [x] Trascinamento bidirezionale con modalità fissata dalla prima cella, stati misti, ripassi e inversioni.
- [x] Impronte bloccate e ripristino della demo dopo reset confermato.
- [x] Interruzioni del trascinamento e rilascio senza tap involontario.
- [x] Ripristino delle celle e avvio offline nei test browser di produzione.
- [x] Build e precache verificati in locale, workflow Pages predisposto.

### Collaudi gesture su iPhone reale

| Versione | Esito comunicato dall’utente | Perimetro |
|---|---|---|
| v3 | 10 criteri su 10 superati | Singolo immediato, doppio entro 250 ms, feedback alla pressione e trascinamento |
| v4 | 12 criteri su 12 superati | Trascinamento bidirezionale, impronte bloccate e reset demo |

Il sistema di input è approvato. Modello, versione iOS e identificativi delle build non sono stati comunicati.

### Collaudo finale PWA su iPhone reale

Esiti comunicati dall’utente per il collaudo della versione pubblicata. URL, modello, versione iOS e identificativi delle build non sono stati comunicati.

| Scenario | Esito |
|---|---|
| Prima versione PWA avviata con marcature salvate | PASS |
| Rilevamento della nuova versione pubblicata | PASS |
| Aggiornamento volontario tramite comando nell’app | NON VERIFICATO · opzionale |
| Conservazione delle marcature precedenti | PASS |
| Disponibilità delle nuove gesture dopo l’aggiornamento | PASS |
| Avvio standalone in modalità aereo | PASS |
| Modifica e ripristino delle marcature offline | PASS |

### Definition of Done SPK

- [x] Build e regressione dello SPK verificate su Windows.
- [x] Input approvato su iPhone reale.
- [x] Rilevamento della nuova versione, salvataggi preservati, avvio standalone e ripristino offline verificati su iPhone reale.
- [x] Installazione della nuova versione senza ricaricamento involontario della scheda in uso, verificata su Chromium e WebKit. Evidenza nella [strategia di testing](05-test-strategy.md#verifica-del-ciclo-di-aggiornamento-spk).

**SPK concluso e approvato.** I criteri obbligatori sono soddisfatti. La prova del comando di aggiornamento volontario su iPhone resta facoltativa.

## F0 — Foundation
Fase autorizzata. Consolidare Domain, Application, Presentation e Infrastructure, mantenendo lo stack SPK e l’input approvato. Aggiungere schema locale v1 limitato alla demo, con precedenza su una copia legacy valida conservata per recupero. Predisporre ESLint, Prettier, test e CI con gate audit sulle sole eccezioni moderate approvate. DoD: controlli, regressione SPK, migrazione e ciclo PWA verificati in locale. La F1 richiede approvazione esplicita.

Implementazione approvata. La build e la regressione completa sono passate prima della reinstallazione da lockfile. Dopo `npm ci`, lint, formattazione, typecheck, audit e unit sono passati di nuovo.

- **Impedimento ambientale verificato.** Su Windows, dopo l’installazione pulita, il caricamento del modulo nativo di Rollup 4.69.3 fallisce con errore 4551. Il caricamento diretto tramite Node riproduce il rifiuto. Il log Windows Code Integrity registra gli eventi 3077 e 3033 sullo stesso file e indica la policy `VerifiedAndReputableDesktop`. Versione e integrità del pacchetto nel lockfile coincidono con lo SPK.
- **Dettaglio ancora da confermare.** Il motivo preciso per cui la policy rifiuta il binario dopo la reinstallazione, mentre la build precedente era riuscita, resta da determinare. Le dipendenze e le protezioni di sistema non sono state modificate per aggirare il blocco.
- **Verifiche residue.** Eseguire il workflow GitHub Actions dopo il push manuale e verificare build ed E2E da installazione pulita sul runner. Verificare il deploy manuale dopo i controlli verdi e svolgere il collaudo finale della Foundation su iPhone reale.

## F1 — Core gameplay
Griglie 4..10, regioni, input definitivo, fixture certificata, validator, Verifica manuale, contatore errori e vittoria. DoD: RF01–08, RF15, RF48–52, RF55 per Normale e test relativi; nessun feedback anticipato sugli errori; fixture controllata con enumerazione indipendente prima del solver completo.

## F2 — Modalità Prova
Working board, snapshots, Undo, Conferma, Annulla, indicatori temporanei e guardie. DoD: RF17,23–28,31–32,53,55 per Prova; un doppio tap conta come una mossa Undo che ripristina lo stato precedente al primo tap e un intero trascinamento, di inserimento o cancellazione, conta come una mossa Undo; no undo normale; E2E04–06.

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
