import { useState } from "react";
import "./Controls.css";
import { type CardModel } from "../Card/Card";
import { playCards, stopPlayback } from "../../utils/sounds";

type ControlsProps = {
  totalLength: number;
  hasPlayableNonMuted: boolean;
  cards: CardModel[];
};

function Controls({
  totalLength,
  hasPlayableNonMuted,
  cards,
}: ControlsProps) {
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");

  const handlePlay = () => {
    setStatus("playing");
    void playCards(cards);
  };

  const handlePause = () => {
    setStatus("paused");
    stopPlayback();
  };

  const resetPlayback = () => {
    stopPlayback();
    setStatus("idle");
  };

  return (
    <div>
      <footer>
        <button
          type="button"
          disabled={
            totalLength <= 0 || !hasPlayableNonMuted || status === "playing"
          }
          onClick={handlePlay}
        >
          Play
        </button>
        <button
          type="button"
          disabled={status !== "playing"}
          onClick={handlePause}
        >
          Pause
        </button>
        <button
          type="button"
          onClick={resetPlayback}
          disabled={status === "idle"}
        >
          Reset
        </button>
      </footer>
    </div>
  );
}

export default Controls;