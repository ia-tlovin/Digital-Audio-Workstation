import { useState } from 'react';
import './Sidebar.css';
import Card from '../Card/Card';
import AddCard from '../Card/AddCard';

function Sidebar() {
  const [cards, setCards] = useState<number[]>([1]);
//   const [count, setCount] = useState(2);

  function handleAdd() {
    if (cards.length >= 8) {
      return;
    }
    const nextId = cards.length > 0 ? Math.max(...cards) + 1 : 1;
    setCards([...cards, nextId]);
  }

  function handleDelete(idToRemove: number) {
    setCards(cards.filter((id) => id !== idToRemove));
  }

  return (
    <div className="sidebar">
      <h3>Tracks ({cards.length}/8)</h3>

      <AddCard onAddTrack={handleAdd} isFull={cards.length >= 8} />

      <div className="sidebar-list">
        {cards.map((id) => (
          <Card
            key={id}
            title={'Track ' + id}
            onDelete={() => handleDelete(id)}
          />
        ))}
      </div>
    </div>
  );
}

export default Sidebar;