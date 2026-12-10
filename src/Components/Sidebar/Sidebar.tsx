import { useState } from 'react';
import './Sidebar.css';
import Card, { type CardModel } from '../Card/Card';
import AddCard from '../Card/AddCard';

function Sidebar() {
  const [cards, setCards] = useState<CardModel[]>([
    { id: 1, name: 'Track 1', instrument: 'Guitar', hidden: false, muted: false },
  ]);

  function handleAdd() {
    if (cards.length >= 8) {
      return;
    }
    const nextId = cards.length > 0 ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
    const newCard: CardModel = {
      id: nextId,
      name: 'Track ' + nextId,
      instrument: 'Guitar',
      hidden: false,
      muted: false,
    };
    setCards([...cards, newCard]);
  }

  function handleDelete(idToRemove: number) {
    setCards(cards.filter((card) => card.id !== idToRemove));
  }

  function handleUpdateCard(updatedCard: CardModel) {
    setCards(
      cards.map((card) => (card.id === updatedCard.id ? updatedCard : card))
    );
  }

  return (
    <div className="sidebar">
      <h3>Tracks ({cards.length}/8)</h3>

      <AddCard onAddTrack={handleAdd} isFull={cards.length >= 8} />

      <div className="sidebar-list">
        {cards.map((card) => (
          <Card
            key={card.id}
            cardModel={card}
            setCardModel={handleUpdateCard}
            onDelete={() => handleDelete(card.id)}
          />
        ))}
      </div>
    </div>
  );
}

export default Sidebar;