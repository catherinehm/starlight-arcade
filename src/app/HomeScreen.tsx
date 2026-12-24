import { playSfx } from "../shared/audio/audio";
import type { GameDef } from "../shared/types";
import { Art } from "../shared/ui/Art";
import { ChunkyButton } from "../shared/ui/Buttons";
import { Sparkles } from "../shared/ui/Sparkles";
import { APP_NAME } from "./config";
import { GAMES } from "./registry";

export function HomeScreen({ onOpen, onSettings }: { onOpen: (game: GameDef) => void; onSettings: () => void }) {
  return (
    <main className="screen home">
      <Sparkles />
      <header className="topbar">
        <span className="home-spacer" />
        <h1 className="banner">{APP_NAME}</h1>
        <ChunkyButton label="Settings" icon="gear" className="home-button" onClick={onSettings} />
      </header>
      <div className="tiles">
        {GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            className="tile"
            style={{ background: game.colour }}
            onClick={() => {
              playSfx("sparkle");
              onOpen(game);
            }}
          >
            <Art markup={game.tileArt} viewBox="12 8 176 138" className="tile-art" />
            <span>{game.title}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
