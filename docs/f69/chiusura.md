# Chiusura EXP-DC e F6.9 · 16 dicembre 2026

**Stabile Pawzzle a6af1f7 su iPhone 11. Alberto riferisce 14 PASS, 0 FAIL, 0 N.E.** Il conteggio riguarda esclusivamente il ricollaudo seguente.

> «Sembra tutto perfetto.»

## Ricollaudo fisico comunicato da Alberto

| Area | Verifica | Esito |
|---|---|---|
| A · Aggiornamento e transizione | Aggiornamento alla nuova stabile | PASS |
| A | Riconoscimento del profilo precedente | PASS |
| A | Reset volontario del profilo | PASS |
| A | Ripartenza dal livello 1 | PASS |
| A | Conservazione dei nuovi progressi dopo riapertura | PASS |
| B · Autocompletamento | Tutte le celle vuote ricevono una X alla vittoria | PASS |
| B | Impronte e marcature precedenti conservate | PASS |
| B | Animazione di vittoria corretta | PASS |
| B | Nessun suono aggiuntivo indesiderato | PASS |
| B | Nessuna vibrazione aggiuntiva indesiderata | PASS |
| B | Statistiche finali corrette | PASS |
| C · Gioco ordinario | Fluidità delle interazioni | PASS |
| C | Generazione e avanzamento | PASS |
| C | Funzionamento offline | PASS |

## Riscontri Git, CI e pubblicazione

Alla verifica iniziale, working tree pulito. Git status, branch e ls-remote concordano su main locale, origin/main e main remoto a `a6af1f7a0d73417d92ad0863cf1f0e16c0777480`. L'integrazione f76c79b e il consolidamento fe30d90 precedono F6.9. Restano invariati exp/difficulty-calibration a 0a79789, experiment/grid-11x11 a af59aa5 e gh-pages di pawzzle-playtest a fe92fc4.

Per lo stesso SHA, [Actions 49889196325](https://github.com/Pithagoras/pawzzle/actions/runs/49889196325) è conclusa con successo su push. I passi del [job build](https://github.com/Pithagoras/pawzzle/actions/runs/49889196325/job/153745275278) confermano npm ci, lint, formattazione, typecheck, audit, unit, build, E2E e caricamento dell'artefatto. Il [job Pages](https://github.com/Pithagoras/pawzzle/actions/runs/49889196325/job/153750169913) e il deployment GitHub 8611670691 risultano riusciti per la [stabile HTTPS](https://pithagoras.github.io/pawzzle/).

Verifica diretta in lettura con API GitHub e richieste HTTPS. HTTP 200 per Home, sw.js, Workbox e 30 URL distinti del precache. Tutte le 25 revisioni esplicite corrispondono ai contenuti. Manifest Pawzzle con start_url e scope relativi a /pawzzle/. Il bundle servito contiene il completamento delle celle vuote condizionato all'esito won.

| Asset servito | SHA-256 |
|---|---|
| index-FGR9yGDj.js | 25ef9452cf84fdebf870e1d30b114f8bffb2c30c6b1d0bf2f9b69b820c9f9931 |
| puzzle.worker-DxJpo3rc.js | 46f88994f078240483b5e1c8ecdc69c90d270d8ec889197c1c89edb7a164ba3b |
| sw.js | 2b2d75d1be042a17a9426fe0f91ea7335284c087fa7be0a9d3ac862bb3be45d8 |

Il bundle principale è identico byte per byte alla copia locale index-DyD6ks--.js. Anche il Worker coincide. Le differenze di index.html si limitano al riferimento al bundle e ai terminatori di riga. In sw.js differiscono quel riferimento e la revisione HTML. Nessuna suite rilanciata, nessuna build, scrittura su profili, pubblicazione o modifica applicativa durante questa registrazione.

## Decisione e limiti

Si chiudono [EXP-DC](../exp-dc/06d3-final-integration/README.md) con B-E, base v2, curva 4, schema 4 e politica D, e [F6.9](consegna.md) con RF64. Il reset volontario riguarda il tester che lo ha riferito. Restano distinti i 21 PASS e il fallback non osservato della [precedente candidata DC](../exp-dc/06d3-final-integration/iphone.md).

- Android fisico resta da collaudare. La transizione del secondo tester non è attestata da questo verbale.
- Restano senza riscontro fisico specifico i fallback e l'adeguatezza dei recovery. L'assenza di vibrazioni indesiderate non certifica il supporto aptico su ogni piattaforma.
- Restano separati i due casi T7 articolati del [ricollaudo F6.8](../f68d2c/consegna.md) e le verifiche di altri protocolli, tra cui desktop, esportazione diretta da Safari e aggiornamento con questionario parziale del playtest. Nessuna riapertura della raccolta cognitiva.

La [Release Candidate PWA](../06-development-roadmap.md#f7--release-candidate-pwa) richiede autorizzazione separata. F7 non avviata.
