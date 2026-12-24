import { describe, expect, it } from "vitest";
import { characterMarkup, freshLook } from "./character";
import { FACES } from "./data/faces";
import { HAIR_COLOURS, HAIR_PALETTE_MIN, hairHex } from "./data/hairColours";
import { HAIR_ZONES, HAIRSTYLES } from "./data/hairstyles";

const zones = (markup: string) => Object.fromEntries(HAIR_ZONES.map((z) => [z, [...markup.matchAll(new RegExp(`<g data-zone="${z}"[\\s\\S]*?(?=<g data-zone|$)`, "g"))].map((m) => m[0].split("</g><g stroke=")[0]).join("")]));

describe("hair and makeup", () => {
  it("has 30+ hair colours across the five families", () => {
    expect(HAIR_COLOURS.length).toBeGreaterThanOrEqual(HAIR_PALETTE_MIN);
    expect(new Set(HAIR_COLOURS.map((c) => c.hex)).size).toBe(HAIR_COLOURS.length);
    for (const family of ["light", "dark", "bold", "neon", "pastel"]) expect(HAIR_COLOURS.some((c) => c.family === family)).toBe(true);
  });
  it("has the named hairstyles and several faces", () => {
    expect(HAIRSTYLES.map((h) => h.id)).toEqual(expect.arrayContaining(["space-buns", "twin-tails", "layered-bob", "long-waves", "braided-crown", "high-ponytail", "side-swept"]));
    expect(FACES.length).toBeGreaterThanOrEqual(4);
  });
  it("colours one section at a time in every hairstyle", () => {
    for (const style of HAIRSTYLES) {
      const plain = { ...freshLook("hana"), hairstyleId: style.id };
      const before = zones(characterMarkup(plain, "u"));
      for (const zone of HAIR_ZONES) {
        const after = zones(characterMarkup({ ...plain, hairZones: { ...plain.hairZones, [zone]: "neon-cyan" } }, "u"));
        expect(after[zone], `${style.id} ${zone}`).toContain(hairHex("neon-cyan"));
        for (const other of HAIR_ZONES) if (other !== zone) expect(after[other], `${style.id} ${other}`).not.toContain(hairHex("neon-cyan"));
        expect(before[zone]).not.toContain(hairHex("neon-cyan"));
      }
    }
  });
});
