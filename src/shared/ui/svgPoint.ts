import type { Spot } from "./pinch";

/**
 * Where a finger is inside a picture, in the picture's own units.
 * Worked out from the picture's place on screen: older iPhones and iPads get `getScreenCTM` wrong inside scaled pages.
 */
export function svgPoint(svg: SVGSVGElement, at: Spot): Spot & { scale: number } {
  const box = svg.getBoundingClientRect();
  const { x, y, width, height } = svg.viewBox.baseVal;
  const scale = Math.min(box.width / width, box.height / height) || 1;
  const atBottom = svg.preserveAspectRatio.baseVal.align === SVGPreserveAspectRatio.SVG_PRESERVEASPECTRATIO_XMIDYMAX;
  return { x: x + (at.x - box.left - (box.width - width * scale) / 2) / scale, y: y + (at.y - box.top - (box.height - height * scale) * (atBottom ? 1 : 0.5)) / scale, scale };
}
