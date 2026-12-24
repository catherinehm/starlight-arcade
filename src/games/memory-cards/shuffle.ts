import { type Rng, shuffled } from "../../shared/random";

export interface PlacedCard {
  key: number;
  artId: string;
}
/** Two of every picture, in a fresh random order. */
export function dealCards(cardSet: readonly string[], rng: Rng = Math.random): PlacedCard[] {
  return shuffled([...cardSet, ...cardSet], rng).map((artId, key) => ({ key, artId }));
}
