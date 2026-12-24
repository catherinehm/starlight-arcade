import type { ReactNode } from "react";
import { DESIGN_HEIGHT } from "../../shared/art/design";
import { UiIcon } from "../../shared/ui/Buttons";
import { SlideScroll } from "../../shared/ui/SidePanel";
import { PictureButton, Stage, type StageSize } from "../../shared/ui/Stage";
import type { usePanZoom } from "./usePanZoom";
import { MAX_ZOOM, type Pad } from "./zoom";

const LEFT = 236;
const PAINTS_WIDE = 384;
/** Where the 4:3 picture sits: the whole screen, or a white card clear of the buttons. `whole` means nothing is needed below it. */
export function pictureFrame(size: StageSize, bleed?: boolean, whole?: boolean): { left: number; top: number; width: number; height: number; pad: Pad } {
  if (size.wide && whole) {
    // Phones: the whole picture, as tall as the screen, between the buttons and the paints.
    const room = size.width - LEFT - PAINTS_WIDE - 28;
    const width = Math.min(room, (DESIGN_HEIGHT - 44) / 0.75);
    return { left: LEFT + (room - width) / 2, top: (DESIGN_HEIGHT - width * 0.75) / 2, width, height: width * 0.75, pad: { l: 60, t: 40, r: 60, b: 40 } };
  }
  if (bleed) {
    const height = size.width * 0.75;
    // Whatever hides under the buttons can always be dragged into view.
    return { left: 0, top: 0, width: size.width, height, pad: { l: 70, t: 50, r: 116, b: 90 + ((height - DESIGN_HEIGHT) / height) * 360, always: true } };
  }
  const width = Math.min(size.width - 156 - (size.wide ? PAINTS_WIDE : 284), 852);
  const height = width * 0.75;
  return { left: 156 + (size.width - 156 - (size.wide ? PAINTS_WIDE : 284) - width) / 2, top: 18 + (642 - height) / 2, width, height, pad: { l: 40, t: 40, r: 0, b: 0 } };
}

/** The painted meadow with Home, plus, minus and the white palette, shared by both kinds of painting. */
export function PaintStage({ size, title, goHome, zoom, picture, palette, progress, whole, children }: { size: StageSize; title: string; goHome: () => void; zoom: ReturnType<typeof usePanZoom>; picture: ReactNode; palette: ReactNode; progress?: ReactNode; whole?: boolean; children?: ReactNode }) {
  const tall = size.wide && whole;
  return (
    <Stage size={size} backdrop="plate-paint" className="paint">
      <h1 className="sr-only">{title}</h1>
      {picture}
      <PictureButton label="Home" art="home-paint" x={19} y={13} w={tall ? 168 : 187} h={tall ? 166 : 185} onClick={goHome} />
      <PictureButton label="Zoom in" art="btn-plus" x={tall ? 50 : 33} y={tall ? 200 : 298} w={tall ? 117 : 107} h={tall ? 120 : 110} disabled={zoom.view.k >= MAX_ZOOM} onClick={() => zoom.zoomBy(1.6)} />
      <PictureButton label="Zoom out" art="btn-minus" x={tall ? 50 : 33} y={tall ? 330 : 425} w={tall ? 117 : 107} h={tall ? 120 : 110} disabled={zoom.view.k <= 1} onClick={() => zoom.zoomBy(1 / 1.6)} />
      <div className={`palette ${tall ? "tall" : ""}`} role="group" aria-label="Colours">
        <SlideScroll>{palette}</SlideScroll>
        <span className="more" aria-hidden="true"><UiIcon name="down" /><UiIcon name="down" /><i /><i /><i /></span>
        {progress}
      </div>
      {children}
    </Stage>
  );
}
