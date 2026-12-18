# F6.14 · Home Storybook

Baseline locale `989f00d`. In attesa di review grafica.

Il logo deriva dal PNG originale, ridimensionato in WebP trasparente da 1086×362 px (67.990 byte). Il supporto in pergamena è un SVG separato. Gli undici sfondi rimangono invariati. Il centro resta libero. Il contatore presente nel mockup è stato omesso come richiesto. Il livello 52 della fixture è HARD e la Home riporta la stessa categoria del tabellone.

## Screenshot Chromium

- [Il rifugio](il-rifugio.png)
- [Orizzonte orbitale](orizzonte-orbitale.png)
- [Giardino giapponese](giardino-giapponese.png)
- [Il giardino delle stelle](giardino-delle-stelle.png)
- [Viewport 320×568](minimo-320.png)

## Verifiche locali

- TypeScript, ESLint e Prettier sui file coinvolti, build Vite ordinaria, regression e con strumenti disabilitati.
- Vitest, 7 casi sulle cinque difficoltà effettive e sull’assenza di una categoria durante preparazione ed errore.
- Playwright Chromium, 28 casi mirati superati nella selezione finale più il controllo concorrente «stale snapshot reset». Verificati anche la riapertura offline, la navigazione da tastiera, l’accesso agli undici sfondi, le conferme dei reset e la conservazione del profilo.
- Il test Reset achievement attende ora che il Worker abbia riempito la riserva prima di confrontare i profili completi. La prima esecuzione aveva rilevato un puzzle aggiunto in background durante il confronto.
- Verificati ingombri e aree sicure simulate su 320×568, 375×667, 390×844, 414×848 e 430×932. Controllata separatamente l’assenza dei reset in Home e Impostazioni con VITE_ENABLE_PROFILE_RESET=false.

Restano da verificare su iPhone fisico le aree sicure in modalità installata, il contrasto delle etichette e l’annuncio del livello con VoiceOver. WebKit e Foundation completa non eseguiti. Nessun push o deploy.
