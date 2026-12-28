import { useState } from 'react';
import { type CardModel, instrumentList } from '../Card/Card';
import './TrackRow.css';
import {
  playRecording,
  pausePlayback,
  stopPlayback,
  resetRecording,
  unlockAudio,
  startRecording,
  stopRecording,
  setRecordingOctave,
} from '../../utils/sounds';
import type { TransportState } from '../TransportBar/TransportBar';

type TrackRowProps = {
  card: CardModel;
  totalLength: number;
  setCardModel: (updatedModel: CardModel) => void;
  onTransport?: (state: TransportState, sec?: number) => void;
};

function TrackRow({ card, totalLength, setCardModel, onTransport }: TrackRowProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  if (card.hidden) return null;

  const octave = card.octave ?? 4;
  const hasRecording = (card.recording?.length ?? 0) > 0;
  const pic = instrumentList.find((item) => item.name === card.instrument)?.img ?? '';
  const width = totalLength > 0
      ? Math.min(100, Math.max(0, (card.recordedLength / totalLength) * 100))
      : 0;

  return (
    <div className="track-row">
      <select
        value={octave}
        onChange={(e) => {
          const setNextOctave = Number(e.target.value);
          setRecordingOctave(setNextOctave);
          setCardModel({ ...card, octave: Number(e.target.value) })}}
      >
        <option value="1">-- I --</option>
        <option value="2">-- II --</option>
        <option value="3">-- III --</option>
        <option value="4">-- IV --</option>
      </select>

      <img src={pic} alt={card.instrument} className="small-icon" />
      <span>{card.name}</span>

      <div className="bar-bg">
        <div className="bar-fill" style={{ width: `${width}%` }} />
      </div>

      <button
        type="button"
        className={isRecording ? 'recording' : ''}
        onClick={async () => {
          if (!isRecording) {
            stopPlayback();
            setIsPlaying(false);
            setIsPaused(false);
            await unlockAudio();
            setIsRecording(true);
            onTransport?.('counting');
            await startRecording(card.instrument, octave);
            onTransport?.('recording');
          } else {
            setIsRecording(false);
            onTransport?.('idle', 0);
            const notes = stopRecording();
            const recordedLength =
              notes.length === 0
                ? 0
                : Math.max(...notes.map((n) => n.startTime + n.duration)) / 1000;
            setCardModel({ ...card, recording: notes, recordedLength });
          }
        }}
      >
        {isRecording ? 'Stop' : 'Record'}
      </button>

      <button
        type="button"
        className={isPlaying ? 'playing' : ''}
        onClick={async () => {
          const dur = card.recording?.length
            ? Math.max(...card.recording.map((n) => n.startTime + n.duration)) / 1000
            : card.recordedLength;
          if (isPlaying) {
            pausePlayback();
            setIsPlaying(false);
            setIsPaused(true);
            onTransport?.('paused', dur);
          } else if (!card.muted && hasRecording) {
            const resume = isPaused;
            setIsPlaying(true);
            setIsPaused(false);
            onTransport?.('playing', dur);
            await playRecording(card.recording ?? [], octave, card.instrument, resume);
          }
        }}
      >
        {isPlaying ? 'Pause' : isPaused ? 'Resume' : 'Play'}
      </button>

      <button
        type="button"
        onClick={() => {
          resetRecording();
          setIsRecording(false);
          setIsPlaying(false);
          setIsPaused(false);
          onTransport?.('idle', 0);
          setCardModel({ ...card, recording: [], recordedLength: 0 });
        }}
      >
        Reset
      </button>
    </div>
  );
}

export default TrackRow;