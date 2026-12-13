# Playtest Android dopo F6.7

## Perimetro e stato

Il ramo main parte da dfd1623 (applicazione 73eb7dd). Nessun merge. Nessuna pubblicazione autorizzata in questa fase. EXP11.5c.3 è sospesa. Rimane aperto il rilievo sull’azzeramento della diagnostica durante la navigazione. Nessuna correzione della diagnostica. Il ramo experiment/grid-11x11 resta a 7f39b81 e il suo sito a 7ededb2.

## Decisioni definitive

- 09f05fc, cherry-pick di 6159b51. La difficoltà di distinguere corallo e orchidea è stata confermata su Android. Solo la regione 9 cambia da #E87889 a #D95765, inclusi i due medaglioni. L’orchidea resta #DF83C2. Il kit storico F6.1 rimane archiviato con la palette originale. Il test di regressione sostituisce solo l’indice 9 nelle attese.
- 6f6e696, cherry-pick di 3220603. Entrambi i tratti dell’anello universale sono #641B36. Rimangono croce avorio, raggi e spessori originali.

Rilievi di EXP11.5a conservati. La distanza CIEDE2000 dall’orchidea passa da 14,63 a 20,83. Sul fragola il contrasto dell’anello sale da 1,10 a 3,14. Il contorno marrone ordinario resta a 2,33 e l’avorio a 3,64. Rimane un margine ridotto per il contorno, soprattutto con antialiasing. Nessuna attestazione di conformità WCAG. Sul Samsung la giocatrice dovrà verificare la separazione fra le due regioni, gli errori e le marcature normali.

## Eccezione temporanea per il playtest

5f473e1 porta selettivamente 3d9d240 sulle dimensioni 6–10. In `src/application/hints.ts` il flag `HINT_CONSUMPTION_ENABLED = false` lascia il saldo effettivo visibile e invariato, anche a zero. La rivelazione e il nuovo suggerimento incrementano la statistica. Riaprire il suggerimento attivo non la incrementa. Conferme, vincoli di Prova, dotazione di dieci aiuti e schema restano quelli di F6.7. Prima della release definitiva impostare il flag a true, ricostruire e ripetere i test. Nessun meccanismo di ricarica.

## Aggiornamento e isolamento

Per la verifica locale in PowerShell, disporre della build originale F6.7 sotto `dist-regression/f67` con base /pawzzle/. Eseguire dalla radice con le dipendenze già presenti.

```powershell
npm.cmd run build
$env:PAWZZLE_F67_BASELINE = 'dist-regression/f67'
npm.cmd run test:e2e -- --workers=2 --reporter=list
```

La prova opzionale F6.7 porta il saldo a zero nella vecchia build usando gli aiuti reali. Confronta il profilo dopo aggiornamento e reload offline, incluso il puzzle attivo, la riserva di cinque, le preferenze, lo sfondo, le statistiche, la rivelazione e, in due scenari distinti, Prova con Undo e suggerimento attivo. Il tempo può solo avanzare. Il suggerimento si riapre senza doppio conteggio e si può rivelare ancora a saldo zero.

Controllo supplementare su loopback in contesti nuovi Chromium e WebKit. Servire sulla stessa origine la build pubblicata dell’esperimento e F6.7, poi sostituire solo il contenuto di /pawzzle/ con dist. Aprire la scheda sperimentale 11 e una partita stabile 10×10 già assegnata con errore, due vite e saldo zero. Riaprire l’installazione stabile, aggiornare il Service Worker e accettare il prompt. Dopo il reload offline, verificati il passaggio da corallo a fragola sulla stessa griglia, il medaglione, il cambio dell’anello e il pulsante Aiuto 0. Invariati il salvataggio sperimentale di prova, l’URL del controller e i 30 URL della precache sperimentale. Riapertura offline della scheda sperimentale riuscita in entrambi i motori.

In una prova limite di aggiornamento nella stessa navigazione della prima installazione, il nuovo worker si è attivato ma la pagina precedente non si è ricaricata automaticamente. Riprodotto su entrambi i motori. Se necessario chiudere e riaprire Pawzzle dopo l’aggiornamento. Nessun reset, disinstallazione o cancellazione dei dati. Il caso ordinario di installazione già riaperta ha superato la prova automatica.

## Verifiche e diagnosi

- Flag true, 234 unitari superati e 38 E2E mirati superati (aiuti, procedurale, aggiornamenti). Flag false, 234 unitari superati. Inclusi i 228 della baseline. Lint, typecheck, audit e build superati. Solo eccezioni note per glob, minimatch, vite-plugin-pwa e workbox-build.
- Su Windows `npm.cmd run format:check` ha segnalato 42 file estratti con CRLF. Verifica in sola lettura dei 42 file con LF superata. `npm.cmd run format:check -- --end-of-line auto` superato. Controllo Prettier dei contenuti Git di e09157b tramite git cat-file --batch con la configurazione originale, 127/127 conformi. Nessuna riscrittura di massa.
- Nei nuovi test sono stati corretti tre errori di verifica. Il colore è su ::before, il controllo audio di F6.7 ha ruolo switch e gli SVG compilati possono usare apici singoli. Nessuna modifica applicativa per i test.
- Prima suite completa, 336 superati, uno escluso, nove falliti. Otto confronti su griglia 10×10 leggevano ancora il corallo dal kit storico. Corretta solo l’attesa di indice 9. In WebKit il test “preferenza persistente, stato immediato e ripristino offline” ha trovato vuota la cella 6 dopo due tap. Tre ripetizioni seriali superate e successiva suite completa positiva per questo test. Causa iniziale indeterminata, da monitorare senza modificare gesture o test.
- Verifiche grafiche su 320×568, 390×844, 430×932 e 1280×900. Il test aggiuntivo 360×800 controlla colori, medaglioni, errore e larghezza su una partita 10×10. È una simulazione di viewport, non un test su Samsung fisico.
- Seconda suite con due worker e dieci verifiche aggiuntive, 354 superati, uno escluso, un fallimento WebKit in settings.spec.ts a 1280×900 con orizzonte-orbitale. Dopo il comando la Home era ancora visibile, titolo Impostazioni assente entro 5 s. Tre ripetizioni isolate superate. Causa non accertata.
- Suite finale completa sulla stessa build, con PAWZZLE_F67_BASELINE impostata come sopra e `node_modules\.bin\playwright.cmd test --workers=1 --reporter=list`. In 10,8 minuti 355 superati, zero fallimenti, uno escluso (CDP su WebKit). Inclusi quattro aggiornamenti reali fra build locali, anello su tutte le 40 combinazioni dimensione/regione in ciascun motore e i due casi WebKit segnalati. Nessun cambiamento ai test di microanimazioni e impostazioni. Il superamento seriale non dimostra la causa dei fallimenti paralleli.
