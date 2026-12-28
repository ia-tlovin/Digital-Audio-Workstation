import { useState } from 'react';
import './App.css';
import TrackRow from './Components/TrackRow/TrackRow';
import Card, { type CardModel } from "./Components/Card/Card";
import Controls from './Components/Global Audio Controls/Controls';
import Header from './Components/Header/Header';
import { type TransportState } from "./Components/TransportBar/TransportBar";

export function makeCard(id: number, recordedLength = 0): CardModel {
  return {
    id,
    name: 'Track ' + id,
    instrument: 'Guitar',
    hidden: false,
    muted: false,
    recordedLength,
    octave: 4,
    recording: [],
  };
}

function App() {
  const [cards, setCards] = useState<CardModel[]>([makeCard(1, 0)]);
  const [projectName, setProjectName] = useState("");
  const [maxLength, setMaxLength] = useState(120);
  const [transport, setTransport] = useState<TransportState>("idle");
  const [durationSec, setDurationSec] = useState(0);

  function handleAddTrack() {
    if (cards.length >= 8) return;
    const nextId = cards.length > 0 ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
    setCards([...cards, makeCard(nextId)]);
  }

  function setCardModel(updated: CardModel) {
    setCards(cards.map((c) => (c.id === updated.id ? updated : c)));
  }

  const hasPlayableNonMuted = cards.some(
    (c) => !c.muted && (c.recording?.length ?? 0) > 0,
  );

  const onTransport = (state: TransportState, sec = 0) => {
    setTransport(state);
    setDurationSec(sec);
  };

  return (
    <div className="app">
      <div className="tracks-area">
        <Header
          cardsCount={cards.length}
          projectName={projectName}
          setProjectName={setProjectName}
          maxLength={maxLength}
          setMaxLength={setMaxLength}
          onAddTrack={handleAddTrack}
          transportState={transport}
          playbackDurationSec={durationSec}
        />

        <div className="rows">
          {cards.map((card) => (
            <div key={card.id} className="pair-row">
              <Card
                cardModel={card}
                setCardModel={setCardModel}
                onDelete={() => setCards(cards.filter((c) => c.id !== card.id))}
              />
              <TrackRow card={card} totalLength={maxLength} setCardModel={setCardModel} onTransport={onTransport}/>
            </div>
          ))}
        </div>
      </div>
      <Controls
        totalLength={maxLength}
        hasPlayableNonMuted={hasPlayableNonMuted}
        cards={cards}
        onTransport={onTransport}
      />
    </div>
  );
}

export default App;