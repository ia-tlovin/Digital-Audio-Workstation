import { useState } from "react";
import "./Controls.css";
import { type CardModel } from "../Card/Card";
import { playCards, stopPlayback, pausePlayback, resetRecording } from "../../utils/sounds";
import type { TransportState } from "../TransportBar/TransportBar";

type ControlsProps = {
  totalLength: number;
  hasPlayableNonMuted: boolean;
  cards: CardModel[];
  onTransport?: (state: TransportState, sec?: number) => void;
};

function Controls({
  totalLength,
  hasPlayableNonMuted,
  cards,
  onTransport,
}: ControlsProps) {
  const [status, setStatus] = useState<"idle" | "playing" | "paused">("idle");

  const handlePlay = () => {
    const resume = status === "paused";
    setStatus("playing");
    const maxSec = cards.reduce(
      (m, c) =>
        c.muted || !c.recording?.length
          ? m
          : Math.max(
              m,
              Math.max(...c.recording.map((n) => n.startTime + n.duration)) / 1000,
            ),
      0,
    );
    onTransport?.("playing", maxSec);
    void playCards(cards, resume);
  };

  const handlePause = () => {
    setStatus("paused");
    pausePlayback();
    onTransport?.("paused");
  };

  const resetPlayback = () => {
    resetRecording();
    stopPlayback();
    setStatus("idle");
    onTransport?.("idle", 0);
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