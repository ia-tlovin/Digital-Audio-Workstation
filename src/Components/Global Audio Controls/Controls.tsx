import { useState } from "react";
import "./Controls.css";
import { type CardModel } from "../Card/Card";
import { playCards, stopPlayback, pausePlayback, resetRecording } from "../../utils/sounds";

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
    const resume = status === "paused";
    setStatus("playing");
    void playCards(cards, resume);
  };

  const handlePause = () => {
    setStatus("paused");
    pausePlayback();
  };

  const resetPlayback = () => {
    resetRecording();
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
          {status === "paused" ? "Resume" : "Play"}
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