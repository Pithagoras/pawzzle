# Esito qualitativo F5.7d.1

L’export originale `pawzzle-collaudo-f57d.json` e la chiave hanno entrambi versione 1 e identificano il collaudo F5.7d.1. I dodici codici P01–P12 coincidono senza duplicati. L’export riporta esiti, tempi e valutazioni. La chiave associa ciascun codice alle dimensioni, al seed, alla strategia, alle classificazioni e ai metadati deduttivi e geometrici. [Chiave del collaudo](f57d-trial-key.json)

Tutti i dodici puzzle risultano completati con esito di vittoria, zero abbandoni e zero reset. Il tempo attivo totale è 19 min 34,704 s. I due errori risultano entrambi in P10. P03, P05, P08 e P10 hanno divertimento almeno 4/5. I quattro 6×6 hanno ricevuto difficoltà e divertimento 1/5, inclusi i puzzle HARD ed EXPERT.

| Codice | Lato | Seed | Strategia | Categoria v1 / v2 / canonica | Gruppo | T7 / serie avanzata | Difficoltà / ragionamento / soddisfazione / divertimento | Tempo attivo (ms) | Errori |
|---|---:|---:|---|---|---|---|---|---:|---:|
| P01 | 6 | 81800023 | repair | EASY / EASY / EASY | T2 | 0 / 0 | 1 / 1 / 1 / 1 | 32346 | 0 |
| P02 | 6 | 81800047 | less-compact | EXPERT / HARD / HARD | T6 | 0 / 4 | 1 / 2 / 1 / 1 | 40013 | 0 |
| P03 | 9 | 82100002 | repair | MASTER / MASTER / MASTER | T7 | 5 / 10 | 4 / 5 / 5 / 5 | 286807 | 0 |
| P04 | 7 | 81900000 | multi-front | NORMAL / NORMAL / NORMAL | T5 | 0 / 3 | 2 / 1 / 2 / 2 | 43202 | 0 |
| P05 | 9 | 82100015 | repair | HARD / HARD / HARD | T5 | 0 / 5 | 3 / 3 / 5 / 5 | 98796 | 0 |
| P06 | 6 | 81800001 | repair | NORMAL / NORMAL / NORMAL | T5 | 0 / 4 | 1 / 1 / 1 / 1 | 31236 | 0 |
| P07 | 8 | 82000003 | less-compact-multi-front | HARD / HARD / HARD | T6 | 0 / 9 | 2 / 2 / 3 / 3 | 95632 | 0 |
| P08 | 9 | 82100025 | less-compact-multi-front | HARD / HARD / HARD | T6 | 0 / 3 | 4 / 3 / 4 / 4 | 203484 | 0 |
| P09 | 8 | 82000018 | less-compact-multi-front | NORMAL / HARD / HARD | T5 | 0 / 5 | 2 / 2 / 3 / 2 | 67601 | 0 |
| P10 | 10 | 82200036 | repair | EXPERT / EXPERT / EXPERT | T7 | 1 / 13 | 3 / 4 / 4 / 4 | 169827 | 2 |
| P11 | 8 | 82000000 | less-compact-multi-front | NORMAL / NORMAL / NORMAL | T5 | 0 / 2 | 2 / 2 / 3 / 3 | 64828 | 0 |
| P12 | 6 | 81800000 | multi-front | HARD / EXPERT / EXPERT | T6 | 0 / 10 | 1 / 1 / 1 / 1 | 40932 | 0 |

Le fixture originali riproducibili sono nella pagina di collaudo e nel pool generato con `node scripts/benchmark-balance.js pool`. Il confronto suggerisce un contributo congiunto di lato, ritmo, deduzioni e geometria. P05 è relativamente compatto, P08 ha una concatenazione breve e tre dei quattro preferiti provengono da repair.

Il collaudo riguarda un singolo giocatore esperto, come indicato nel resoconto del collaudo. Il campo esperienza dell’export è «non indicata». Queste valutazioni sono qualitative e non dimostrano causalità, superiorità generale di v2 o validità statistica della classificazione. Il collaudo con principianti è previsto in F5.7e.
