import './AddCard.css';

type AddCardProps = {
  onAddTrack: () => void;
  isFull: boolean;
};

function AddCard({ onAddTrack, isFull }: AddCardProps) {
  return (
    <button type="button" className="add-btn" onClick={onAddTrack} disabled={isFull}>
      {isFull ? 'Max 8' : '+ Add'}
    </button>
  );
}

export default AddCard;