import "./AddCard.css";
import { useState } from "react";

type AddCardProps = {
  onAddTrack: () => void;
  isFull: boolean;
};

function AddCard(props: AddCardProps) {
  const [isClicked, setIsClicked] = useState(false);

  const buttonText = props.isFull ? "Max 8" : "+ Add";

  function toggleClicked() {
    if (!props.isFull) {
      setIsClicked((prev) => !prev);
    }
  }

  function handleClick() {
    props.onAddTrack();
  }

  const buttonClassName = isClicked ? "add-btn clicked" : "add-btn";

  return (
    <button
      className={buttonClassName}
      onMouseDown={toggleClicked}
      onMouseUp={toggleClicked}
      onClick={handleClick}
      disabled={props.isFull}
    >
      {buttonText}
      
    </button>
  );
}

export default AddCard;
