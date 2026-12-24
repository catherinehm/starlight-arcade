import { designUrl } from "../../shared/art/design.ts";
import { icon, type IconName } from "../../shared/art/icons.ts";

/** Things cut from the approved picture. */
const PAINTED: Record<string, string> = { "polish-pink": "i-polish", nailfile: "i-file" };

export const COLOURS = { pink: "#F07FA8", purple: "#9C86D9", teal: "#5FC9C3", yellow: "#FFD66B", blue: "#7FB6EE", green: "#7ED6A5", red: "#EE6B7B", orange: "#FFB26B", white: "#FFF8EE" } as const;
export type ColourName = keyof typeof COLOURS;

/** An item id is an icon name with an optional colour: "polish-pink", "nailfile". */
export function parseItem(itemId: string): { name: IconName; colour?: ColourName } {
  const [name, colour] = itemId.split("-");
  return { name: name as IconName, colour: colour as ColourName | undefined };
}
export function itemArt(itemId: string): string {
  if (PAINTED[itemId]) return `<image href="${designUrl(PAINTED[itemId])}" x="-6" y="-6" width="112" height="112"/>`;
  const { name, colour } = parseItem(itemId);
  return icon(name, colour ? { colour: COLOURS[colour] } : {});
}
