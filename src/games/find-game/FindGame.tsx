import { memo, useEffect, useMemo, useRef, useState } from "react";
import { designUrl } from "../../shared/art/design";
import { twinklePath } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import { newSeed } from "../../shared/random";
import { readLocal, writeLocal } from "../../shared/storage/storage";
import type { GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { ChunkyButton, UiIcon } from "../../shared/ui/Buttons";
import { PictureButton, Stage, useStageSize } from "../../shared/ui/Stage";
import type { Spot } from "../../shared/ui/pinch";
import { svgPoint } from "../../shared/ui/svgPoint";
import { usePinch } from "../../shared/ui/usePinch";
import { WinPanel } from "../../shared/ui/RoundEnd";
import { backgroundArt, SCENE_BOX } from "./backgrounds";
import { itemArt } from "./items";
import { SCENES, sceneThumb } from "./scenes";
import { createState, find, foundCount, OBJECT_SIZE, remaining, targetAt } from "./scramble";
import type { FindObjectInstance, FindScene, FindSceneState, FindTarget } from "./types";
import "./find.css";

/** Quiet time before the first hint, how long it shows, and the wait before the next one. */
const HINT_AFTER = 20_000;
const HINT_SHOWS = 4_500;
const HINT_AGAIN = 12_000;
const FIRST_SEED = 1;

const saveKey = (id: string) => `find.${id}`;
function load(scene: FindScene): FindSceneState {
  const saved = readLocal<FindSceneState | null>(saveKey(scene.id), null);
  const fits = saved?.sceneId === scene.id && Array.isArray(saved.objects) && saved.objects.every((o) => scene.anchorSlots[o.anchorSlot]);
  return fits && saved ? saved : createState(scene, FIRST_SEED);
}

export default function FindGame(props: GameProps) {
  const scene = SCENES.find((s) => s.id === props.levelId);
  const { exit } = props;
  useEffect(() => {
    if (!scene) exit();
  }, [scene, exit]);
  return scene ? <Scene {...props} scene={scene} /> : null;
}

function Scene({ scene, goHome, exit, complete }: GameProps & { scene: FindScene }) {
  const size = useStageSize();
  const [state, setState] = useState(() => load(scene));
  // Opening a finished scene offers the same picture again, or a scrambled one.
  const [asking, setAsking] = useState(state.completed);
  const [won, setWon] = useState(false);
  const [hint, setHint] = useState<{ x: number; y: number }>();
  const [puffs, setPuffs] = useState<{ id: number; x: number; y: number; hit: boolean }[]>([]);
  const hints = useRef(0);
  const puffId = useRef(0);
  const svg = useRef<SVGSVGElement>(null);
  const latest = useRef(state);
  latest.current = state;

  useEffect(() => void writeLocal(saveKey(scene.id), state), [scene, state]);

  const start = (seed: number) => {
    hints.current = 0;
    setHint(undefined);
    setPuffs([]);
    setState(createState(scene, seed, state.timesCompleted));
    setAsking(false);
    pinch.reset();
  };

  // A gentle sparkle near something still to find, only after a quiet while.
  const foundSoFar = state.objects.filter((o) => o.found).length;
  const playing = !asking && !state.completed;
  useEffect(() => {
    setHint(undefined);
    if (!playing) return;
    let timer = 0;
    const show = () => {
      const left = remaining(latest.current);
      const one = left[Math.floor(Math.random() * left.length)];
      const at = scene.anchorSlots[one.anchorSlot];
      const turn = Math.random() * Math.PI * 2;
      hints.current++;
      setHint({ x: at.x + Math.cos(turn) * 24, y: at.y + Math.sin(turn) * 24 });
      timer = window.setTimeout(() => {
        setHint(undefined);
        timer = window.setTimeout(show, HINT_AGAIN);
      }, HINT_SHOWS);
    };
    timer = window.setTimeout(show, HINT_AFTER);
    return () => clearTimeout(timer);
  }, [scene, foundSoFar, playing, state.scrambleSeed]);

  const tap = (finger: Spot) => {
    if (!svg.current || !playing) return;
    const { x, y } = svgPoint(svg.current, finger);
    const current = latest.current;
    const hit = targetAt(scene, current, x, y);
    const at = hit ? scene.anchorSlots[hit.anchorSlot] : { x, y };
    setPuffs((old) => [...old.slice(-7), { id: puffId.current++, ...at, hit: Boolean(hit) }]);
    if (!hit) return playSfx("tap");
    const next = find(scene, current, hit.instanceId);
    latest.current = next;
    setState(next);
    playSfx(next.stage !== current.stage ? "sparkle" : "found");
    if (next.completed) {
      complete(hints.current <= 1 ? 3 : 2);
      window.setTimeout(() => setWon(true), 700);
    }
  };

  const pinch = usePinch({ max: 4, pad: 90 * size.scale, onTap: tap });
  // Phones get a slimmer tray, so the picture can be bigger.
  const tray = size.wide ? 712 : 658;
  const back = useMemo(() => backgroundArt(scene.background), [scene]);
  const bonus = state.stage === 2;
  return (
    <Stage size={size} className="finding see-through" behind={
      <div ref={pinch.box} className="find-scene" data-testid="scene" {...pinch.handlers} style={{ height: `calc(50% + ${(tray - 432) * size.scale}px)` }}>
       <div className="find-pinch" style={pinch.style}>
        <svg ref={svg} viewBox={SCENE_BOX} preserveAspectRatio="xMidYMax meet" role="img" aria-label={`${scene.theme} picture`}>
          <Backdrop markup={back} />
          {state.objects.map((o) => <Thing key={o.instanceId} object={o} scene={scene} />)}
          {puffs.map((p) => (p.hit ? <Burst key={p.id} x={p.x} y={p.y} /> : <circle key={p.id} className="miss" cx={p.x} cy={p.y} r="22" />))}
          {hint && <Burst x={hint.x} y={hint.y} hint />}
        </svg>
       </div>
      </div>
    }>
      <PictureButton label="Home" art="home-find" x={18} y={14} w={165} h={164} onClick={goHome} />
      {pinch.view.k > 1 && <button type="button" className="round-tool lilac see-room" aria-label="See the whole room" onClick={() => { playSfx("tap"); pinch.reset(); }}><UiIcon name="minus" /></button>}
      <footer className="find-tray" aria-label="Things to find">
        {state.stage1Targets.map((t) => <Counter key={t.itemId} target={t} found={bonus ? t.count : foundCount(state, t.itemId)} />)}
        <div className={`bonus ${bonus ? "open" : ""}`} aria-label={bonus ? "Bonus" : "Bonus, find everything else first"}>
          {bonus ? state.bonusTargets.map((t) => <Counter key={t.itemId} target={t} found={foundCount(state, t.itemId)} />) : <img src={designUrl("f-bonus")} alt="+2" draggable={false} />}
        </div>
        <div className="scramble">
          <button type="button" aria-label="Scramble" disabled={!state.timesCompleted} onClick={() => { playSfx("swish"); start(newSeed()); }}><img src={designUrl("f-scramble")} alt="" draggable={false} /></button>
        </div>
      </footer>
      {asking && (
        <div className="overlay">
          <div className="panel" role="dialog" aria-label={scene.theme}>
            <Art markup={sceneThumb(scene)} viewBox="-14 2 128 96" className="find-again" />
            <h2>{scene.theme}</h2>
            <div className="panel-row">
              <ChunkyButton label="Back" icon="back" onClick={exit} />
              <ChunkyButton label="Play again" icon="replay" colour="var(--teal)" className="panel-main" onClick={() => start(state.scrambleSeed)} />
              <ChunkyButton label="Scramble" icon="shuffle" colour="var(--star)" className="panel-main" onClick={() => start(newSeed())} />
            </div>
          </div>
        </div>
      )}
      {won && <WinPanel stars={hints.current <= 1 ? 3 : 2} title="You found them!" friend="u-blue" onDone={exit} />}
    </Stage>
  );
}

const Backdrop = memo(({ markup }: { markup: string }) => <g dangerouslySetInnerHTML={{ __html: markup }} />);

/** One object. Found ones pop away; everything else never redraws. */
const Thing = memo(({ object: o, scene }: { object: FindObjectInstance; scene: FindScene }) => {
  const { x, y } = scene.anchorSlots[o.anchorSlot];
  const s = (OBJECT_SIZE / 100) * o.scale;
  return (
    <g transform={`translate(${x} ${y}) rotate(${o.rotation}) scale(${s}) translate(-50 -50)`} data-item={o.itemId} data-found={o.found}>
      {!o.found && <ellipse cx="50" cy="92" rx="36" ry="8" fill="#1e3c64" opacity=".2" />}
      <g className={o.found ? "thing found" : "thing"} dangerouslySetInnerHTML={{ __html: itemArt(o.itemId) }} />
    </g>
  );
});

function Burst({ x, y, hint }: { x: number; y: number; hint?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`} data-testid={hint ? "hint" : undefined}>
      <g className={hint ? "burst hint" : "burst"}>
        {Array.from({ length: hint ? 5 : 8 }, (_, i, n = hint ? 5 : 8) => {
          const turn = (i / n) * Math.PI * 2;
          return <path key={i} d={twinklePath(Math.cos(turn) * 32, Math.sin(turn) * 32, i % 2 ? 11 : 16)} fill={i % 2 ? "#FFFFFF" : "#FFD66B"} stroke="#E0A93B" strokeWidth="1.2" />;
        })}
      </g>
    </g>
  );
}

function Counter({ target, found }: { target: FindTarget; found: number }) {
  const markup = useMemo(() => itemArt(target.itemId), [target.itemId]);
  const done = found >= target.count;
  return (
    <div className={`counter ${done ? "done" : ""}`} role="status" aria-label={`${target.icon} ${found}/${target.count}`}>
      <Art markup={markup} viewBox="-3 -3 106 106" />
      <span>{done ? <UiIcon name="check" /> : `${found}/${target.count}`}</span>
    </div>
  );
}
