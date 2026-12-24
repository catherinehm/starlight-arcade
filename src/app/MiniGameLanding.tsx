import { useEffect, useState } from "react";
import { designUrl } from "../shared/art/design";
import { loadProgress } from "../shared/storage/storage";
import type { GameDef, LandingConfig } from "../shared/types";
import { Art } from "../shared/ui/Art";
import { UiIcon } from "../shared/ui/Buttons";
import { PictureButton, Stage, useStageSize } from "../shared/ui/Stage";
import { playSfx } from "../shared/audio/audio";

interface Props {
  game: GameDef;
  onHome: () => void;
  onPlay: (levelId: string) => void;
}
/** Painted buttons for a game's extra screens. */
const EXTRA_ART: Record<string, string> = { free: "p-blank", house: "p-house" };

export function MiniGameLanding({ game, onHome, onPlay }: Props) {
  const size = useStageSize();
  const [config, setConfig] = useState<LandingConfig>();
  const progress = loadProgress(game.id);
  useEffect(() => {
    let live = true;
    void game.landing?.().then((next) => live && setConfig(next));
    return () => {
      live = false;
    };
  }, [game]);

  const levels = config?.levels ?? [];
  const doneCount = levels.filter((l) => progress.completedIds.includes(l.id)).length;
  const starCount = levels.length === 3 ? 3 : 5;
  const filled = levels.length ? (doneCount / levels.length) * starCount : 0;
  return (
    <Stage size={size} plate="plate-landing" centre className="landing">
      <h1 className="sr-only">{game.title}</h1>
      <div className={`level-scroll ${config?.extras ? "with-extras" : ""}`}>
        {levels.map((level, index) => {
          const done = progress.completedIds.includes(level.id);
          const locked = Boolean(config?.sequential) && !done && index + 1 > progress.unlockedUpTo;
          return (
            <button key={level.id} type="button" disabled={locked} className={`level-card ${level.picture ?? ""}`} aria-label={`${level.label}${done ? ", finished, play again" : locked ? ", locked" : ""}`} onClick={() => { playSfx("tap"); onPlay(level.id); }}>
              <span className={`level-picture sky-${index % 4}`}>
                {level.picture ? <img src={designUrl(level.picture)} alt="" draggable={false} /> : <Art markup={level.art} viewBox={level.wide ? "0 11 100 56" : "-34 -4 168 108"} />}
              </span>
              {done && level.picture && <img className="level-play" src={designUrl("btn-play")} alt="" draggable={false} />}
              {done && <span className="level-badge"><UiIcon name="star" /></span>}
              <img className={done ? "level-replay" : locked ? "level-lock" : "level-play"} src={designUrl(done ? "btn-replay" : locked ? "btn-lock" : "btn-play")} alt="" draggable={false} />
            </button>
          );
        })}
      </div>
      <PictureButton label="Home" art="home-landing" x={26} y={12} w={165} h={163} onClick={onHome} />
      <div className="star-bar" role="progressbar" aria-label="Finished" aria-valuemin={0} aria-valuemax={levels.length} aria-valuenow={doneCount}>
        {Array.from({ length: starCount }, (_, i) => (
          <span key={i} className="bar-star">
            <UiIcon name="starEmpty" />
            <span style={{ width: `${Math.max(0, Math.min(1, filled - i)) * 100}%` }}><UiIcon name="star" /></span>
          </span>
        ))}
      </div>
      {config?.extras?.map((extra, i) => (
        <PictureButton key={extra.id} label={extra.label} art={EXTRA_ART[extra.id]} x={[62, 590][i]} y={704} w={500} h={150} onClick={() => onPlay(extra.id)} />
      ))}
    </Stage>
  );
}
