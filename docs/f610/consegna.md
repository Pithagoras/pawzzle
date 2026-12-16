# F6.10 · Impostazioni nella Home

RF65. Screens.tsx riusa l'ingranaggio esistente e la stessa azione. Il pulsante nativo ha nome accessibile «Impostazioni». In style.css il disco avorio e terracotta misura 44×44 CSS px e segue i margini superiore e destro della pagina, almeno 12 px. Il pannello centrato recupera 88 px nelle viste misurate. L'angolo sinistro resta libero. Schermata Impostazioni e gestione delle preferenze invariate.

## Confronti Chromium

Profilo nuovo, livello 1, Il rifugio. Prima su 9d739fa, dopo su build locale F6.10.

| Vista | Prima | Dopo |
|---|---|---|
| 320×568 | ![Prima a 320](prima-320.png) | ![Dopo a 320](dopo-320.png) |
| 390×844 | ![Prima a 390](prima-390.png) | ![Dopo a 390](dopo-390.png) |
| 414×896 | ![Prima a 414](prima-414.png) | ![Dopo a 414](dopo-414.png) |
| 430×932 | ![Prima a 430](prima-430.png) | ![Dopo a 430](dopo-430.png) |

## Verifiche

La prima anteprima ha evidenziato il margine ereditato dai pulsanti centrali, azzerato solo sull'ingranaggio. Primo typecheck e build con il test degli inset bloccati da TS2339 nella rimozione dello stile temporaneo. Corretta la pulizia del test.

- Superati npm run lint, npm run format:check su copia dell'indice Git con core.autocrlf=false, npm run typecheck, npm run audit con eccezioni ammesse e npm run build.
- npm run test ha superato 284 test. A unit conclusi, npm run test:e2e -- --workers=2 ha dato 451 PASS e 1 SKIP su WebKit per il trascinamento CDP.
- settings.spec.ts ha superato 20 casi su Chromium e WebKit, con entrambi gli sfondi, le quattro viste illustrate e 1280×900. Verificati nome accessibile, forma, bersaglio, margini anche simulando 47 px sopra e 22 px a destra, apertura al tap e da tastiera, ritorno e preferenza audio dopo reload.

Resta da osservare su dispositivo fisico la raggiungibilità nella PWA installata con gli inset reali.
