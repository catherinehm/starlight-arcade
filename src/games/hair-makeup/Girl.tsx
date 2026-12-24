import { memo, useEffect, useMemo, useState } from "react";
import { Art } from "../../shared/ui/Art";
import { type CharacterOptions, characterMarkup, type Look, tintsFor } from "./character";
import { isReady, prepare } from "./tints";

/** The character's markup, once her colours have been mixed. Until then the last picture stays. */
export function useCharacter(look: Look, uid: string, part?: CharacterOptions["part"], bare?: boolean): string {
  const tints = useMemo(() => tintsFor(look, { part }), [look, part]);
  const draw = () => characterMarkup(look, uid, { part, bare });
  const [markup, setMarkup] = useState(() => (isReady(tints) ? draw() : ""));
  useEffect(() => {
    let live = true;
    const show = () => live && setMarkup(draw());
    if (isReady(tints)) show();
    else void prepare(tints).then(show, show);
    return () => {
      live = false;
    };
    // biome-ignore lint: `draw` only depends on these.
  }, [look, uid, part, bare, tints]);
  return markup;
}

export const Girl = memo(function Girl({ look, uid, viewBox, part }: { look: Look; uid: string; viewBox: string; part?: CharacterOptions["part"] }) {
  return <Art markup={useCharacter(look, uid, part)} viewBox={viewBox} />;
});
