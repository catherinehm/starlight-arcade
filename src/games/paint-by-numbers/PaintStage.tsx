import type { ReactNode } from "react";
import { UiIcon } from "../../shared/ui/Buttons";
import { SlideScroll } from "../../shared/ui/SidePanel";
import { PictureButton, Stage, type StageSize } from "../../shared/ui/Stage";
import type { usePanZoom } from "./usePanZoom";
import { MAX_ZOOM, type Pad } from "./zoom";

/** Where the 4:3 picture sits: the whole screen, or a white card clear of the buttons. */
export function pictureFrame(size: StageSize, bleed?: boolean): { left: number; top: number; width: number; height: number; pad: Pad } {
  if (bleed) return { left: 0, top: 0, width: size.width, height: size.width * 0.75, pad: { l: 70, t: 50, r: 116, b: 90 } };
  const width = Math.min(size.width - 156 - 284, 812);
  const height = width * 0.75;
  return { left: 156 + (size.width - 156 - 284 - width) / 2, top: 18 + (642 - height) / 2, width, height, pad: { l: 40, t: 40, r: 0, b: 0 } };
}

/** The painted meadow with Home, plus, minus and the white palette, shared by both kinds of painting. */
export function PaintStage({ size, title, goHome, zoom, picture, palette, progress, children }: { size: StageSize; title: string; goHome: () => void; zoom: ReturnType<typeof usePanZoom>; picture: ReactNode; palette: ReactNode; progress?: ReactNode; children?: ReactNode }) {
  return (
    <Stage size={size} backdrop="plate-paint" className="paint">
      <h1 className="sr-only">{title}</h1>
      {picture}
      <PictureButton label="Home" art="home-paint" x={19} y={13} w={187} h={185} onClick={goHome} />
      <PictureButton label="Zoom in" art="btn-plus" x={33} y={298} w={107} h={110} disabled={zoom.view.k >= MAX_ZOOM} onClick={() => zoom.zoomBy(1.6)} />
      <PictureButton label="Zoom out" art="btn-minus" x={33} y={425} w={107} h={110} disabled={zoom.view.k <= 1} onClick={() => zoom.zoomBy(1 / 1.6)} />
      <div className="palette" role="group" aria-label="Colours">
        <SlideScroll>{palette}</SlideScroll>
        <span className="more" aria-hidden="true"><UiIcon name="down" /><UiIcon name="down" /><i /><i /><i /></span>
        {progress}
      </div>
      {children}
    </Stage>
  );
}
