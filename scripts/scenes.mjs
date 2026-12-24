// Writes the 20 Find Game scenes: node scripts/scenes.mjs
import { readdirSync, rmSync, writeFileSync } from "node:fs";
import { ICON_NAMES } from "../src/shared/art/icons.ts";
import { seeded } from "../src/shared/random.ts";
import { BACKGROUNDS, LAYOUTS, SCENE_HEIGHT, SCENE_WIDTH } from "../src/games/find-game/backgrounds.ts";

const OUT = "src/games/find-game/data/scenes";
// id | theme | stage 1 targets | bonus pool | clutter
const SCENES = `
nail-salon|Nail Salon|polish-pink 5, nailfile 5|ring, gem, perfume, flower|polish-purple polish-teal polish-yellow polish-white lipstick-orange mirror comb scissors makeupbrush bow-teal star heart-purple handbag-teal bottle teacup sparkle macaron candy lipstick-purple hairbrush butterfly ribbon tulip
dumpling-kitchen|Squishy Dumplings|dumpling-pink 5, teacup 4|sushi, lantern, panda, leaf|dumpling-white dumpling-teal dumpling-purple dumpling-yellow cookie toast milk-blue mushroom donut boba-purple macaron-teal cupcake heart-red star strawberry pancakes spoon cherry popcorn butter bow-teal candy-purple
butter-kitchen|Squishy Butter|butter 5, toast 4|teddy, key, bee, crown|butter-pink butter-teal butter-purple cookie pancakes milk cupcake donut-pink macaron-purple teacup-teal strawberry cherry cake icecream dumpling-white star heart mushroom bow-purple flower candy-teal
unicorn-meadow|Unicorns|unicorn-purple 5, crown 4|key, wand, umbrella, clapper|unicorn-pink unicorn-teal unicorn-yellow rainbow star heart butterfly cloud flower tulip gem-teal moon sparkle bunny bow-teal ladybird bee mushroom strawberry snowflake balloon-pink lollipop ring
movie-set|Movie Night|clapper 4, ticket-yellow 5|crown, rocket, teddy, cat|popcorn ticket-teal ticket-purple boba sunglasses camera star-pink headphones music hat heart handbag-teal candy donut icecream milk lollipop-purple balloon-green pencil gem moon shoe-teal book-blue
hair-salon|Hair Salon|hairdryer-pink 4, comb-teal 5|scissors, tulip, sunglasses, cat|hairdryer-purple hairdryer-yellow comb-pink comb-yellow hairbrush-purple hairbrush-teal mirror perfume bow-pink bow-purple polish-orange lipstick star heart ring gem flower teacup handbag-yellow necklace makeupbrush hat
fashion-store|Fashion Store|dress-pink 5, shoe-purple 5|crown, umbrella, camera, teddy|dress-teal dress-yellow dress-purple shoe-pink shoe-teal tshirt-blue tshirt-yellow handbag-pink handbag-green hat sunglasses ring necklace sock-orange bow-teal gem star-purple mirror perfume heart ticket scissors
candy-shop|Candy Shop|lollipop-pink 5, candy-teal 5|key, chick, balloon, book|lollipop-teal lollipop-yellow lollipop-purple candy-pink candy-yellow candy-purple donut macaron-green cupcake icecream cookie star heart cherry strawberry popcorn cake bow-blue gift-purple rainbow
bakery|Bakery|cupcake-pink 5, macaron-purple 5|whisk, bee, crown, clapper|cupcake-teal cupcake-yellow macaron-pink macaron-green macaron-yellow donut cookie cake toast butter milk teacup pancakes strawberry cherry heart star bow flower-purple popcorn icecream-green
beach|Beach Day|shell-pink 5, starfish 5|key, crown, camera, cat|shell-purple shell-teal shell-yellow fish-blue fish-green sunglasses umbrella-teal icecream hat pearl octopus whale sun kite-green boba shoe-teal heart strawberry balloon-purple star-teal donut
under-the-sea|Under the Sea|fish-orange 5, pearl 4|key, crown, teddy, ring|fish-pink fish-teal fish-purple shell-pink shell-yellow starfish-purple starfish octopus-pink octopus whale penguin gem-teal heart star raindrop leaf sparkle mirror necklace flower music
cat-cafe|Cat Cafe|cat-white 4, milk 5|fish, key, ladybird, crown|cat-orange cat-purple cat-teal teacup-pink teacup-green cookie donut macaron cupcake fox-purple bunny heart star sock book-pink cake toast flower boba-yellow sun teddy pancakes music
space-party|Space Party|rocket-red 4, planet-purple 5|key, cat, bow, teacup|rocket-teal rocket-yellow planet-teal planet-orange ufo ufo-pink star moon sparkle gem-blue balloon-green sun cloud popcorn headphones penguin candy lantern donut-purple camera snowflake
sleepover|Sleepover|teddy 5, sock-pink 5|key, wand, camera, ticket|teddy-purple teddy-teal sock-teal sock-yellow sock-purple book-blue book-pink moon star popcorn cookie milk cat bunny pencil heart-purple bow headphones polish-green mirror lantern boba macaron candy
fairy-garden|Fairy Garden|tulip-pink 5, ladybird 5|wand, crown, key, teacup|tulip-purple tulip-yellow flower-teal flower-purple mushroom mushroom-purple butterfly butterfly-yellow bee leaf cactus bunny chick fox strawberry raindrop sun heart-purple snowflake star kite-blue cherry
boba-cafe|Boba Cafe|boba-purple 5, donut-pink 5|panda, key, flower, camera|boba-teal boba-yellow boba-orange donut-teal donut-yellow cookie macaron icecream milk teacup-yellow cupcake-teal strawberry cherry star heart book-green popcorn sushi toast dumpling-white music candy-green
magic-school|Magic School|wand 5, key-yellow 4|crown, unicorn, ufo, gift|book-purple book-teal book-red pencil hat-purple star-pink moon lantern gem-teal gem-pink cat-purple butterfly-teal sparkle mushroom perfume-purple scissors mirror planet key-teal key-pink candle cloud raindrop
music-studio|Music Studio|headphones-pink 4, music-purple 5|crown, teddy, key, cactus|headphones-teal headphones-yellow music-teal music-yellow music-orange star heart camera sunglasses pencil book-blue boba bow-green ticket balloon-teal lantern hat gem popcorn shoe-teal cat donut
birthday-party|Birthday Party|gift-pink 4, balloon-teal 4, candle 0, cherry 4|crown, camera, teddy, key|gift-teal gift-yellow gift-purple balloon-pink balloon-yellow balloon-purple cupcake cake candy lollipop donut star heart-purple icecream popcorn strawberry bow-blue music hat cookie rainbow macaron
makeup-studio|Makeup Studio|lipstick-red 4, makeupbrush 4, perfume-teal 4|crown, camera, cat, umbrella|lipstick-purple lipstick-orange perfume-pink perfume-yellow polish-blue polish-pink polish-green mirror hairbrush comb-purple bow-teal ring gem necklace heart star flower-purple handbag-green hairdryer-yellow sunglasses tulip nailfile
`;
const known = (id) => ICON_NAMES.includes(id.split("-")[0]);

function slotsFor(layout, rng) {
  const { ledges, table, floor } = LAYOUTS[layout];
  const slots = [];
  const jitter = (n) => (rng() * 2 - 1) * n;
  const add = (x, y) => {
    x = Math.round(x);
    y = Math.round(y);
    // Keep clear of the Home button and the edges.
    if (x < 34 || x > SCENE_WIDTH - 34 || y < 36 || y > SCENE_HEIGHT - 34 || (x < 122 && y < 122)) return;
    slots.push({ x, y });
  };
  const row = ({ x, w, y }, step, dy) => {
    const n = Math.floor((w - 40) / step);
    for (let i = 0; i <= n; i++) add(x + 22 + (i * (w - 44)) / n + jitter(7), y + dy + jitter(5));
  };
  for (const l of ledges) {
    row(l, 47, -27);
    row({ ...l, x: l.x + 40, w: l.w - 80 }, 92, -58);
  }
  row(table, 46, -24);
  row({ ...table, x: table.x + 24, w: table.w - 48 }, 58, -56);
  for (let y = floor + 44, r = 0; y < SCENE_HEIGHT - 20; y += 43, r++) for (let x = 40 + (r % 2) * 27; x < SCENE_WIDTH - 30; x += 54) add(x + jitter(11), y + jitter(9));
  return slots;
}
/** Tables, desks and floor of the painted nail salon, in the painting's own 1152-wide space. */
function salonSlots(rng) {
  const slots = [];
  const patch = (x0, x1, y0, y1, dx, dy) => {
    for (let y = y0, r = 0; y <= y1; y += dy, r++) for (let x = x0 + (r % 2) * dx * 0.5; x <= x1; x += dx) slots.push({ x: Math.round((x + (rng() * 2 - 1) * 5) * 0.9375), y: Math.round((y + (rng() * 2 - 1) * 4) * 0.9375) });
  };
  patch(30, 340, 462, 500, 44, 38); // left table
  patch(812, 1120, 446, 486, 44, 40); // round table
  patch(250, 400, 362, 362, 46, 40); // back desk
  patch(560, 1050, 338, 338, 43, 40);
  patch(392, 770, 496, 630, 43, 33); // carpet
  patch(40, 372, 588, 630, 42, 40);
  patch(806, 1000, 566, 632, 45, 33);
  return slots;
}
const parse = (list) => list.split(",").map((t) => t.trim().split(" ")).map(([itemId, count = "1"]) => ({ itemId, icon: itemId.split("-")[0], count: Number(count) })).filter((t) => t.count > 0 && known(t.itemId));

for (const file of readdirSync(OUT)) rmSync(`${OUT}/${file}`);
SCENES.trim().split("\n").forEach((row, i) => {
  const [id, theme, targets, bonus, clutter] = row.split("|");
  const painted = id === "nail-salon";
  const scene = { id, theme, background: id, ...(painted && { itemScale: 0.72 }), anchorSlots: painted ? salonSlots(seeded(100)) : slotsFor(BACKGROUNDS[id].layout, seeded(100 + i)), clutterItemIds: clutter.split(" ").filter(known), stage1Targets: parse(targets), bonusPool: parse(bonus) };
  writeFileSync(`${OUT}/${String(i + 1).padStart(2, "0")}-${id}.json`, `${JSON.stringify(scene)}\n`);
  console.log(id, scene.anchorSlots.length, "slots,", scene.clutterItemIds.length, "clutter kinds,", scene.bonusPool.length, "bonus");
});
