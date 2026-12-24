import { useEffect, useState } from "react";
import { loadProgress } from "../shared/storage/storage";
import type { GameDef, LandingConfig } from "../shared/types";
import { Art } from "../shared/ui/Art";
import { ChunkyButton, HomeButton, UiIcon } from "../shared/ui/Buttons";
import { Sparkles } from "../shared/ui/Sparkles";

interface Props {
  game: GameDef;
  onHome: () => void;
  onPlay: (levelId: string) => void;
}

export function MiniGameLanding({ game, onHome, onPlay }: Props) {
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
  return (
    <main className="screen">
      <Sparkles seed={7} />
      <header className="topbar">
        <HomeButton onClick={onHome} />
        <h1 className="sr-only">{game.title}</h1>
        <Art markup={game.tileArt} viewBox="0 0 200 150" className="landing-art" />
        <div className="star-bar" role="progressbar" aria-label="Finished" aria-valuemin={0} aria-valuemax={levels.length} aria-valuenow={doneCount}>
          <span className="star-fill" style={{ width: levels.length ? `${(doneCount / levels.length) * 100}%` : 0 }} />
          <UiIcon name="star" />
          <b>
            {doneCount}/{levels.length}
          </b>
        </div>
        {config?.extras?.map((extra) => (
          <ChunkyButton key={extra.id} label={extra.label} className="landing-extra" onClick={() => onPlay(extra.id)}>
            <Art markup={extra.art} viewBox="-3 -3 106 106" />
          </ChunkyButton>
        ))}
      </header>
      <div className={`level-scroll ${levels.length <= 4 ? "few" : ""}`}>
        {levels.map((level, index) => {
          const done = progress.completedIds.includes(level.id);
          const locked = Boolean(config?.sequential) && !done && index + 1 > progress.unlockedUpTo;
          const stars = progress.stars[level.id] ?? 0;
          return (
            <button key={level.id} type="button" disabled={locked} className={`level-card ${done ? "done" : ""}`} aria-label={`${level.label}${done ? ", finished, play again" : locked ? ", locked" : ""}`} onClick={() => onPlay(level.id)}>
              <Art markup={level.art} viewBox={level.wide ? "-14 2 128 96" : "-3 -3 106 106"} className={level.wide ? "level-art wide" : "level-art"} />
              <span className="level-number">{index + 1}</span>
              {done && (
                <span className="level-stars">
                  {[1, 2, 3].map((n) => (
                    <UiIcon key={n} name={n <= stars ? "star" : "starEmpty"} />
                  ))}
                </span>
              )}
              <span className="level-state">
                <UiIcon name={locked ? "lock" : done ? "replay" : "play"} />
              </span>
            </button>
          );
        })}
      </div>
    </main>
  );
}
