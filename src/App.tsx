import { useState } from 'react';
import './App.css';
import Sidebar, { makeCard } from './Components/Sidebar/Sidebar';
import TrackRow from './Components/TrackRow/TrackRow';
import Card, { type CardModel } from './Components/Card/Card';

function App() {
  const [cards, setCards] = useState<CardModel[]>([makeCard(1, 60)]);

  return (
    <div className="app">
      <div className="tracks-area">
        <Sidebar cards={cards} setCards={setCards} />

        <div className="rows">
          {cards.map((card) => (
            <div key={card.id} className="pair-row">
              <Card
                cardModel={card}
                setCardModel={(updated) =>
                  setCards(cards.map((c) => (c.id === updated.id ? updated : c)))
                }
                onDelete={() => setCards(cards.filter((c) => c.id !== card.id))}
              />
              <TrackRow card={card} totalLength={120} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;