# F6.11.4 · Peso e aggiornamento

Confronto fra build di produzione ottenute con npm run build, Node 24.13.0 e dipendenze invariate. Baseline b4d0bf3 salvata prima di estrarre le immagini. Somma dei file di dist e dei corpi delle risposte lette con Cache Storage in Chromium, escluse intestazioni e strutture interne del browser.

| Misura | F6.11.3 | F6.11.4 | Delta |
|---|---:|---:|---:|
| File dist | 32 | 50 | +18 |
| Byte dist | 1.987.812 | 7.823.324 | +5.835.512 |
| Risposte in cache | 30 | 48 | +18 |
| Byte in cache | 1.969.557 | 7.803.287 | +5.833.730 |
| WebP del catalogo in cache | 4 | 22 | +18 |

Le nuove immagini pesano 5.825.312 byte. Il resto della crescita comprende manifesto e codice generato. [Dimensioni per scena](inventario.md).

## Tempi osservati

Server locale in memoria di tests/e2e/local-deployment.ts su loopback, Chromium headless, tre coppie di contesti nuovi. Durate in ms misurate da Node. La macchina eseguiva anche test, senza simulazione di una rete mobile.

| Percorso | 1 | 2 | 3 | Mediana |
|---|---:|---:|---:|---:|
| Prima apertura fino al controllo SW, baseline | 610 | 522 | 543 | 543 |
| Prima apertura fino al controllo SW, nuova | 924 | 760 | 834 | 834 |
| Ricerca aggiornamento fino a worker installato in attesa | 943 | 888 | 876 | 888 |
| Ricerca fino al caricamento dopo conferma automatizzata | 2069 | 2060 | 1984 | 2060 |

La mediana di prima installazione cresce di 291 ms in questo ambiente. Per ogni aggiornamento si riapre la baseline controllata, si cambia la build servita sulla stessa origine, si richiama registration.update(), si attende il worker in attesa e si preme Aggiorna Pawzzle. Dopo la navigazione risultano 48 risposte e 22 WebP. Riapertura offline riuscita. Una prova aggiuntiva con salvataggio ha mantenuto la X sulla prima cella, 17 aiuti, serie 2, record 365, un Freeze e Orizzonte orbitale in uso, integrando nove diritti.

**Caso limite da ricontrollare.** Forzando il cambio di versione nella pagina della primissima installazione senza prima riaprirla, due prove hanno superato il tempo di attesa della navigazione. Una terza ha mostrato il manifesto v3 e tutte le risposte aggiornate, con il pulsante ancora visibile nella vecchia pagina. La riapertura offline carica la nuova versione. Il codice di aggiornamento in esecuzione in quella pagina è quello della baseline. Nessuna modifica alle policy o al ciclo di aggiornamento in questa fase.
