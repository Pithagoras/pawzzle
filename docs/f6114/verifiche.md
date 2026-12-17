# Registro F6.11.4 · 17 dicembre 2026

## Foundation

- npm run lint e npm run typecheck superati. npm run audit ammette soltanto glob, minimatch, vite-plugin-pwa e workbox-build già autorizzati.
- npm run format:check ha segnalato terminatori CRLF locali. npm run format:check -- --end-of-line auto superato nel workspace e comando standard superato nella copia temporanea LF degli stessi sorgenti. Nessuna riformattazione dei motori.
- npm test -- --maxWorkers=3, 309 test superati in 27 file. tests/unit/backgrounds.test.ts verifica dieci corrispondenze, ordine, 22 hash distinti, giorno precedente, soglia, perdita, ripetizione, record maggiore della serie e seconda lettura. tests/unit/streak.test.ts verifica anche le ricompense simultanee e la conservazione dei diritti.
- npm run build e npx vite build --mode regression --outDir dist-regression/site superati. SHA-256 delle nove scene confrontato con i flussi WebP nello ZIP. Tutti identici.
- Chromium, prima esecuzione con inventario del vecchio test restyle ancora fermo a quattro file. Corretto il confronto per verificare tutti i percorsi esatti. Nella suite ampliata a cinque worker 249/250, timeout del primo jingle in audio.spec.ts. Ripetizione isolata invariata con --repeat-each=3 e un worker superata 3/3. Esecuzione completa finale con npx playwright test --project=chromium --workers=4 superata 250/250 in 2,6 minuti.
- npx playwright test --project=webkit-iphone --workers=1 --max-failures=1 bloccato all’avvio. Microsoft-Windows-CodeIntegrity/Operational segnala che Playwright.exe di webkit-2388 non può caricare nghttp3.dll per i requisiti di firma aziendali. Nessun intervento sulle policy. Demandare l’intera suite WebKit alla CI prima di considerare superata Foundation.

## Collezione e resa

Con PAWZZLE_F6114=1, npx playwright test collection.spec --project=chromium -g "catalogo offline" ha superato 6/6 casi. Il test usa beforeReward(2) con record 365, Orizzonte orbitale già acquisito e in uso. Verifica le undici selezioni con reload offline per ogni viewport. Le catture individuali restano in dist-regression, le tavole in questa directory. Aggiornati anche streak.spec.ts per premi singoli e simultanei, restyle.spec.ts per cache e pwa-update.spec.ts per individuare Orizzonte orbitale tramite ID. La prova tra build effettive è descritta nelle [misure](misure.md).

| Viewport Chromium | Home e partita | Spotlight offline |
|---|---:|---:|
| 320×568 | 11/11 | 11/11 |
| 390×844 | 11/11 | 11/11 |
| 414×848 | 11/11 | 11/11 |
| 414×896 | 11/11 | 11/11 |
| 430×932 | 11/11 | 11/11 |
| 1280×900 | 11/11 | 11/11 |

Esaminate le 132 catture in tavole ridotte. Le scene coprono il viewport senza bande né stiramenti. Il taglio verticale è più pronunciato su desktop. L’anteprima integrale rimane disponibile. Pannelli chiari e bordi isolano comandi e griglia dalle zone ricche di dettaglio. A 320×568 lo spazio sotto i comandi è ridotto. Titoli entro le schede, ultima scheda raggiungibile, un solo stato in uso. Nessun intervento grafico proposto. Test esistenti per safe area simulate e oscuramento, controllo dello spotlight sui singoli sfondi. Nella prova offline a 390×844, su 125 campionamenti requestAnimationFrame fra Home, partita e ritorno, nessuna scena assente, sostituita o priva di dimensioni naturali. Il controllo DOM non certifica la fluidità del compositore o le safe area fisiche di iPhone.
