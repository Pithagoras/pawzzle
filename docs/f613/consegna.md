# F6.13 — Punteggio e moltiplicatore

Implementazione locale per review di Alberto e ChatGPT, da main a d3c17a9. La Collezione per puzzle completati resta nel commit precedente. Il lavoro locale sulla decodifica delle medaglie resta separato.

## Funzionamento

Il moltiplicatore parte da ×1. Una vittoria con due vite a ×3 assegna 6 punti e porta il tentativo successivo a ×4. A ×5 il bonus resta al massimo. Solo la sconfitta riporta il fattore a ×1. Il dominio calcola i punti della singola partita separatamente dal totale. Saldo ed esito condividono la scrittura protetta del profilo. Nessun recupero di punti storici, nuovo servizio o modifica alle regole dei puzzle.

Il moltiplicatore occupa lo spazio già riservato alle statistiche. La vittoria usa la fascia del risultato con un breve accento animato, senza nuovi suoni o modali. La Home mostra il totale accanto al numero di puzzle completati. La collocazione definitiva è rinviata a F6.14.

## Evidenze

- Controlli mirati con TypeScript, ESLint e Prettier superati. Build Vite ordinaria e regression completate.
- Vitest, 74 test superati in sette suite mirate. Verificate le 15 combinazioni, sei vittorie consecutive, replay, salvataggi, aiuto, Prova, sconfitta, riavvio e coesistenza con i premi.
- Playwright Chromium, 19 test mirati superati senza retry. Verificati 320×568, 390×844, 414×848, 414×896 e 430×932. Posizione e dimensioni della griglia invariate tra partita e vittoria. Provati movimento ridotto e microanimazioni disattivate.
- Col decimo puzzle il saldo è già registrato alla richiesta di recupero. Il test verifica anche Freeze, sfondo, medaglia e riapertura offline. La build ordinaria ha conservato i 51 completamenti di un profilo senza punteggio e ha accreditato solo la nuova vittoria procedurale.
- Le verifiche locali includono le modifiche preesistenti alle medaglie nel working tree. WebKit e iPhone fisico non verificati in questa fase. Nessuna Foundation completa, push o pubblicazione.

## Schermate

Fixture di collaudo Chromium a 390×844. I valori iniziali sono predisposti solo nel browser di prova.

[Home](home.png) · [Partita ×3](partita-x3.png) · [Vittoria con tre vite](vittoria-tre-vite.png) · [Vittoria con una vita](vittoria-una-vita.png) · [Incremento a ×4](incremento-x4.png) · [Massimo ×5](massimo.png) · [Sconfitta](sconfitta.png)

## Collaudo iPhone dopo l’autorizzazione

1. Controllare totale iniziale, leggibilità del fattore e superficie del tabellone.
2. Vincere con vite diverse e verificare il fattore applicato prima dell’aumento. Raggiungere ×5 e vincere ancora.
3. Provare Ricomincia, Home e riapertura offline. Perdere e verificare ×1 con saldo invariato.
4. Controllare una vittoria con aiuto e una in Prova, la sequenza dei premi e l’opzione Riduci movimento.
