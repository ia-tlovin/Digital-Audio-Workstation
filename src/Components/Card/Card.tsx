import './Card.css';
import guitarImg from '../../assets/guitar.png';
import drumImg from '../../assets/drum.jpg';
import pianoImg from '../../assets/piano.jpg';
import bassImg from '../../assets/bass.png';
import type { RecordedNote } from '../../utils/sounds';

export type Instrument = 'Guitar' | 'Drums' | 'Piano' | 'Bass';

export type CardModel = {
  id: number;
  name: string;
  instrument: Instrument;
  hidden: boolean;
  muted: boolean;
  recordedLength: number;
  octave: number;
  recording: RecordedNote[];
};

type CardProps = {
  cardModel: CardModel;
  setCardModel: (updatedModel: CardModel) => void;
  onDelete: () => void;
};

export const instrumentList: { name: Instrument; img: string }[] = [
  { name: 'Guitar', img: guitarImg },
  { name: 'Drums', img: drumImg },
  { name: 'Piano', img: pianoImg },
  { name: 'Bass', img: bassImg },
];

function Card(props: CardProps) {
  const model = props.cardModel;
  const pic = instrumentList.find((item) => item.name === model.instrument)?.img ?? guitarImg;

  return (
    <div className={model.hidden ? 'card card-hidden' : 'card'}>
      <div className="card-row">
        <img src={pic} alt={model.instrument} className="card-img" />
        <input
          type="text"
          value={model.name}
          onChange={(e) => props.setCardModel({ ...model, name: e.target.value })}
        />
        <button type="button" onClick={props.onDelete}>X</button>
      </div>

      <div className="card-row">
        <select
          value={model.instrument}
          onChange={(e) => props.setCardModel({ ...model, instrument: e.target.value as Instrument })}
        >
          {instrumentList.map((item) => (
            <option key={item.name} value={item.name}>{item.name}</option>
          ))}
        </select>

        <button type="button" onClick={() => props.setCardModel({ ...model, hidden: !model.hidden })}>
          {model.hidden ? 'Show' : 'Hide'}
        </button>

        <button
          type="button"
          className={model.muted ? 'muted' : ''}
          onClick={() => props.setCardModel({ ...model, muted: !model.muted })}
        >
          {model.muted ? 'Unmute' : 'Mute'}
        </button>
      </div>
    </div>
  );
}

export default Card;