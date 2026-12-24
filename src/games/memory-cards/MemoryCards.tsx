import { type CSSProperties, useEffect, useRef, useState } from "react";
import { twinklePath, heartPath } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import type { GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { ChunkyButton, HomeButton, UiIcon } from "../../shared/ui/Buttons";
import { TryAgainPanel, WinPanel } from "../../shared/ui/RoundEnd";
import { cardArt, MEMORY_LEVELS, starsFor } from "./levels";
import "./memory.css";
import { dealCards } from "./shuffle";

const BACK = `<path d="${heartPath(50, 50, 24)}" fill="#fff"/><path d="${twinklePath(18, 20, 12)}" fill="#fff" opacity=".8"/><path d="${twinklePath(82, 80, 12)}" fill="#fff" opacity=".8"/>`;
const HEART = `<path d="${heartPath(50, 50, 44)}" fill="currentColor" stroke="#3E4A6B" stroke-width="7"/>`;

export default function MemoryCards({ levelId, goHome, exit, complete }: GameProps) {
  const config = MEMORY_LEVELS.find((l) => String(l.level) === levelId) ?? MEMORY_LEVELS[0];
  const [cards, setCards] = useState(() => dealCards(config.cardSet));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<ReadonlySet<string>>(new Set());
  const [errors, setErrors] = useState(0);
  const [end, setEnd] = useState<"win" | "lose" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const restart = () => {
    clearTimeout(timer.current);
    setCards(dealCards(config.cardSet));
    setOpen([]);
    setMatched(new Set());
    setErrors(0);
    setEnd(null);
  };

  const flip = (key: number) => {
    if (end || open.length === 2 || open.includes(key) || matched.has(cards[key].artId)) return;
    playSfx("flip");
    if (open.length === 0) return setOpen([key]);
    setOpen([open[0], key]);
    if (cards[open[0]].artId === cards[key].artId) {
      const next = new Set(matched).add(cards[key].artId);
      // No pause after a match: quick players can carry on straight away.
      playSfx("match");
      setMatched(next);
      setOpen([]);
      if (next.size === config.cardSet.length) {
        complete(starsFor(errors, config.allowedErrors));
        timer.current = setTimeout(() => setEnd("win"), 900);
      }
    } else {
      const nextErrors = errors + 1;
      setErrors(nextErrors);
      timer.current = setTimeout(() => {
        playSfx("oops");
        setOpen([]);
        if (nextErrors >= config.allowedErrors) setEnd("lose");
      }, 950);
    }
  };

  const hearts = config.allowedErrors - errors;
  return (
    <main className="screen memory">
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <div className="level-badge" aria-label={`Level ${config.level} of 11`}>
          <UiIcon name="star" />
          <b>{config.level}</b>
          <span className="level-dots">
            {MEMORY_LEVELS.map((l) => (
              <i key={l.level} className={`${l.level <= config.level ? "on" : ""} ${l.isMega ? "mega" : ""}`}>{l.isMega ? "80" : ""}</i>
            ))}
          </span>
        </div>
        <span className="grow" />
        <div className="hearts" role="status" aria-label={`${hearts} hearts left`} style={{ "--n": Math.min(config.allowedErrors, 15) } as CSSProperties}>
          {Array.from({ length: config.allowedErrors }, (_, i) => (
            <Art key={i} markup={HEART} className={i < hearts ? "" : "gone"} />
          ))}
        </div>
        <ChunkyButton label="Shuffle and start again" icon="shuffle" onClick={restart} sfx="swish" />
      </header>
      <div className="card-area">
        <div className="card-grid" style={{ "--cols": config.columns, "--rows": config.rows } as CSSProperties}>
          {cards.map((card) => {
            const isMatched = matched.has(card.artId);
            const up = isMatched || open.includes(card.key);
            return (
              <button key={card.key} type="button" aria-label={up ? card.artId.split("|")[0] : "Card"} data-art={card.artId} className={`memory-card ${up ? "up" : ""} ${isMatched ? "matched" : ""}`} onClick={() => flip(card.key)}>
                <span key={up ? "front" : "back"} className={up ? "card-front" : "card-back"}>
                  <Art markup={up ? cardArt(card.artId).image : BACK} viewBox="-4 -4 108 108" />
                </span>
              </button>
            );
          })}
        </div>
      </div>
      {end === "win" && <WinPanel stars={starsFor(errors, config.allowedErrors)} onDone={exit} />}
      {end === "lose" && <TryAgainPanel onRetry={restart} onExit={exit} />}
    </main>
  );
}
