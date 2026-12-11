import { useState } from 'react';
import { type CardModel, instrumentList } from '../Card/Card';
import './TrackRow.css';

type TrackRowProps = {
  card: CardModel;
  totalLength: number;
};

function TrackRow({ card, totalLength }: TrackRowProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  if (card.hidden) return null;

  const pic = instrumentList.find((item) => item.name === card.instrument)?.img ?? '';
  const width = totalLength > 0
    ? Math.min(100, Math.max(0, (card.recordedLength / totalLength) * 100))
    : 0;

  return (
    <div className="track-row">
      <img src={pic} alt={card.instrument} className="small-icon" />
      <span>{card.name}</span>

      <div className="bar-bg">
        <div className="bar-fill" style={{ width: `${width}%` }} />
      </div>

      <button
        type="button"
        className={isRecording ? 'recording' : ''}
        onClick={() => setIsRecording(!isRecording)}
      >
        {isRecording ? 'Stop' : 'Record'}
      </button>

      <button
        type="button"
        className={isPlaying ? 'playing' : ''}
        onClick={() => setIsPlaying(!isPlaying)}
      >
        {isPlaying ? 'Pause' : 'Play'}
      </button>

      <button
        type="button"
        onClick={() => {
          setIsRecording(false);
          setIsPlaying(false);
        }}
      >
        Reset
      </button>
    </div>
  );
}

export default TrackRow;