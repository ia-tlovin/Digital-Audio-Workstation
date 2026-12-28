import { useEffect, useRef, useState } from 'react';
import AddCard from '../Card/AddCard';
import TransportBar, { type TransportState } from '../TransportBar/TransportBar';
import './Header.css';
import { startMetronome, stopMetronome } from '../../utils/sounds';

type HeaderProps = {
  cardsCount: number;
  projectName: string;
  setProjectName: (name: string) => void;
  maxLength: number;
  setMaxLength: (len: number) => void;
  onAddTrack: () => void;
  transportState?: TransportState;
  playbackDurationSec?: number;
};

function Header({
  cardsCount,
  projectName,
  setProjectName,
  maxLength,
  setMaxLength,
  onAddTrack,
  transportState = 'idle',
  playbackDurationSec = 0,
}: HeaderProps) {
  const [bpm, setBpm] = useState(120);
  const [isMetronomeOn, setIsMetronomeOn] = useState(false);
  const rulerRef = useRef<HTMLDivElement | null>(null);

  const title = projectName.trim() || 'Project 1';

  const ticks: number[] = [];
  for (let i = 0; i <= maxLength; i += 5) {
    ticks.push(i);
  }

  useEffect(() => {
    const updateRuler = () => {
      const ruler = rulerRef.current;
      const area = ruler?.closest('.tracks-area') as HTMLElement | null;
      const bar = area?.querySelector(
        '.track-row > div, .track-row [class*="bar"]',
      ) as HTMLElement | null;
      if (!ruler || !area || !bar) return;

      const areaRect = area.getBoundingClientRect();
      const barRect = bar.getBoundingClientRect();
      ruler.style.setProperty('--ruler-left', `${barRect.left - areaRect.left}px`);
      ruler.style.setProperty('--ruler-width', `${barRect.width}px`);
    };

    updateRuler();
    window.addEventListener('resize', updateRuler);
    return () => window.removeEventListener('resize', updateRuler);
  }, [cardsCount, maxLength]);

  useEffect(() => {
    return () => stopMetronome();
  }, []);

  function handleToggleMetronome() {
    if (isMetronomeOn) {
      stopMetronome();
      setIsMetronomeOn(false);
    } else {
      setIsMetronomeOn(true);
      void startMetronome(bpm);
    }
  }

  function handleBpmChange(rawValue: string) {
    const num = Number(rawValue);
    const clamped = Math.max(0, Math.min(240, Number.isNaN(num) ? 0 : num));
    setBpm(clamped);

    if (isMetronomeOn) {
      if (clamped > 0) {
        void startMetronome(clamped);
      } else {
        stopMetronome();
        setIsMetronomeOn(false);
      }
    }
  }

  return (
    <div className="header-root">
      <div className="header-controls">
        <span className="header-add-btn">
          <AddCard onAddTrack={onAddTrack} isFull={cardsCount >= 8} />
        </span>
        <h3>{title} ({cardsCount}/8)</h3>
        <label>Project Name: </label>
        <input
          type="text"
          value={projectName}
          placeholder="Project 1"
          onChange={(e) => setProjectName(e.target.value)}
        />
        <label>Recording Length: </label>
        <input
          type="number"
          min={0}
          value={maxLength}
          onChange={(e) => setMaxLength(Math.max(0, Number(e.target.value) || 0))}
        />
        <label className="header-metronome">Metronome Speed: </label>
        <input
          type="number"
          min={0}
          max={240}
          value={bpm}
          onChange={(e) => handleBpmChange(e.target.value)}
        />
        <button type="button" onClick={handleToggleMetronome}>
          {isMetronomeOn ? 'Stop Metronome' : 'Metronome'}
        </button>
      </div>

      <div className="header-ruler" ref={rulerRef} style={{ position: 'relative' }}>
        {ticks.map((t) => (
          <span key={t}>{t}s</span>
        ))}
        <TransportBar
          state={transportState}
          totalLength={maxLength}
          durationSec={playbackDurationSec}
        />
      </div>
    </div>
  );
}

export default Header;