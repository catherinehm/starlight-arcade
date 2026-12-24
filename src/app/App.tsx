import { Suspense, useCallback, useEffect, useState } from "react";
import { UI_ICONS } from "../shared/art/uiIcons";
import { playSfx, setAudioPrefs } from "../shared/audio/audio";
import { loadProgress, loadSettings, saveProgress, saveSettings, withCompletion } from "../shared/storage/storage";
import type { GameDef } from "../shared/types";
import { Art } from "../shared/ui/Art";
import { HomeButton } from "../shared/ui/Buttons";
import { Sparkles } from "../shared/ui/Sparkles";
import { HomeScreen } from "./HomeScreen";
import { MiniGameLanding } from "./MiniGameLanding";
import { gameById } from "./registry";
import { SettingsPanel } from "./SettingsPanel";
import { useRoute } from "./useRoute";

function GameScreen({ game, levelId, go }: { game: GameDef; levelId?: string; go: (gameId?: string, levelId?: string) => void }) {
  const goHome = useCallback(() => go(), [go]);
  const exit = useCallback(() => (game.landing ? go(game.id) : go()), [game, go]);
  const complete = useCallback(
    (stars: number) => {
      if (!levelId || !game.landing) return;
      void game.landing().then(({ levels }) => {
        const index = levels.findIndex((level) => level.id === levelId);
        if (index >= 0) saveProgress(withCompletion(loadProgress(game.id), levelId, index, stars));
      });
    },
    [game, levelId],
  );

  if (game.landing && !levelId) return <MiniGameLanding game={game} onHome={goHome} onPlay={(id) => go(game.id, id)} />;
  if (!game.component)
    return (
      <main className="screen">
        <Sparkles seed={4} />
        <header className="topbar">
          <HomeButton onClick={goHome} />
          <h1 className="banner">{game.title}</h1>
        </header>
        <Art markup={game.tileArt} viewBox="0 0 200 150" className="soon-art" />
      </main>
    );
  const Game = game.component;
  return (
    <Suspense fallback={<main className="screen"><Sparkles /></main>}>
      <Game key={levelId} levelId={levelId} goHome={goHome} exit={exit} complete={complete} />
    </Suspense>
  );
}

export function App() {
  const [route, go] = useRoute();
  const [settings, setSettings] = useState(loadSettings);
  const [showSettings, setShowSettings] = useState(false);
  const game = route.gameId ? gameById(route.gameId) : undefined;

  useEffect(() => {
    setAudioPrefs(settings);
    saveSettings(settings);
  }, [settings]);

  return (
    <>
      {game ? (
        <GameScreen key={game.id} game={game} levelId={route.levelId} go={go} />
      ) : (
        <HomeScreen
          onOpen={(next) => go(next.id)}
          onSettings={() => {
            playSfx("tap");
            setShowSettings(true);
          }}
        />
      )}
      {showSettings && <SettingsPanel settings={settings} onChange={setSettings} onClose={() => setShowSettings(false)} />}
      <div className="turn-ipad" role="alert">
        <Art markup={UI_ICONS.rotate} />
        <span>Turn your iPad sideways</span>
      </div>
    </>
  );
}
