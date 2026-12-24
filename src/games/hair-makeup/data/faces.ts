export type EyeShape = "round" | "cat" | "soft" | "sparkly" | "cool" | "sweet";
export interface CharacterFace {
  id: string;
  label: string;
  skinTone: string;
  eyeShape: EyeShape;
  eyeColour: string;
  /** Hair the character starts with. */
  hairColour: string;
  hairstyleId: string;
  top: string;
}
export const FACES: CharacterFace[] = [
  { id: "hana", label: "Hana", skinTone: "#FCE0CC", eyeShape: "round", eyeColour: "#8650DB", hairColour: "chestnut", hairstyleId: "long-waves", top: "#5FC9C3" },
  { id: "yuki", label: "Yuki", skinTone: "#FFEBDD", eyeShape: "cool", eyeColour: "#3E8FE0", hairColour: "silver", hairstyleId: "layered-bob", top: "#9C86D9" },
  { id: "sora", label: "Sora", skinTone: "#E8B48C", eyeShape: "cat", eyeColour: "#1F9E77", hairColour: "jet-black", hairstyleId: "high-ponytail", top: "#F6B8CC" },
  { id: "amara", label: "Amara", skinTone: "#A9704B", eyeShape: "sparkly", eyeColour: "#8A4B22", hairColour: "espresso", hairstyleId: "curly-cloud", top: "#FFD66B" },
  { id: "mika", label: "Mika", skinTone: "#F6CFAE", eyeShape: "sweet", eyeColour: "#E0568F", hairColour: "honey-blonde", hairstyleId: "twin-tails", top: "#9FD3F2" },
  { id: "zuri", label: "Zuri", skinTone: "#7E4F35", eyeShape: "soft", eyeColour: "#5A3A8F", hairColour: "jet-black", hairstyleId: "space-buns", top: "#8FE3DC" },
];
export const faceById = (id: string) => FACES.find((f) => f.id === id) ?? FACES[0];
