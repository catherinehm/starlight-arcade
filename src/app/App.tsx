import { useEffect, useState } from "react";
import { setAudioPrefs } from "../shared/audio/audio";
import { UI_ICONS } from "../shared/art/uiIcons";
import { loadSettings, saveSettings } from "../shared/storage/storage";
import { Art } from "../shared/ui/Art";
import { HomeButton } from "../shared/ui/Buttons";
import { Sparkles } from "../shared/ui/Sparkles";
import { HomeScreen } from "./HomeScreen";
import { gameById } from "./registry";
import { SettingsPanel } from "./SettingsPanel";
import { useRoute } from "./useRoute";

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
        <main className="screen">
          <Sparkles seed={4} />
          <header className="topbar">
            <HomeButton onClick={() => go()} />
            <h1 className="banner">{game.title}</h1>
          </header>
          <Art markup={game.tileArt} viewBox="0 0 200 150" className="soon-art" />
        </main>
      ) : (
        <HomeScreen onOpen={(next) => go(next.id)} onSettings={() => setShowSettings(true)} />
      )}
      {showSettings && <SettingsPanel settings={settings} onChange={setSettings} onClose={() => setShowSettings(false)} />}
      <div className="turn-ipad" role="alert">
        <Art markup={UI_ICONS.rotate} />
        <span>Turn your iPad sideways</span>
      </div>
    </>
  );
}
