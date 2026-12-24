import type { GameDef, GameId } from "../shared/types";
import { PictureButton, Stage, useStageSize } from "../shared/ui/Stage";
import { APP_NAME } from "./config";
import { GAMES } from "./registry";

/** Where each painted tile sits on the approved Home Screen: x, y, width, height. */
const TILES: Record<GameId, [art: string, x: number, y: number, w: number, h: number]> = {
  "memory-cards": ["tile-memory", 23, 190, 288, 311],
  "nail-salon": ["tile-nail", 321, 190, 247, 311],
  "hair-makeup": ["tile-hair", 579, 190, 252, 311],
  "paint-by-numbers": ["tile-paint", 841, 190, 288, 311],
  "unicorn-flying": ["tile-fly", 102, 514, 312, 312],
  maths: ["tile-maths", 427, 514, 284, 312],
  "find-game": ["tile-find", 722, 514, 317, 312],
};

export function HomeScreen({ onOpen, onSettings }: { onOpen: (game: GameDef) => void; onSettings: () => void }) {
  const size = useStageSize();
  return (
    <Stage size={size} plate="plate-home" centre className="home">
      <h1 className="home-title">{APP_NAME}</h1>
      {GAMES.map((game) => {
        const [art, x, y, w, h] = TILES[game.id];
        return <PictureButton key={game.id} label={game.title} art={art} x={x} y={y} w={w} h={h} className="tile" sfx="sparkle" onClick={() => onOpen(game)} />;
      })}
      <PictureButton label="Settings" art="gear" x={1042} y={18} w={92} h={95} onClick={onSettings} />
    </Stage>
  );
}
