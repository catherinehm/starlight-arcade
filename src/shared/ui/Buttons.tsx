import type { ButtonHTMLAttributes, ReactNode } from "react";
import { UI_ICONS, type UiIconName } from "../art/uiIcons";
import { playSfx, type Sfx } from "../audio/audio";
import { Art } from "./Art";

export function UiIcon({ name, className = "ui-icon" }: { name: UiIconName; className?: string }) {
  return <Art markup={UI_ICONS[name]} className={className} />;
}

interface ChunkyProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> {
  /** Spoken name; pictures carry the meaning on screen. */
  label: string;
  icon?: UiIconName;
  colour?: string;
  sfx?: Sfx;
  children?: ReactNode;
}

export function ChunkyButton({ label, icon, colour, sfx = "tap", children, className = "", style, onClick, ...rest }: ChunkyProps) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`chunky ${className}`}
      style={{ ...(colour ? { background: colour } : null), ...style }}
      onClick={(event) => {
        playSfx(sfx);
        onClick?.(event);
      }}
      {...rest}
    >
      {icon && <UiIcon name={icon} />}
      {children}
    </button>
  );
}

export function HomeButton({ onClick }: { onClick: () => void }) {
  return <ChunkyButton label="Home" icon="home" className="home-button" onClick={onClick} />;
}
