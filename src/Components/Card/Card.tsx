import { useState } from 'react';
import './Card.css';
import guitarImg from '../../assets/guitar.png';
import drumImg from '../../assets/drum.jpg';
import pianoImg from '../../assets/piano.jpg';
import bassImg from '../../assets/bass.png';

type CardProps = {
  title: string;
  onDelete: () => void;
};

function Card(props: CardProps) {
  const [name, setName] = useState(props.title);
  const [instrument, setInstrument] = useState('Guitar');
  const [hidden, setHidden] = useState(false);
  const [muted, setMuted] = useState(false);

  let pic = guitarImg;

  if (instrument === 'Drums') {
    pic = drumImg;
  }
  if (instrument === 'Piano') {
    pic = pianoImg;
  }
  if (instrument === 'Bass') {
    pic = bassImg;
  }

  let cardClass = 'card';
  if (hidden) {
    console.log("hidden");
    cardClass = 'card card-hidden';
  }

  let muteClass = '';
  if(muted){
    console.log("muted");
    muteClass = 'muted';
  }

  return (
    <div className={cardClass}>
      <div className="card-row">
        <img src={pic} alt={instrument} className="card-img" />
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button onClick={props.onDelete}>X</button>
      </div>

      <div className="card-row">
        <select
          value={instrument}
          onChange={(e) => setInstrument(e.target.value)}
        >
          <option value="Guitar">Guitar</option>
          <option value="Drums">Drums</option>
          <option value="Piano">Piano</option>
          <option value="Bass">Bass</option>
        </select>

        <button onClick={() => setHidden(!hidden)}>
          {hidden ? 'Show' : 'Hide'}
        </button>

        <button className = {muteClass} onClick={() => setMuted(!muted)}>
          {muted ? 'Unmute' : 'Mute'}
        </button>
      </div>
    </div>
  );
}

export default Card;