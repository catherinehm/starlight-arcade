import { useEffect, useRef } from "react";
import { icon, type IconName } from "../art/icons";
import { playSfx } from "../audio/audio";
import { Art } from "./Art";
import { ChunkyButton, UiIcon } from "./Buttons";
import { Confetti } from "./Sparkles";

/** Happy ending: stars, a cheer, then back to the landing page by itself. */
export function WinPanel({ stars, title = "Hooray!", friend = "unicorn", onDone, autoMs = 5000 }: { stars: number; title?: string; friend?: IconName; onDone: () => void; autoMs?: number }) {
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    playSfx("cheer");
    const id = setTimeout(() => done.current(), autoMs);
    return () => clearTimeout(id);
  }, [autoMs]);
  return (
    <div className="overlay">
      <Confetti />
      <div className="panel" role="dialog" aria-label={title}>
        <Art markup={icon(friend, { mood: "joy" })} viewBox="-3 -3 106 106" className="panel-friend" />
        <h2>{title}</h2>
        <div className="panel-row" aria-label={`${stars} stars`}>
          {[1, 2, 3].map((n) => (
            <UiIcon key={n} name={n <= stars ? "star" : "starEmpty"} className="big-star" />
          ))}
        </div>
        <ChunkyButton label="Done" icon="check" colour="var(--success)" className="panel-main" onClick={() => done.current()} />
      </div>
    </div>
  );
}

/** Gentle "try again": nothing is lost. */
export function TryAgainPanel({ onRetry, onExit }: { onRetry: () => void; onExit: () => void }) {
  return (
    <div className="overlay">
      <div className="panel" role="dialog" aria-label="Try again">
        <Art markup={icon("dumpling", { colour: "#F6B8CC", mood: "wink" })} viewBox="-3 -3 106 106" className="panel-friend" />
        <h2>Try again?</h2>
        <div className="panel-row">
          <ChunkyButton label="Back" icon="back" onClick={onExit} />
          <ChunkyButton label="Play again" icon="replay" colour="var(--star)" className="panel-main" onClick={onRetry} />
        </div>
      </div>
    </div>
  );
}
