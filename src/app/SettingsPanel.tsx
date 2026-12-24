import type { UiIconName } from "../shared/art/uiIcons";
import { playSfx } from "../shared/audio/audio";
import type { AppSettings } from "../shared/types";
import { ChunkyButton, UiIcon } from "../shared/ui/Buttons";

interface Props {
  settings: AppSettings;
  onChange: (settings: AppSettings) => void;
  onClose: () => void;
}

export function SettingsPanel({ settings, onChange, onClose }: Props) {
  const row = (key: "musicOn" | "sfxOn", label: string, icon: UiIconName) => (
    <button
      type="button"
      role="switch"
      aria-checked={settings[key]}
      aria-label={label}
      className="toggle-row"
      onClick={() => {
        onChange({ ...settings, [key]: !settings[key] });
        playSfx("tap");
      }}
    >
      <UiIcon name={icon} />
      <span>{label}</span>
      <span className="switch" />
    </button>
  );
  return (
    <div className="overlay" onClick={onClose}>
      <div className="panel settings" role="dialog" aria-label="Settings" onClick={(event) => event.stopPropagation()}>
        <ChunkyButton label="Close" icon="close" className="panel-close" onClick={onClose} />
        <h2>Settings</h2>
        {row("musicOn", "Music", "music")}
        {row("sfxOn", "Sounds", "sound")}
      </div>
    </div>
  );
}
