import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { designUrl } from "../../shared/art/design";
import { playSfx } from "../../shared/audio/audio";
import type { GameProps } from "../../shared/types";
import { UiIcon } from "../../shared/ui/Buttons";
import { WinPanel } from "../../shared/ui/RoundEnd";
import { PictureButton, Stage, useStageSize } from "../../shared/ui/Stage";
import { advance, type Flight, MAX_FRAME, newFlight, starsFor } from "./engine";
import { UNICORN_LEVELS, WORLD_HEIGHT } from "./levels";
import { type Puff, render } from "./render";
import { loadSprites } from "./sprites";
import "./unicorn.css";

const PUFF_COLOURS = ["#FFD66B", "#FFFFFF", "#F6B8CC", "#8FE3DC"];

export default function UnicornFlying({ levelId, goHome, exit, complete }: GameProps) {
  const level = UNICORN_LEVELS.find((l) => String(l.level) === levelId) ?? UNICORN_LEVELS[0];
  const size = useStageSize();
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const held = useRef({ up: false, down: false });
  const [stars, setStars] = useState(0);
  const [won, setWon] = useState(false);
  const finish = useRef(complete);
  finish.current = complete;

  useEffect(() => {
    const el = canvas.current!;
    const c = el.getContext("2d")!;
    const flight: Flight = newFlight();
    let puffs: Puff[] = [];
    let trail: { x: number; y: number }[] = [];
    let glitter = 0;
    let frame = 0;
    let last = 0;
    let celebrate = 0;
    let shown = false;
    let live = true;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    let scale = 1;
    const fit = () => {
      el.width = Math.round(window.innerWidth * dpr);
      el.height = Math.round(window.innerHeight * dpr);
      scale = el.height / WORLD_HEIGHT;
    };
    fit();
    window.addEventListener("resize", fit);
    const burst = (count: number, x = flight.x + 20, y = flight.y) => {
      for (let i = 0; i < count; i++) puffs.push({ x, y, vx: (Math.random() - 0.5) * 420, vy: (Math.random() - 0.5) * 420, life: 1, colour: PUFF_COLOURS[i % 4] });
    };

    void loadSprites(level.level, level.gapSize, Math.max(1, scale)).then((art) => {
      if (!live) return;
      const loop = (now: number) => {
        const dt = Math.min(MAX_FRAME, last ? (now - last) / 1000 : 0);
        last = now;
        const { up, down } = held.current;
        for (const event of advance(flight, level, up === down ? 0 : up ? 1 : -1, dt)) {
          if (event === "star") {
            playSfx("found");
            burst(6);
            setStars(flight.collected.size);
          } else if (event === "gift") {
            playSfx("sparkle");
            burst(22);
          } else if (event === "bump") {
            playSfx("bump");
            burst(16);
          } else {
            playSfx("cheer");
            finish.current(starsFor(flight.collected.size, level.starCount));
          }
        }
        if (flight.finished) {
          celebrate = Math.min(2.4, celebrate + dt);
          flight.time += dt;
          if (Math.random() < 0.3) burst(4, flight.x + 100 + Math.random() * 600, 80 + Math.random() * 300);
          if (celebrate >= 2.4 && !shown) {
            shown = true;
            setWon(true);
          }
        }
        // Glitter falls from the sparkly wings, and the ribbon remembers where the unicorn has been.
        glitter += dt;
        if (flight.wearing.has("wings") && glitter > 0.09) {
          glitter = 0;
          puffs.push({ x: flight.x - 20 + (Math.random() - 0.5) * 60, y: flight.y - 30 + (Math.random() - 0.5) * 60, vx: -30, vy: 60 + Math.random() * 60, life: 0.7, colour: PUFF_COLOURS[Math.floor(Math.random() * 4)] });
        }
        if (!trail.length || flight.x - trail[trail.length - 1].x > 9) trail = [...trail.slice(-42), { x: flight.x, y: flight.y }];
        else if (flight.x < trail[trail.length - 1].x - 9) trail = trail.filter((p) => p.x <= flight.x);
        puffs = puffs.filter((p) => (p.life -= dt * 1.5) > 0);
        for (const p of puffs) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        }
        c.setTransform(scale, 0, 0, scale, 0, 0);
        render(c, art, level, flight, puffs, trail, el.width / scale, celebrate);
        const done = Math.min(1, flight.x / level.lengthPx);
        bar.current?.style.setProperty("--done", String(done));
        bar.current?.setAttribute("aria-valuenow", String(Math.round(done * 100)));
        el.dataset.wearing = [...flight.wearing].join(" ");
        el.dataset.y = flight.y.toFixed(0);
        frame = requestAnimationFrame(loop);
      };
      frame = requestAnimationFrame(loop);
    });

    const key = (down: boolean) => (event: KeyboardEvent) => {
      if (event.key === "ArrowUp") held.current.up = down;
      if (event.key === "ArrowDown") held.current.down = down;
    };
    const [press, release] = [key(true), key(false)];
    const letGo = () => {
      held.current = { up: false, down: false };
      last = 0;
    };
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", release);
    window.addEventListener("blur", letGo);
    document.addEventListener("visibilitychange", letGo);
    return () => {
      live = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", fit);
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", release);
      window.removeEventListener("blur", letGo);
      document.removeEventListener("visibilitychange", letGo);
    };
  }, [level]);

  const hold = (way: "up" | "down") => ({
    onPointerDown: (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId);
      held.current[way] = true;
    },
    onPointerUp: () => { held.current[way] = false; },
    onPointerCancel: () => { held.current[way] = false; },
    onLostPointerCapture: () => { held.current[way] = false; },
  });

  return (
    <Stage size={size} className="flying" behind={<canvas ref={canvas} data-testid="sky" aria-label={`Level ${level.level}, ${level.theme}`} role="img" />}>
      <PictureButton label="Home" art="home-fly" x={22} y={14} w={144} h={146} onClick={goHome} />
      <div className="fly-level">
        <b>Level {level.level}</b>
        <span>{UNICORN_LEVELS.map((l) => <i key={l.level} className={l.level <= level.level ? "on" : ""} />)}</span>
      </div>
      <div ref={bar} className="distance" role="progressbar" aria-label="Distance to friends" aria-valuemin={0} aria-valuemax={100} style={{ width: size.width - 580 - 40 }}>
        <span className="distance-fill" />
        <img src={designUrl("f-friends")} alt="" draggable={false} />
      </div>
      <div className="star-count" role="status" aria-label={`${stars} stars`}><UiIcon name="star" />{stars}</div>
      <button type="button" className="fly-button up" aria-label="Up" {...hold("up")}><img src={designUrl("btn-up")} alt="" draggable={false} /></button>
      <button type="button" className="fly-button down" aria-label="Down" {...hold("down")}><img src={designUrl("btn-down")} alt="" draggable={false} /></button>
      {won && <WinPanel stars={starsFor(stars, level.starCount)} title="Friends!" friend="f-friends" onDone={exit} />}
    </Stage>
  );
}
