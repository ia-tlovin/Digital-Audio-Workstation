import * as Tone from "tone";
import { type Instrument, type CardModel } from "../Components/Card/Card";

export type NoteLetter = "A" | "B" | "C" | "D" | "E" | "F" | "G";
export type Accidental = "natural" | "sharp" | "flat";

export type ActivePress = {
  note: NoteLetter;
  accidental: Accidental;
  pressedAt: number;
  octave: number;
};

export type RecordedNote = {
  note: NoteLetter;
  accidental: Accidental;
  startTime: number;
  duration: number;
  octave: number;
};

export const KEY_TO_NOTE: Record<string, NoteLetter> = {
  KeyA: "A",
  KeyB: "B",
  KeyC: "C",
  KeyD: "D",
  KeyE: "E",
  KeyF: "F",
  KeyG: "G",
};

const activePressed = new Map<string, ActivePress>();
const recordedNotes: RecordedNote[] = [];
let isRecordingActive: boolean = false;
let recordingStartTime: number = 0;
let recordingSessionId: number = 0;

let upKeyHeld: boolean = false;
let downKeyHeld: boolean = false;

let currentOctave: number = 4;

function getAccidental(upKey: boolean, downKey: boolean): Accidental {
  if (upKey) {
    return "sharp";
  } else if (downKey) {
    return "flat";
  } else {
    return "natural";
  }
}

export async function unlockAudio() {
  await Tone.start();
}

const activePlaybackSynths: Array<ReturnType<typeof createInstrumentSynth>> = [];
let activeLiveSynth = createInstrumentSynth("Guitar");

async function handleKeyDown(e: KeyboardEvent) {
  if (e.code === "ArrowUp") {
    upKeyHeld = true;
    return;
  } else if (e.code === "ArrowDown") {
    downKeyHeld = true;
    return;
  }

  if (e.repeat || !isRecordingActive) {
    return;
  }

  if (!KEY_TO_NOTE[e.code] || activePressed.has(e.code)) {
    return;
  }

  const note = KEY_TO_NOTE[e.code];
  const now = performance.now();
  const accidental = getAccidental(upKeyHeld, downKeyHeld);

  activePressed.set(e.code, {
    note,
    accidental,
    pressedAt: now,
    octave: currentOctave,
  });

  const sessionId = recordingSessionId;
  const pitch = formatPitch(note, accidental, currentOctave);
  await unlockAudio();
  if (sessionId !== recordingSessionId || !isRecordingActive) {
    return;
  }
  activeLiveSynth.triggerAttack(pitch);
}

async function handleKeyUp(e: KeyboardEvent) {
  if (e.code === "ArrowUp") {
    upKeyHeld = false;
    return;
  } else if (e.code === "ArrowDown") {
    downKeyHeld = false;
    return;
  }

  if (!isRecordingActive) {
    return;
  }

  const press = activePressed.get(e.code);
  if (!press) {
    return;
  }

  activePressed.delete(e.code);

  const sessionId = recordingSessionId;
  const pitch = formatPitch(press.note, press.accidental, press.octave);
  await unlockAudio();
  if (sessionId !== recordingSessionId) {
    return;
  }
  activeLiveSynth.triggerRelease(pitch);

  const now = performance.now();
  const startTime = press.pressedAt - recordingStartTime;
  const duration = now - press.pressedAt;

  recordedNotes.push({
    note: press.note,
    accidental: press.accidental,
    startTime,
    duration,
    octave: press.octave,
  });
}

function handleBlur() {
  upKeyHeld = false;
  downKeyHeld = false;
  activePressed.clear();
  activeLiveSynth.releaseAll();
}

export async function startRecording(instrument: Instrument, octave: number) {
  resetRecording();
  const sessionId = recordingSessionId;
  currentOctave = octave;

  activeLiveSynth.dispose();
  activeLiveSynth = createInstrumentSynth(instrument);

  const beatMs = (60 / metronomeBpm) * 1000;
  await runMetronomeBeats(beatMs, 8, () => sessionId === recordingSessionId);
  if (sessionId !== recordingSessionId) {
    return;
  }

  isRecordingActive = true;
  recordingStartTime = performance.now();

  if (metronomeEnabled) {
    void runMetronomeBeats(
      beatMs,
      Infinity,
      () => isRecordingActive && sessionId === recordingSessionId,
    );
  }
}

export function stopRecording(): RecordedNote[] {
  recordingSessionId += 1;
  stopMetronome();
  isRecordingActive = false;
  activeLiveSynth.releaseAll();
  activePressed.clear();
  return [...recordedNotes];
}

export function resetRecording() {
  recordingSessionId += 1;
  stopMetronome();
  isRecordingActive = false;
  activePressed.clear();
  recordedNotes.length = 0;
  resetAccidentalKeys();
  activeLiveSynth.releaseAll();
  activeLiveSynth.dispose();
  activeLiveSynth = createInstrumentSynth("Guitar");
  stopPlayback();
}

function resetAccidentalKeys() {
  upKeyHeld = false;
  downKeyHeld = false;
}

export function setRecordingOctave(octave: number) {
  currentOctave = octave;
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", handleKeyUp);
window.addEventListener("blur", handleBlur);

export function formatPitch(
  note: NoteLetter,
  accidental: Accidental,
  octave: number,
): string {
  if (accidental === "sharp") {
    return `${note}#${octave}`;
  } else if (accidental === "flat") {
    return `${note}b${octave}`;
  } else {
    return `${note}${octave}`;
  }
}

export function createInstrumentSynth(instrument: Instrument) {
  switch (instrument) {
    case "Piano":
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "triangle" },
        envelope: { attack: 0.01, decay: 0.2, sustain: 0.4, release: 0.8 },
      }).toDestination();

    case "Guitar":
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "sawtooth" },
        envelope: { attack: 0.005, decay: 0.15, sustain: 0.3, release: 0.6 },
      }).toDestination();

    case "Bass":
      return new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "square" },
        envelope: { attack: 0.01, decay: 0.25, sustain: 0.5, release: 0.5 },
      }).toDestination();

    case "Drums":
      return new Tone.PolySynth(Tone.MembraneSynth).toDestination();
  }
}

const playbackTimers: number[] = [];
let playbackToken = 0;
let playbackElapsedMs = 0;
let playbackStartedAtMs: number | null = null;

function clearPlayback() {
  playbackToken += 1;

  while (playbackTimers.length > 0) {
    const id = playbackTimers.pop();
    if (id !== undefined) {
      window.clearTimeout(id);
    }
  }

  while (activePlaybackSynths.length > 0) {
    const synth = activePlaybackSynths.pop();
    if (synth) {
      synth.releaseAll();
      synth.dispose();
    }
  }
}

export function pausePlayback() {
  if (playbackStartedAtMs !== null) {
    playbackElapsedMs += performance.now() - playbackStartedAtMs;
    playbackStartedAtMs = null;
  }
  clearPlayback();
}

export function stopPlayback() {
  playbackElapsedMs = 0;
  playbackStartedAtMs = null;
  clearPlayback();
}

export async function playRecording(
  notes: RecordedNote[],
  octave: number,
  instrument: Instrument,
  resume = false,
) {
  const offsetMs = resume ? playbackElapsedMs : 0;
  if (!resume) {
    playbackElapsedMs = 0;
  }

  clearPlayback();
  const token = playbackToken;

  await unlockAudio();
  if (token !== playbackToken) {
    return;
  }

  playbackStartedAtMs = performance.now();
  scheduleNotes(notes, octave, instrument, token, offsetMs);
}

export async function playCards(cards: CardModel[], resume = false) {
  const offsetMs = resume ? playbackElapsedMs : 0;
  if (!resume) {
    playbackElapsedMs = 0;
  }

  clearPlayback();
  const playableCards = cards.filter(
    (card) => !card.muted && (card.recording?.length ?? 0) > 0,
  );
  if (playableCards.length === 0) return;

  const token = playbackToken;
  await unlockAudio();
  if (token !== playbackToken) {
    return;
  }

  playbackStartedAtMs = performance.now();

  playableCards.forEach((card) => {
    scheduleNotes(
      card.recording ?? [],
      card.octave ?? 4,
      card.instrument,
      token,
      offsetMs,
    );
  });
}

function scheduleNotes(
  notes: RecordedNote[],
  octave: number,
  instrument: Instrument,
  token: number,
  offsetMs = 0,
) {
  const synth = createInstrumentSynth(instrument);
  activePlaybackSynths.push(synth);

  [...notes].forEach((item) => {
    const endTime = item.startTime + item.duration;
    if (endTime <= offsetMs) {
      return;
    }

    const delayMs = Math.max(0, item.startTime - offsetMs);
    const durationMs =
      item.startTime < offsetMs ? endTime - offsetMs : item.duration;
    const pitch = formatPitch(item.note, item.accidental, octave);

    const startTimer = window.setTimeout(() => {
      if (token !== playbackToken) {
        return;
      }

      synth.triggerAttack(pitch);

      const releaseTimer = window.setTimeout(() => {
        if (token !== playbackToken) {
          return;
        }

        synth.triggerRelease(pitch);
      }, Math.max(0, durationMs));

      playbackTimers.push(releaseTimer);
    }, delayMs);

    playbackTimers.push(startTimer);
  });
}

let metronomeEnabled = false;
let metronomeBpm = 120;
let stopMetronomeFn: (() => void) | null = null;

export function stopMetronome() {
  if (stopMetronomeFn) {
    stopMetronomeFn();
    stopMetronomeFn = null;
  }
}

export function startMetronome(bpm: number) {
  metronomeBpm = Math.max(1, Math.min(240, bpm || 120));
  metronomeEnabled = true;
}

export function disableMetronome() {
  metronomeEnabled = false;
  stopMetronome();
}

async function runMetronomeBeats(
  beatMs: number,
  totalBeats: number,
  shouldContinue: () => boolean,
) {
  stopMetronome();
  await unlockAudio();

  const gain = new Tone.Gain(0.35).toDestination();
  const clickSynth = new Tone.Synth({
    oscillator: { type: "triangle" },
    envelope: {
      attack: 0.001,
      decay: 0.035,
      sustain: 0,
      release: 0.02,
    },
  }).connect(gain);

  let beatCount = 0;
  let timerId: number | null = null;
  let cancelled = false;

  stopMetronomeFn = () => {
    cancelled = true;
    if (timerId !== null) {
      window.clearTimeout(timerId);
    }
    clickSynth.dispose();
    gain.dispose();
  };

  await new Promise<void>((resolve) => {
    const tick = () => {
      if (cancelled || !shouldContinue() || beatCount >= totalBeats) {
        stopMetronome();
        resolve();
        return;
      }
      beatCount += 1;
      const isDownbeat = beatCount % 4 === 1;
      const note = isDownbeat ? "G5" : "C5";
      const velocity = isDownbeat ? 1 : 0.75;

      clickSynth.triggerAttackRelease(note, "32n", Tone.now(), velocity);
      timerId = window.setTimeout(tick, beatMs);
    };
    tick();
  });
}