import './Card.css';
import guitarImg from '../../assets/guitar.png';
import drumImg from '../../assets/drum.jpg';
import pianoImg from '../../assets/piano.jpg';
import bassImg from '../../assets/bass.png';

export type Instrument = 'Guitar' | 'Drums' | 'Piano' | 'Bass';

export type CardModel = {
  id: number;
  name: string;
  instrument: Instrument;
  hidden: boolean;
  muted: boolean;
};

type CardProps = {
  cardModel: CardModel;
  setCardModel: (updatedModel: CardModel) => void;
  onDelete: () => void;
};

const instrumentList: { name: Instrument; img: string }[] = [
  { name: 'Guitar', img: guitarImg },
  { name: 'Drums', img: drumImg },
  { name: 'Piano', img: pianoImg },
  { name: 'Bass', img: bassImg },
];

function Card(props: CardProps) {
  const model = props.cardModel;

  const matched = instrumentList.find((item) => item.name === model.instrument);
  const pic = matched ? matched.img : guitarImg;

  function setName(nextName: string) {
    props.setCardModel({ ...model, name: nextName });
  }

  function setInstrument(nextInstrument: Instrument) {
    props.setCardModel({ ...model, instrument: nextInstrument });
  }

  function toggleHidden() {
    props.setCardModel({ ...model, hidden: !model.hidden });
  }

  function toggleMuted() {
    props.setCardModel({ ...model, muted: !model.muted });
  }

  let cardClass = 'card';
  if (model.hidden) {
    cardClass = 'card card-hidden';
  }

  let muteClass = '';
  if (model.muted) {
    muteClass = 'muted';
  }

  return (
    <div className={cardClass}>
      <div className="card-row">
        <img src={pic} alt={model.instrument} className="card-img" />
        <input
          type="text"
          value={model.name}
          onChange={(e) => setName(e.target.value)}
        />
        <button onClick={props.onDelete}>X</button>
      </div>

      <div className="card-row">
        <select
          value={model.instrument}
          onChange={(e) => setInstrument(e.target.value as Instrument)}
        >
          {instrumentList.map((item) => (
            <option key={item.name} value={item.name}>
              {item.name}
            </option>
          ))}
        </select>

        <button onClick={toggleHidden}>
          {model.hidden ? 'Show' : 'Hide'}
        </button>

        <button className={muteClass} onClick={toggleMuted}>
          {model.muted ? 'Unmute' : 'Mute'}
        </button>
      </div>
    </div>
  );
}

export default Card;