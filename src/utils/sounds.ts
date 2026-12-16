import * as Tone from "tone";
import { type Instrument } from "../Components/Card/Card";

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

const synth = new Tone.PolySynth(Tone.Synth).toDestination();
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

  const pitch = formatPitch(note, accidental, currentOctave);
  await unlockAudio();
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

  const pitch = formatPitch(press.note, press.accidental, press.octave);
  await unlockAudio();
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

export function startRecording(instrument: Instrument, octave: number){
  isRecordingActive = true;
  recordingStartTime = performance.now();
  activePressed.clear();
  recordedNotes.length = 0;
  activeLiveSynth.dispose();
  activeLiveSynth = createInstrumentSynth(instrument);
  resetAccidentalKeys();
  currentOctave = octave;
}

export function stopRecording(): RecordedNote[]{
  isRecordingActive = false;
  activeLiveSynth.releaseAll();
  activePressed.clear();
  return [...recordedNotes];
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

let activePlaybackSynth: ReturnType<typeof createInstrumentSynth> | null = null;
let playbackToken = 0;

export function stopPlayback() {
  playbackToken += 1;

  while (playbackTimers.length > 0) {
    const id = playbackTimers.pop();
    if (id !== undefined) {
      window.clearTimeout(id);
    }
  }

  if (activePlaybackSynth) {
    activePlaybackSynth.releaseAll();
    activePlaybackSynth.dispose();
    activePlaybackSynth = null;
  }
}

export async function playRecording(
  notes: RecordedNote[],
  octave: number,
  instrument: Instrument
) {
  stopPlayback();
  const token = playbackToken;

  await unlockAudio();
  if (token !== playbackToken) {
    return;
  }

  const synth = createInstrumentSynth(instrument);
  activePlaybackSynth = synth;

  [...notes].forEach((item) => {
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
      }, Math.max(0, item.duration));

      playbackTimers.push(releaseTimer);
    }, Math.max(0, item.startTime));

    playbackTimers.push(startTimer);
  });
}
