import { useEffect, useRef, useState } from "react";
import { icon } from "../../shared/art/icons";
import { designUrl } from "../../shared/art/design";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, writeLocal } from "../../shared/storage/storage";
import type { GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { UiIcon } from "../../shared/ui/Buttons";
import { Confetti } from "../../shared/ui/Sparkles";
import { PictureButton, Stage, useStageSize } from "../../shared/ui/Stage";
import { type Climb, makeProblem, type MathsProblem, nextClimb, OPERATIONS, SYMBOL } from "./generator";
import { HintPicture } from "./HintPicture";
import { type MathsOperation, placeParts } from "./hints";
import "./maths.css";

interface Save {
  operation: MathsOperation;
  climbs: Record<MathsOperation, Climb>;
  streak: number;
  /** Full bars of ten earned so far. */
  crowns: number;
}
const START: Climb = { difficulty: 1, run: 0 };
const FRESH: Save = { operation: "add", climbs: { add: START, subtract: START, multiply: START, divide: START }, streak: 0, crowns: 0 };
const NAMES: Record<MathsOperation, string> = { add: "Add", subtract: "Take away", multiply: "Times", divide: "Divide" };
const STREAK = 10;

export default function MathsGame({ goHome }: GameProps) {
  const size = useStageSize();
  const [save, setSave] = useState<Save>(() => ({ ...FRESH, ...readLocal<Partial<Save>>("maths", {}) }));
  const [problem, setProblem] = useState<MathsProblem>(() => makeProblem(save.operation, save.climbs[save.operation].difficulty));
  const [wrong, setWrong] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [solved, setSolved] = useState(false);
  const [party, setParty] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => void writeLocal("maths", save), [save]);

  const ask = (from: Save) => {
    setProblem((old) => {
      let next = makeProblem(from.operation, from.climbs[from.operation].difficulty);
      for (let i = 0; i < 5 && next.a === old.a && next.b === old.b; i++) next = makeProblem(from.operation, from.climbs[from.operation].difficulty);
      return next;
    });
    setWrong([]);
    setShowHint(false);
    setSolved(false);
    setParty(false);
  };
  const choose = (operation: MathsOperation) => {
    clearTimeout(timer.current);
    const next = { ...save, operation };
    setSave(next);
    ask(next);
  };
  const answer = (choice: number) => {
    if (solved || wrong.includes(choice)) return;
    const firstTry = wrong.length === 0;
    if (choice !== problem.answer) {
      playSfx("oops");
      setWrong([...wrong, choice]);
      setShowHint(true);
      setSave({ ...save, streak: 0, climbs: firstTry ? { ...save.climbs, [problem.operation]: nextClimb(save.climbs[problem.operation], false) } : save.climbs });
      return;
    }
    const streak = save.streak + 1;
    const full = streak === STREAK;
    playSfx(full ? "cheer" : "correct");
    const next: Save = { ...save, streak: full ? 0 : streak, crowns: save.crowns + Number(full), climbs: firstTry ? { ...save.climbs, [problem.operation]: nextClimb(save.climbs[problem.operation], true) } : save.climbs };
    setSolved(true);
    setParty(full);
    setSave(next);
    timer.current = setTimeout(() => ask(next), full ? 3200 : 1400);
  };

  const shownStreak = party ? STREAK : save.streak;
  return (
    <Stage size={size} plate="plate-maths" centre className="maths">
      <h1 className="sr-only">Maths</h1>
      <PictureButton label="Home" art="home-maths" x={26} y={20} w={172} h={174} onClick={goHome} />
      <div className="ops" role="group" aria-label="Choose what to practise">
        {OPERATIONS.map((op, i) => <PictureButton key={op} label={NAMES[op]} art={`op-${op}`} aria-pressed={op === save.operation} className="op" x={287 + i * 149.500} y={20} w={128} h={152} onClick={() => choose(op)} />)}
      </div>
      <div className="streak" role="progressbar" aria-label="Star streak" aria-valuemin={0} aria-valuemax={STREAK} aria-valuenow={shownStreak}>
        {Array.from({ length: STREAK }, (_, i) => <UiIcon key={i} name={i < shownStreak ? "star" : "starEmpty"} />)}
        <span aria-label={`${save.crowns} crowns`}><Art markup={icon("crown")} />{save.crowns}</span>
      </div>
      <img className={`mascot ${solved ? "jump" : ""}`} src={designUrl("mascot")} alt="" draggable={false} />
      <div className="cloud">
        <img src={designUrl("cloud")} alt="" draggable={false} />
        <p data-testid="equation" className={`${problem.a}${problem.b}`.length > 5 ? "small" : `${problem.a}${problem.b}`.length > 4 ? "medium" : ""}>
          <i className="teal">{problem.a}</i> <i className="purple">{SYMBOL[problem.operation]}</i> <i className="purple">{problem.b}</i> <i className="teal">=</i> <b className={solved ? "solved" : ""}>{solved ? problem.answer : "?"}</b>
        </p>
      </div>
      <div className="answers">
        {problem.choices.map((choice, i) => (
          <button key={`${problem.id}-${i}`} type="button" aria-label={String(choice)} data-answer={choice === problem.answer || undefined} disabled={wrong.includes(choice)} className={`answer ${solved && choice === problem.answer ? "right" : ""}`} style={{ backgroundImage: `url(${designUrl(`ans-${i}`)})` }} onClick={() => { playSfx("tap"); answer(choice); }}>
            {choice}
          </button>
        ))}
      </div>
      <PictureButton label="Hint" art="m-hint" x={8} y={582} w={186} h={196} className={showHint ? "lit" : ""} onClick={() => setShowHint(true)} />
      <section className="hint" role="note" aria-label="Hint" style={{ backgroundImage: `url(${designUrl("hint-panel")})` }}>
        <h2>Let’s see it another way!</h2>
        <div className="hint-view"><HintPicture visual={problem.hint.visual} /></div>
        <div className="hint-words">
          {showHint ? (
            <>
              <p className="tip"><UiIcon name="star" />{problem.hint.tip}</p>
              <div className="steps">{problem.hint.steps.map((step) => <span key={step}>{step}</span>)}</div>
            </>
          ) : problem.operation === "add" ? (
            <div className="jump-line">
              <p>Number line jump</p>
              <HintPicture visual={{ kind: "number-line", start: problem.a, jumps: placeParts(problem.b) }} />
            </div>
          ) : <p className="tip ask"><UiIcon name="star" />Want a clue? Tap the light bulb!</p>}
        </div>
      </section>
      {party && <Confetti />}
    </Stage>
  );
}
