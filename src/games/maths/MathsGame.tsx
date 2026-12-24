import { useEffect, useRef, useState } from "react";
import { icon } from "../../shared/art/icons";
import { INK, path } from "../../shared/art/svg";
import { playSfx } from "../../shared/audio/audio";
import { readLocal, writeLocal } from "../../shared/storage/storage";
import type { GameProps } from "../../shared/types";
import { Art } from "../../shared/ui/Art";
import { ChunkyButton, HomeButton, UiIcon } from "../../shared/ui/Buttons";
import { Confetti, Sparkles } from "../../shared/ui/Sparkles";
import { type Climb, makeProblem, type MathsProblem, nextClimb, OPERATIONS, SYMBOL } from "./generator";
import { HintPicture } from "./HintPicture";
import type { MathsOperation } from "./hints";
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
const COLOURS: Record<MathsOperation, string> = { add: "#5FC9C3", subtract: "#F6B8CC", multiply: "#C3B6EE", divide: "#FFD66B" };
const NAMES: Record<MathsOperation, string> = { add: "Add", subtract: "Take away", multiply: "Times", divide: "Divide" };
const CLOUD = path("M70 210C6 214 -4 140 50 124C34 62 112 26 156 62C196 -4 320 -2 352 56C404 22 482 58 462 118C520 126 512 212 446 210Z", "#fff", `stroke="${INK}" stroke-width="6" stroke-linejoin="round"`);
const STREAK = 10;

export default function MathsGame({ goHome }: GameProps) {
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

  const mood = solved ? "joy" : wrong.length ? "wink" : "happy";
  const shownStreak = party ? STREAK : save.streak;
  return (
    <main className="screen maths">
      <Sparkles seed={6} />
      <header className="topbar">
        <HomeButton onClick={goHome} />
        <h1 className="sr-only">Maths</h1>
        <div className="ops" role="group" aria-label="Choose what to practise">
          {OPERATIONS.map((op) => (
            <ChunkyButton key={op} label={NAMES[op]} aria-pressed={op === save.operation} className="op" style={{ background: COLOURS[op] }} onClick={() => choose(op)}>
              {SYMBOL[op]}
            </ChunkyButton>
          ))}
        </div>
        <div className="streak" role="progressbar" aria-label="Star streak" aria-valuemin={0} aria-valuemax={STREAK} aria-valuenow={shownStreak}>
          {Array.from({ length: STREAK }, (_, i) => <UiIcon key={i} name={i < shownStreak ? "star" : "starEmpty"} />)}
        </div>
        <div className="crowns" aria-label={`${save.crowns} crowns`}>
          <Art markup={icon("crown")} className="ui-icon" />
          {save.crowns}
        </div>
      </header>
      <div className="maths-body">
        <section className="question">
          <div className="cloud">
            <Art markup={CLOUD} viewBox="-10 0 534 220" />
            <p data-testid="equation">
              {problem.a} {SYMBOL[problem.operation]} {problem.b} = <b className={solved ? "solved" : ""}>{solved ? problem.answer : "?"}</b>
            </p>
          </div>
          <div className="answers">
            {problem.choices.map((choice, i) => (
              <ChunkyButton key={`${problem.id}-${i}`} label={String(choice)} data-answer={choice === problem.answer || undefined} disabled={wrong.includes(choice)} className={`answer ${solved && choice === problem.answer ? "right" : ""}`} style={solved && choice === problem.answer ? undefined : { background: ["#9FD3F2", "#C3B6EE", "#F6B8CC", "#FFE39A"][i] }} sfx="tap" onClick={() => answer(choice)}>
                {choice}
              </ChunkyButton>
            ))}
          </div>
        </section>
        <section className="helper">
          {showHint ? (
            <div className="hint" role="note" aria-label="Hint">
              <p className="tip">
                <UiIcon name="bulb" />
                {problem.hint.tip}
              </p>
              <HintPicture visual={problem.hint.visual} />
              <div className="steps">
                {problem.hint.steps.map((step) => <span key={step}>{step}</span>)}
              </div>
            </div>
          ) : (
            <>
              <Art markup={icon("unicorn", { mood })} viewBox="-3 -3 106 106" className={`mascot ${solved ? "jump" : ""}`} />
              <ChunkyButton label="Hint" icon="bulb" className="hint-button" onClick={() => setShowHint(true)}>
                Hint
              </ChunkyButton>
            </>
          )}
        </section>
      </div>
      {party && <Confetti />}
    </main>
  );
}
