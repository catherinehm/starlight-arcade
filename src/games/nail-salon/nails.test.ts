import { describe, expect, it } from "vitest";
import { ICON_NAMES } from "../../shared/art/icons";
import { NAIL_COLOURS, NAIL_PALETTE_MIN, nailHex } from "./data/colours";
import { NAIL_PATTERNS, NAIL_PATTERNS_MIN } from "./data/patterns";
import { NAIL_STICKERS, NAIL_STICKERS_MIN } from "./data/stickers";
import { HAND_MARKUP, NAIL_PATHS, NAIL_SHAPES, nailMarkup, plainNail } from "./hand";

const unique = (ids: string[]) => new Set(ids).size === ids.length;

describe("nail salon libraries", () => {
  it("has 30+ colours across every family, including the named ones", () => {
    const ids = NAIL_COLOURS.map((c) => c.id);
    expect(ids.length).toBeGreaterThanOrEqual(NAIL_PALETTE_MIN);
    expect(unique(ids) && unique(NAIL_COLOURS.map((c) => c.hex))).toBe(true);
    expect(ids).toEqual(expect.arrayContaining(["jet-black", "midnight-navy", "emerald", "ruby-red", "electric-magenta", "neon-cyan", "gold", "silver", "deep-plum", "warm-coral"]));
    for (const family of ["pastel", "light", "dark", "bold", "neon", "metallic"]) expect(NAIL_COLOURS.some((c) => c.family === family)).toBe(true);
    expect(NAIL_COLOURS.some((c) => c.glitter)).toBe(true);
  });
  it("has 15+ patterns that all use the chosen colours", () => {
    const ids = NAIL_PATTERNS.map((p) => p.id);
    expect(ids.length).toBeGreaterThanOrEqual(NAIL_PATTERNS_MIN);
    expect(unique(ids)).toBe(true);
    for (const p of NAIL_PATTERNS) {
      p.defaults.forEach((d) => expect(NAIL_COLOURS.some((c) => c.id === d)).toBe(true));
      const colours = ["#010203", "#040506", "#070809"].slice(0, p.defaults.length);
      const drawn = p.draw(colours, "x");
      for (const c of colours) expect(drawn, p.id).toContain(c);
    }
  });
  it("has 30+ stickers including the required ones", () => {
    const ids = NAIL_STICKERS.map((s) => s.id);
    expect(ids.length).toBeGreaterThanOrEqual(NAIL_STICKERS_MIN);
    expect(unique(ids)).toBe(true);
    expect(ids).toEqual(expect.arrayContaining(["rainbow", "dumpling", "unicorn", "star", "bow", "heart", "crown", "gem", "butterfly", "cloud", "sparkle"]));
    expect(ICON_NAMES.length).toBeGreaterThan(80);
  });
});

describe("hand", () => {
  it("is plain: only skin and outline, no face or markings", () => {
    const fills = new Set([...HAND_MARKUP.matchAll(/fill="([^"]+)"/g)].map((m) => m[1]));
    expect(fills).toEqual(new Set(["#3E4A6B", "#FBD9C0"]));
    expect(HAND_MARKUP).not.toContain("circle");
  });
  it("draws five different nail shapes in the chosen polish", () => {
    expect(unique(NAIL_SHAPES.map((s) => NAIL_PATHS[s]))).toBe(true);
    expect(nailMarkup({ ...plainNail(), baseColour: "ruby-red" }, "u")).toContain(nailHex("ruby-red"));
  });
});
