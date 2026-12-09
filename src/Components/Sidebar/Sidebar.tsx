import './Sidebar.css';
import { type CardModel } from '../Card/Card';
import AddCard from '../Card/AddCard';

export function makeCard(id: number, recordedLength = 0): CardModel {
  return {
    id,
    name: 'Track ' + id,
    instrument: 'Guitar',
    hidden: false,
    muted: false,
    recordedLength,
  };
}

type SidebarProps = {
  cards: CardModel[];
  setCards: (cards: CardModel[]) => void;
};

function Sidebar({ cards, setCards }: SidebarProps) {
  function handleAdd() {
    if (cards.length >= 8) return;
    const nextId = cards.length > 0 ? Math.max(...cards.map((c) => c.id)) + 1 : 1;
    setCards([...cards, makeCard(nextId)]);
  }

  return (
    <div className="sidebar">
      <h3 className="heading">Tracks ({cards.length}/8)</h3>
      <AddCard onAddTrack={handleAdd} isFull={cards.length >= 8} />
    </div>
  );
}

export default Sidebar;