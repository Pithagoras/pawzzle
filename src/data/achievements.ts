export interface AchievementDefinition {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly target?: number;
}

// Medal IDs are permanent and independent of display order and wording.
export const achievementFamilies: readonly {
  name: string;
  entries: readonly AchievementDefinition[];
}[] = [
  {
    name: 'Progressione',
    entries: [
      {
        id: 'first-puzzle',
        title: 'La prima impronta',
        description: 'Completa il tuo primo puzzle.',
      },
      {
        id: 'puzzles-10',
        title: 'Zampe in cammino',
        description: 'Completa 10 puzzle.',
        target: 10,
      },
      {
        id: 'puzzles-50',
        title: 'Un gatto curioso',
        description: 'Completa 50 puzzle.',
        target: 50,
      },
      {
        id: 'puzzles-100',
        title: 'Esploratore felino',
        description: 'Completa 100 puzzle.',
        target: 100,
      },
      {
        id: 'puzzles-500',
        title: 'Mille e una fusa',
        description: 'Completa 500 puzzle.',
        target: 500,
      },
      {
        id: 'puzzles-1000',
        title: 'La leggenda delle mille zampe',
        description: 'Completa 1.000 puzzle.',
        target: 1000,
      },
    ],
  },
  {
    name: 'Costanza',
    entries: [
      {
        id: 'streak-3',
        title: "Prende forma un'abitudine",
        description: 'Raggiungi uno streak di 3 giorni.',
        target: 3,
      },
      {
        id: 'streak-7',
        title: 'Sette vite',
        description: 'Raggiungi uno streak di 7 giorni.',
        target: 7,
      },
      {
        id: 'streak-14',
        title: 'Fusa quotidiane',
        description: 'Raggiungi uno streak di 14 giorni.',
        target: 14,
      },
      {
        id: 'streak-30',
        title: 'Un mese di fusa',
        description: 'Raggiungi uno streak di 30 giorni.',
        target: 30,
      },
      {
        id: 'streak-60',
        title: 'Il rituale del gatto',
        description: 'Raggiungi uno streak di 60 giorni.',
        target: 60,
      },
      {
        id: 'streak-100',
        title: 'Cento albe insieme',
        description: 'Raggiungi uno streak di 100 giorni.',
        target: 100,
      },
      {
        id: 'streak-180',
        title: 'Custode delle stagioni',
        description: 'Raggiungi uno streak di 180 giorni.',
        target: 180,
      },
      {
        id: 'streak-365',
        title: 'Un anno su quattro zampe',
        description: 'Raggiungi uno streak di 365 giorni.',
        target: 365,
      },
    ],
  },
  {
    name: 'Velocità',
    entries: [
      {
        id: 'speed-60',
        title: 'Zampa fulminea',
        description: 'Completa un puzzle in meno di 60 secondi.',
      },
      {
        id: 'speed-9x9-90',
        title: 'Riflessi felini',
        description: 'Completa un puzzle 9×9 in meno di 90 secondi.',
      },
      {
        id: 'speed-hard-plus-120',
        title: 'Veloce come un ghepardo',
        description: 'Completa un puzzle HARD o superiore in meno di 120 secondi.',
      },
    ],
  },
  {
    name: 'Precisione',
    entries: [
      {
        id: 'flawless',
        title: 'Impronte impeccabili',
        description: 'Completa un puzzle senza errori.',
      },
      {
        id: 'flawless-series-10',
        title: 'Passo felpato',
        description: 'Completa 10 puzzle consecutivi senza errori.',
        target: 10,
      },
      {
        id: 'flawless-11x11-unassisted',
        title: 'Precisione chirurgica',
        description: 'Completa un puzzle 11×11 senza errori e senza aiuti.',
      },
    ],
  },
  {
    name: 'Maestria',
    entries: [
      {
        id: 'unassisted-hard',
        title: 'Istinto felino',
        description: 'Completa un puzzle HARD senza aiuti.',
      },
      {
        id: 'unassisted-expert',
        title: "L'enigma della sfinge",
        description: 'Completa un puzzle EXPERT senza aiuti.',
      },
      {
        id: 'unassisted-master',
        title: 'La saggezza della sfinge',
        description: 'Completa un puzzle MASTER senza aiuti.',
      },
      {
        id: 'first-11x11',
        title: 'Il gigante dalle piccole zampe',
        description: 'Completa il tuo primo puzzle 11×11.',
      },
      {
        id: 'unassisted-hard-plus-100',
        title: 'Maestro di Pawzzle',
        description: 'Completa 100 puzzle HARD o superiori senza aiuti.',
        target: 100,
      },
    ],
  },
  {
    name: 'Perseveranza',
    entries: [
      {
        id: 'win-after-loss',
        title: 'Il gatto cade sempre in piedi',
        description: 'Vinci un puzzle dopo una sconfitta sullo stesso livello.',
      },
      {
        id: 'active-15-minutes',
        title: 'La pazienza del cacciatore',
        description: 'Completa un puzzle dopo almeno 15 minuti di gioco attivo.',
      },
      {
        id: 'win-after-three-losses',
        title: 'Nove vite',
        description: 'Completa un puzzle dopo almeno 3 tentativi falliti sullo stesso livello.',
      },
    ],
  },
];
