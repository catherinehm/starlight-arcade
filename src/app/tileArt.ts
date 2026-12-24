import type { GameId } from "../shared/types.ts";
import { icon, type IconName, type IconOptions } from "../shared/art/icons.ts";
import { circle, group, heartPath, INK, line, path, rect, twinklePath } from "../shared/art/svg.ts";

const at = (name: IconName, x: number, y: number, size: number, o: IconOptions = {}, turn = 0) => group(`translate(${x} ${y}) rotate(${turn}) scale(${size / 100}) translate(-50 -50)`, icon(name, o));
const g = (body: string, w = 3) => `<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const twinkles = (points: number[][], colour = "#fff") => points.map(([x, y, r]) => path(twinklePath(x, y, r), colour)).join("");
const SKIN = "#FBD9C0";

const card = (x: number, y: number, turn: number, body: string, fill = "#FFF8EE") => group(`translate(${x} ${y}) rotate(${turn})`, g(rect(-30, -40, 60, 80, 12, fill)) + body);

const finger = (x: number, y: number, turn: number, nail: string, length = 62) =>
  group(`translate(${x} ${y}) rotate(${turn})`, g(rect(-13, -length, 26, length + 20, 13, SKIN) + path(`M-9 ${-length + 22}V${-length - 4}Q0 ${-length - 18} 9 ${-length - 4}V${-length + 22}Q0 ${-length + 28} -9 ${-length + 22}Z`, nail, 'stroke-width="2.5"')));

const equation = (text: string, x: number, y: number, size: number, fill: string) =>
  `<text x="${x}" y="${y}" font-family="Fredoka, sans-serif" font-weight="700" font-size="${size}" text-anchor="middle" fill="${fill}" stroke="${INK}" stroke-width="7" paint-order="stroke" stroke-linejoin="round">${text}</text>`;

/** Home Screen pictures, each in a 0 0 200 150 box. */
export const TILE_ART: Record<GameId, string> = {
  "memory-cards":
    card(52, 80, -12, group("scale(0.5) translate(-50 -50)", icon("dumpling", { colour: "#F6B8CC" }))) +
    card(148, 80, 12, group("scale(0.5) translate(-50 -50)", icon("dumpling", { colour: "#F6B8CC" }))) +
    card(100, 72, 0, path(heartPath(0, 0, 18), "#fff") + twinkles([[-16, -26, 7], [17, 26, 7]]), "#9C86D9"),
  "nail-salon":
    twinkles([[24, 34, 12], [176, 96, 12], [168, 26, 8]]) +
    finger(66, 84, -20, "#F07FA8", 48) + finger(88, 74, -6, "#5FC9C3", 56) + finger(112, 74, 6, "#FFD66B", 54) + finger(134, 86, 20, "#9C86D9", 42) + finger(54, 120, -62, "#EE6B7B", 40) +
    g(path("M54 90Q56 72 78 74H122Q144 74 146 92Q148 130 130 152H70Q52 126 54 90Z", SKIN)) +
    rect(58, 76, 84, 30, 10, SKIN) +
    at("polish", 172, 122, 46, { colour: "#5FC9C3" }, 10),
  "hair-makeup":
    g(path("M58 70C50 10 150 10 142 70Q156 120 150 150H50Q44 120 58 70Z", "#5FC9C3") + path("M66 66C66 116 88 124 100 124S134 116 134 66C134 40 66 40 66 66Z", SKIN)) +
    g(path("M62 74C60 28 90 26 100 26S140 28 138 74Q128 66 124 52Q112 62 100 52Q88 64 76 52Q72 66 62 74Z", "#5FC9C3") + path("M60 70Q48 100 58 142Q70 128 66 88Z", "#F07FA8") + path("M140 70Q152 100 142 142Q130 128 134 88Z", "#C3B6EE")) +
    group("translate(100 86)", circle(-15, 0, 7.5, INK) + circle(15, 0, 7.5, INK) + circle(-12.5, -3, 3, "#fff") + circle(17.5, -3, 3, "#fff") + circle(-17, 3, 1.6, "#fff") + circle(13, 3, 1.6, "#fff") + line("M-24 -7L-20 -5M24 -7L20 -5", INK, 3, 'stroke-linecap="round"') + `<ellipse cx="-24" cy="13" rx="6" ry="4" fill="#F59AB5"/><ellipse cx="24" cy="13" rx="6" ry="4" fill="#F59AB5"/>` + path("M-5 18Q0 26 5 18Q0 16 -5 18Z", "#EE6B7B", `stroke="${INK}" stroke-width="2"`)) +
    at("makeupbrush", 172, 104, 62) + at("bow", 132, 34, 36),
  "paint-by-numbers":
    g(rect(24, 16, 112, 112, 12, "#FFF8EE")) + at("unicorn", 80, 72, 92, { colour: "#F6B8CC" }) +
    [["1", "#5FC9C3", 164, 34], ["2", "#F07FA8", 164, 74], ["3", "#FFD66B", 164, 114]].map(([n, col, x, y]) => g(circle(Number(x), Number(y), 17, String(col))) + `<text x="${x}" y="${Number(y) + 7}" font-family="Fredoka, sans-serif" font-weight="700" font-size="20" text-anchor="middle" fill="${INK}">${n}</text>`).join(""),
  "unicorn-flying":
    at("rainbow", 126, 82, 130) + at("cloud", 168, 34, 46) +
    g(path("M92 72Q112 24 146 30Q138 40 142 48Q130 50 130 60Q116 60 112 76Z", "#fff")) + at("unicorn", 74, 78, 92, { colour: "#C3B6EE", mood: "joy" }) + twinkles([[28, 26, 11], [30, 126, 9], [110, 132, 8]], "#FFD66B"),
  maths:
    g(path("M36 112C6 112 6 70 36 70C32 34 76 24 92 46C116 24 156 38 154 68C188 66 190 112 158 112Z", "#fff")) +
    equation("2+3", 96, 98, 44, "#5FC9C3") + equation("×", 34, 44, 40, "#F6B8CC") + equation("÷", 172, 48, 40, "#FFD66B") + at("unicorn", 166, 118, 52, { mood: "joy" }),
  "find-game":
    at("dumpling", 46, 104, 60, { mood: "joy" }) + at("cupcake", 154, 106, 56) + at("polish", 32, 42, 44) + at("butterfly", 166, 40, 46) + at("strawberry", 100, 126, 36) +
    g(path("M118 88L146 124", "none", 'stroke-width="17"') + path("M118 88L146 124", "none", 'stroke="#9C86D9" stroke-width="10"') + circle(96, 62, 36, "#E4F8FF", 'stroke-width="9"') + circle(96, 62, 36, "none", 'stroke="#9C86D9" stroke-width="5"')) + group("translate(96 62) scale(0.44) translate(-50 -50)", icon("star")),
};
