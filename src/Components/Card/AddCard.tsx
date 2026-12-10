import "./AddCard.css";

type AddCardProps = {
  onAddTrack: () => void;
  isFull: boolean;
};

function AddCard(props: AddCardProps) {

  const buttonText = props.isFull ? "Max 8" : "+ Add";

  function handleClick() {
    props.onAddTrack();
  }

  const buttonClassName = "add-btn clicked";

  return (
    <button
      className={buttonClassName}
      onClick={handleClick}
      disabled={props.isFull}
    >
      {buttonText}
    </button>
  );
}

export default AddCard;