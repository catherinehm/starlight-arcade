import { describe, expect, it } from "vitest";
import { characterMarkup, freshLook } from "./character";
import { ACCESSORIES, accessoryById, MOST_WORN, putOn, type Worn } from "./data/accessories";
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
  it("never uses live filters or masks, which made iPhones run out of memory", () => {
    for (const style of HAIRSTYLES) {
      const look = { ...freshLook("sora"), hairstyleId: style.id, accessories: ACCESSORIES.map((a) => ({ id: a.id, x: 0, y: 0, scale: 1, rotation: 0 })), makeup: { eyes: { eyeshadowColour: "violet", shimmer: true, linerStyle: "sparkle" as const, sparkleAccents: true }, cheeks: { blushColour: "rose", shimmer: true, cheekStickers: [] }, lips: { finish: "gloss" as const, colour: "coral", sparkle: true } } };
      expect(characterMarkup(look, "u")).not.toMatch(/<filter|<mask|<feGaussian|filter=/);
    }
  });
  it("has plenty of different hairstyles and accessories", () => {
    expect(new Set(HAIRSTYLES.map((h) => h.id)).size).toBeGreaterThanOrEqual(20);
    expect(new Set(ACCESSORIES.map((a) => a.id)).size).toBeGreaterThanOrEqual(24);
  });
  it("wears many clips but only one hat and one pair of glasses", () => {
    const kinds = (worn: Worn[]) => worn.map((w) => accessoryById(w.id)?.kind);
    let worn: Worn[] = [];
    for (const id of ["crown", "bow", "tiara", "bow", "heart-glasses", "star-glasses"]) worn = putOn(worn, id);
    expect(kinds(worn).sort()).toEqual(["clips", "clips", "glasses", "hats"]);
    expect(worn[0].x === worn[1].x && worn[0].y === worn[1].y).toBe(false);
    for (let i = 0; i < 30; i++) worn = putOn(worn, "star");
    expect(worn).toHaveLength(MOST_WORN);
  });
  it("draws looks saved before accessories existed", () => {
    const { accessories: _none, ...old } = freshLook("hana");
    expect(characterMarkup(old, "u")).toContain("data-zone");
  });
});
