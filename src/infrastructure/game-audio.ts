const assets = {
  insert: '01-croce-inserita.wav',
  remove: '02-croce-rimossa.wav',
  paw: '03-impronta-corretta.wav',
  error: '04-impronta-errata.wav',
  life: '05-vita-persa.wav',
  victory: '06-vittoria.wav',
  unlock: '07-sfondo-sbloccato.wav',
  opening: 'A-risveglio.wav',
} as const;

export type Sound = keyof typeof assets;

const priority: Record<Sound, number> = {
  insert: 0,
  remove: 0,
  paw: 1,
  error: 2,
  life: 2,
  victory: 3,
  unlock: 3,
  opening: -1,
};

const DRAG_INTERVAL_MS = 100;

export function createGameAudio() {
  let context: AudioContext | undefined;
  let gain: GainNode | undefined;
  let resuming = false;
  let unavailable = false;
  let lastDrag = -Infinity;
  let activePriority = -1;
  let openingUntil = -Infinity;
  const buffers = new Map<Sound, AudioBuffer>();
  const sources = new Set<AudioBufferSourceNode>();

  function prepare() {
    if (unavailable) return;
    if (!context) {
      try {
        context = new AudioContext();
        gain = context.createGain();
        gain.gain.value = 0.75;
        gain.connect(context.destination);
        context.onstatechange = () => {
          if (context?.state === 'running') playOpening();
          else stopSources();
        };
      } catch {
        unavailable = true;
        return;
      }
      const decoder = context;
      for (const [sound, file] of Object.entries(assets)) {
        void fetch(import.meta.env.BASE_URL + 'audio/' + file)
          .then((response) => {
            if (!response.ok) throw new Error('Effetto non disponibile');
            return response.arrayBuffer();
          })
          .then((bytes) => decoder.decodeAudioData(bytes))
          .then((buffer) => {
            buffers.set(sound as Sound, buffer);
            if (sound === 'opening') playOpening();
          })
          .catch(() => undefined);
      }
    }
    if (context.state !== 'running' && !resuming) {
      resuming = true;
      void context
        .resume()
        .then(playOpening)
        .catch(() => undefined)
        .finally(() => {
          resuming = false;
        });
    }
  }

  function stopSources() {
    for (const source of sources) {
      source.onended = null;
      source.stop();
      source.disconnect();
    }
    sources.clear();
  }

  function stop() {
    openingUntil = -Infinity;
    stopSources();
  }

  function schedule(buffer: AudioBuffer, when: number) {
    const source = context!.createBufferSource();
    source.buffer = buffer;
    source.connect(gain!);
    source.onended = () => {
      sources.delete(source);
      source.disconnect();
    };
    source.start(when);
    sources.add(source);
  }

  function playOpening() {
    const buffer = buffers.get('opening');
    if (performance.now() > openingUntil || !buffer || context?.state !== 'running') return;
    openingUntil = -Infinity;
    activePriority = priority.opening;
    schedule(buffer, context.currentTime);
  }

  function startLevel() {
    openingUntil = performance.now() + 350;
    prepare();
    playOpening();
  }

  function cancelOpening() {
    openingUntil = -Infinity;
    if (sources.size && activePriority === priority.opening) stop();
  }

  function play(sound: Sound, drag?: boolean) {
    cancelOpening();
    if (drag !== undefined) {
      const now = performance.now();
      if (drag && now - lastDrag < DRAG_INTERVAL_MS) return;
      lastDrag = now;
    }
    if (context?.state !== 'running') {
      prepare();
      return;
    }
    const buffer = buffers.get(sound);
    if (!buffer) return;
    if (sources.size && activePriority > priority[sound]) return;
    stop();
    activePriority = priority[sound];
    schedule(buffer, context.currentTime);
  }

  // A short D-major bell motif with a soft second harmonic.
  function fanfare() {
    if (context?.state !== 'running' || document.hidden || !context.createBuffer) return;
    stop();
    activePriority = priority.victory;
    const rate = context.sampleRate;
    const buffer = context.createBuffer(1, rate, rate);
    const samples = buffer.getChannelData(0);
    [587.33, 739.99, 880, 1174.66].forEach((frequency, index) => {
      const offset = Math.round(rate * [0, 0.115, 0.23, 0.42][index]);
      for (let i = offset; i < samples.length; i++) {
        const t = (i - offset) / rate;
        const phase = 2 * Math.PI * frequency * t;
        samples[i] +=
          0.18 *
          Math.min(1, t * 160) *
          Math.exp(-10 * t) *
          (Math.sin(phase) + 0.22 * Math.sin(2 * phase));
      }
    });
    schedule(buffer, context.currentTime);
  }
  // Three rising, softly struck glass notes. Use the same gain and lifecycle as game sounds.
  function chime(index: number) {
    if (context?.state !== 'running' || document.hidden || !context.createBuffer) return;
    const rate = context.sampleRate;
    const buffer = context.createBuffer(1, Math.round(0.34 * rate), rate);
    const data = buffer.getChannelData(0);
    const frequency = [659.25, 830.61, 987.77][index];
    for (let i = 0; i < data.length; i++) {
      const t = i / rate;
      const phase = 2 * Math.PI * frequency * t;
      data[i] =
        0.21 *
        Math.min(1, t * 280) *
        Math.exp(-14 * t) *
        (Math.sin(phase) + 0.25 * Math.sin(phase * 2.01) + 0.08 * Math.sin(phase * 3.98));
    }
    schedule(buffer, context.currentTime);
  }
  return { chime, fanfare, prepare, play, startLevel, cancelOpening, stop };
}
