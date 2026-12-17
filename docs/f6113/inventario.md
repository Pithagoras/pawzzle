# F6.11.3 · Inventario degli sfondi

Il manifesto v2 comprende due scene WebP a 941×1672 e due miniature a 300×533. Le copie di archivio in docs/f61 e le miniature non costituiscono nuove illustrazioni. Nessuna duplicazione di asset e nessuna immagine provvisoria.

| Titolo | Id | Famiglia | Scena in byte | Miniatura in byte | Disponibilità |
| --- | --- | --- | ---: | ---: | --- |
| Il rifugio | il-rifugio | Cozy | 611980 | 60676 | Gratuito e iniziale |
| Orizzonte orbitale | orizzonte-orbitale | Sci-fi | 468788 | 46966 | Serie di 7 giorni o diritto già maturato |

File sotto public/art/backgrounds, nella sottocartella dell’id, con nomi scene.webp e thumb.webp. Il manifesto public/backgrounds-manifest.json definisce gli asset e la selezione iniziale. La configurazione streakMilestones in src/domain/streak.ts definisce l’ordine dei traguardi e il campo facoltativo backgroundId.

| Serie | Associazione |
| ---: | --- |
| 3 | Da associare |
| 7 | orizzonte-orbitale, proposta per review artistica |
| 30 | Da associare |
| 45 | Da associare |
| 60 | Da associare |
| 90 | Da associare |
| 120 | Da associare |
| 180 | Da associare |
| 270 | Da associare |
| 365 | Da associare |

Servono altre nove scene distinte con miniature. Il rifugio è escluso dai premi. Per ogni nuova opera approvata da Alberto e ChatGPT inserire l’asset locale e la miniatura, registrare un id univoco nel manifesto e assegnarlo alla relativa voce di streakMilestones. Per estendere oltre 365 aggiungere le soglie in ordine crescente solo dopo definizione. Nessuna periodicità implicita. La collezione conteggia esclusivamente le scene presenti.
