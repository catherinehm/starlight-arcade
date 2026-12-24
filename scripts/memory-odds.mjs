// How winnable is each Memory level? node scripts/memory-odds.mjs
// A player remembers each card seen with chance `memory` (1 = never forgets).
const LEVELS = [[3, 6], [4, 7], [6, 8], [8, 9], [10, 10], [12, 11], [15, 12], [18, 13], [21, 14], [25, 15], [40, 30]];
function misses(pairs, memory) {
  const deck = Array.from({ length: pairs * 2 }, (_, i) => i >> 1).sort(() => Math.random() - 0.5);
  const known = new Map(), left = new Set(deck.keys());
  const see = (i) => Math.random() < memory && known.set(i, deck[i]);
  const mate = (i) => [...known].find(([j, art]) => j !== i && left.has(j) && art === deck[i])?.[0];
  let miss = 0;
  while (left.size) {
    let a = [...left].find((i) => known.has(i) && mate(i) !== undefined);
    a ??= [...left].find((i) => !known.has(i)) ?? [...left][0];
    let b = mate(a);
    if (b === undefined) b = [...left].find((i) => i !== a && !known.has(i)) ?? [...left].find((i) => i !== a);
    if (deck[a] === deck[b]) left.delete(a), left.delete(b);
    else miss++, see(a), see(b);
  }
  return miss;
}
for (const [i, [pairs, allowed]] of LEVELS.entries()) {
  const odds = [1, 0.8].map((m) => { let won = 0; for (let n = 0; n < 1500; n++) won += misses(pairs, m) < allowed; return `${Math.round(won / 15)}%`; });
  console.log(`Level ${i + 1}: allowed ${allowed}, perfect memory wins ${odds[0]}, remembers 80% wins ${odds[1]}`);
}
