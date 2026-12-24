import { useEffect, useState } from "react";
import type { GameProps } from "../../shared/types";
import { Sparkles } from "../../shared/ui/Sparkles";
import { BlankChooser, FreePaint } from "./FreePaint";
import { House } from "./house/House";
import { NumberPaint } from "./NumberPaint";
import "./paint.css";
import { loadPicture, type PaintPicture } from "./pictures";

/** One route, four places: a numbered picture, the blank canvases, one blank canvas, or My House. */
export default function PaintByNumbers(props: GameProps) {
  const { levelId = "", exit } = props;
  const [picture, setPicture] = useState<PaintPicture>();
  const isPicture = levelId !== "house" && levelId !== "free";
  useEffect(() => {
    if (!isPicture) return;
    const loading = loadPicture(levelId);
    if (!loading) return exit();
    let live = true;
    void loading.then((next) => live && setPicture(next));
    return () => {
      live = false;
    };
  }, [levelId, isPicture, exit]);

  if (levelId === "house") return <House {...props} />;
  if (levelId === "free") return <BlankChooser {...props} />;
  if (!picture) return <main className="screen"><Sparkles /></main>;
  return picture.isBlankCanvas ? <FreePaint {...props} picture={picture} /> : <NumberPaint {...props} picture={picture} />;
}
