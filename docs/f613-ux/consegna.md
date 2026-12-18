# F6.13 · Revisione grafica del punteggio

Baseline locale `308fc22`. Le modifiche riguardano presentazione, audio e test. Restano invariati scoreResult, accredito, modello del profilo, salvataggi e regole di gioco. F6.12d presente durante le prove resta fuori dal commit.

## Materiali di review

[Registrazione Chromium con audio WebM](celebrazione.webm) · [Home](home.png) · [Profilo](profilo.png) · [Partita](partita-x3.png) · [Vittoria](vittoria.png) · [Una vita con movimento ridotto](vittoria-una-vita.png) · [Partita successiva](incremento-x4.png) · [Massimo](massimo.png) · [Sconfitta](sconfitta.png)

Le immagini provengono da profili di prova distinti. La Home mostra gli strumenti di collaudo abilitati nella build locale. Nel filmato si vedono tre cuori a ×3. I rintocchi partono a 580, 860 e 1140 ms. Il moltiplicatore cambia a 1360 ms e la modale si chiude a 1900 ms. Con movimento ridotto il risultato resta statico per 1400 ms.

## Verifiche locali

- TypeScript, ESLint e Prettier sui file interessati, build Vite ordinaria e regression completati.
- `npx vitest run tests/unit/score.test.ts` superato con 19 casi.
- Playwright Chromium con selezione mirata e zero retry, 33 casi superati più 5 su aiuti e progressione. Inclusi 320×568, 375×667, 390×844, 414×848, 414×896 e 430×932, geometria, 1–3 vite, ×5, sconfitta, audio, movimento ridotto, salto, riapertura offline, recupero, premi e medaglie.
- Le prime prove touch hanno evidenziato che il clic sintetico dell’ultimo tap poteva saltare subito la celebrazione. La modale richiede ora un gesto iniziato sulla modale stessa. Le prove con tap sono passate dopo la correzione.
- Registrazione locale con audio Web Audio e riproduzione di controllo in Chromium. Nessuna registrazione nell’app distribuita.

## Review fisica ancora da svolgere

Su iPhone verificare il ritmo dei rintocchi, la leggibilità delle impronte, il salto con un nuovo tap e il comportamento con Riduci movimento. Chiudere durante il conteggio e riaprire offline per controllare totale e moltiplicatore nel profilo. Nessuna prova WebKit o su dispositivo fisico in questa revisione. Nessuna Foundation completa o pubblicazione.
