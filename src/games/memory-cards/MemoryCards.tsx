import { type CSSProperties, useEffect, useRef, useState } from "react";
import { designUrl } from "../../shared/art/design";
import { icon } from "../../shared/art/icons";
import { playSfx } from "../../shared/audio/audio";
import type { GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { UiIcon } from "../../shared/ui/Buttons";
import { TryAgainPanel, WinPanel } from "../../shared/ui/RoundEnd";
import { PictureButton, Stage, useStageSize } from "../../shared/ui/Stage";
import { cardArt, MEMORY_LEVELS, starsFor } from "./levels";
import "./memory.css";
import { dealCards } from "./shuffle";


export default function MemoryCards({ levelId, goHome, exit, complete }: GameProps) {
  const size = useStageSize();
  const config = MEMORY_LEVELS.find((l) => String(l.level) === levelId) ?? MEMORY_LEVELS[0];
  const [cards, setCards] = useState(() => dealCards(config.cardSet));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<ReadonlySet<string>>(new Set());
  const [errors, setErrors] = useState(0);
  const [end, setEnd] = useState<"win" | "lose" | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const limit = config.allowedErrors;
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
        complete(starsFor(errors, config.allowedErrors, config.cardSet.length));
        timer.current = setTimeout(() => setEnd("win"), 900);
      }
    } else {
      const nextErrors = errors + 1;
      setErrors(nextErrors);
      timer.current = setTimeout(() => {
        playSfx("oops");
        setOpen([]);
        if (limit !== null && nextErrors >= limit) setEnd("lose");
      }, 950);
    }
  };

  const hearts = (limit ?? 0) - errors;
  return (
    <Stage size={size} backdrop="plate-memory" className="memory">
      <PictureButton label="Home" art="home-memory" x={22} y={14} w={120} h={118} onClick={goHome} />
      <div className="memory-title" style={{ left: 172 + (size.width - 1152) / 2 }}>
        <div className="level-cloud"><svg viewBox="0 0 200 70" aria-hidden="true"><path d="M26 62C0 62 -2 30 24 28C28 8 56 4 68 14C82 -4 118 -4 130 13C146 3 172 10 176 28C202 30 200 62 174 62C160 70 142 68 134 64C118 72 84 72 68 64C56 70 38 68 26 62Z" fill="#2B9196" stroke="#8ADAD4" strokeWidth="2.5" /></svg><span>Level {config.level}</span></div>
        <div className="level-row" role="img" aria-label={`Level ${config.level} of 11`}>
          {MEMORY_LEVELS.map((l) => <UiIcon key={l.level} name="star" className={l.level === config.level ? "now" : l.level < config.level ? "past" : "later"} />)}
        </div>
        <div className="ribbon"><Art markup={icon("sparkle")} /><b>{config.isMega ? "80-Card Mega Level" : config.theme}</b><Art markup={icon("sparkle")} /></div>
      </div>
      {limit !== null && (
        <div className="hearts" role="status" aria-label={`${hearts} hearts left`} style={{ right: 214 + (size.width - 1152) * 0.2 }}>
          <span style={{ "--n": Math.ceil(limit / 2) } as CSSProperties}>
            {Array.from({ length: limit }, (_, i) => <img key={i} src={designUrl("heart")} alt="" className={i < hearts ? "" : "gone"} />)}
          </span>
          <b>Allowed Errors</b>
        </div>
      )}
      <PictureButton label="Shuffle and start again" art="shuffle" right={16} y={size.wide ? 28 : 46} w={size.wide ? 230 : 178} h={size.wide ? 88 : 68} sfx="swish" onClick={restart} />
      <div className="card-area" style={{ width: size.width - 40 }}>
        <div className="card-grid" style={{ "--cols": config.columns, "--rows": config.rows } as CSSProperties}>
          {cards.map((card, i) => {
            const isMatched = matched.has(card.artId);
            const up = isMatched || open.includes(card.key);
            const back = (i + Math.floor(i / config.columns) * ((config.columns + 1) % 2)) % 2 ? "back-purple" : "back-teal";
            return (
              <button key={card.key} type="button" aria-label={up ? card.artId.split("|")[0] : "Card"} data-art={card.artId} className={`memory-card ${up ? "up" : ""} ${isMatched ? "matched" : ""}`} onClick={() => flip(card.key)}>
                {up ? <span key="front" className="card-front"><Art markup={cardArt(card.artId).image} viewBox="0 0 100 100" /></span> : <span key="back" className="card-back" style={{ backgroundImage: `url(${designUrl(back)})` }} />}
              </button>
            );
          })}
        </div>
      </div>
      {end === "win" && <WinPanel stars={starsFor(errors, config.allowedErrors, config.cardSet.length)} onDone={exit} />}
      {end === "lose" && <TryAgainPanel onRetry={restart} onExit={exit} />}
    </Stage>
  );
}
