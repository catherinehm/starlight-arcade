// Turns the drawings into numbered regions: node scripts/pictures.mjs
// Name pictures to rebuild only those: node scripts/pictures.mjs unicorn-meadow. "thumbs" remakes just the small pictures.
// Every shape is cut by the shapes on top of it, so regions never overlap and each one is a real, tappable area.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import pc from "polygon-clipping";
import polylabel from "polylabel";
import { BLANKS, PICTURES } from "./pictures.art.mjs";

const OUT = "src/games/paint-by-numbers/data/pictures";
const THUMBS = "public/assets/games/paint-by-numbers";
const W = 480, H = 360, MIN_RADIUS = 4.2, MAX_COLOURS = 18;
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage();

/** In the browser: flatten every element to points in picture space, in drawing order. */
const flatten = (markup) =>
  page.evaluate((body) => {
    document.body.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">${body}</svg>`;
    const svg = document.querySelector("svg");
    const out = [];
    for (const el of svg.querySelectorAll("path,circle,ellipse,rect")) {
      const style = getComputedStyle(el);
      const m = svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
      const scale = Math.sqrt(Math.abs(m.a * m.d - m.b * m.c));
      const parts = el.tagName === "path" ? el.getAttribute("d").split(/(?=M)/) : [null];
      const rings = parts.map((d) => {
        let node = el;
        if (d !== null) {
          node = document.createElementNS(svg.namespaceURI, "path");
          node.setAttribute("d", d);
          svg.append(node);
        }
        const length = node.getTotalLength();
        const n = Math.max(8, Math.min(400, Math.ceil((length * scale) / 1.5)));
        const points = Array.from({ length: n + 1 }, (_, i) => {
          const q = node.getPointAtLength((length * i) / n).matrixTransform(m);
          return [q.x, q.y];
        });
        if (d !== null) node.remove();
        return points;
      });
      out.push({ rings, fill: el.getAttribute("fill"), stroke: style.stroke === "none" ? null : el.closest("[stroke]")?.getAttribute("stroke"), width: parseFloat(style.strokeWidth) * scale, opacity: Number(el.getAttribute("opacity") ?? 1), split: el.dataset.split, fills: el.dataset.fills?.split(","), auto: Boolean(el.closest("[data-auto]")), solid: Boolean(el.dataset.solid) });
    }
    return out;
  }, markup);

const round = (n) => Math.round(n * 10) / 10;
function simplify(points, eps) {
  if (points.length < 3) return points;
  const [a, b] = [points[0], points[points.length - 1]];
  let far = 0, at = 0;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i];
    const d = len < 1e-6 ? Math.hypot(x - a[0], y - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - y) - (a[0] - x) * (b[1] - a[1])) / len;
    if (d > far) [far, at] = [d, i];
  }
  if (far <= eps) return [a, b];
  return [...simplify(points.slice(0, at + 1), eps).slice(0, -1), ...simplify(points.slice(at), eps)];
}
const area = (ring) => Math.abs(ring.reduce((s, [x, y], i) => { const [u, v] = ring[(i + 1) % ring.length]; return s + x * v - u * y; }, 0)) / 2;
const toPath = (rings) => rings.map((ring) => `M${simplify(ring, 0.28).slice(0, -1).map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}Z`).join("");
const clean = (ring) => { const s = simplify(ring, 0.12).map(([x, y]) => [Math.round(x * 100) / 100, Math.round(y * 100) / 100]); const [f, l] = [s[0], s[s.length - 1]]; if (f[0] !== l[0] || f[1] !== l[1]) s.push([...f]); return s; };
const inside = ([x, y], poly) => { let hit = false; for (const ring of poly) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [a, b] = [ring[i], ring[j]]; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit; } return hit; };
const inMulti = (pt, multi) => multi.some((poly) => inside(pt, poly));
const hexMix = (a, b, t) => { const f = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); const [x, y] = [f(a), f(b)]; return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`; };
const full = (h) => (h.length === 4 ? `#${[...h.slice(1)].map((c) => c + c).join("")}` : h).toUpperCase();

/** Cells that cover a shape's box, as [polygon, fill] pairs. */
function cells(kind, fills, box) {
  const [type, a, b, c] = kind.split(":");
  const n = Number(a);
  const [x0, y0, x1, y1] = box;
  const out = [];
  const add = (points, i) => out.push([[[...points, points[0]]], fills[((i % fills.length) + fills.length) % fills.length]]);
  if (type === "rays") {
    const [cx, cy, R] = [Number(b), Number(c), 1600];
    const angles = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]].map(([x, y]) => Math.atan2(y - cy, x - cx));
    const within = cx > x0 && cx < x1 && cy > y0 && cy < y1;
    // The rays cover everything except the widest gap between the box's corners.
    let [lo, hi] = [0, Math.PI * 2];
    if (!within) {
      const sorted = [...angles].sort((t, u) => t - u);
      const gaps = sorted.map((t, i) => (i < 3 ? sorted[i + 1] : sorted[0] + Math.PI * 2) - t);
      const widest = gaps.indexOf(Math.max(...gaps));
      lo = sorted[(widest + 1) % 4];
      hi = lo + Math.PI * 2 - gaps[widest];
    }
    for (let i = 0; i < n; i++) { const [t, u] = [lo + ((hi - lo) * i) / n, lo + ((hi - lo) * (i + 1)) / n]; add([[cx, cy], [cx + R * Math.cos(t), cy + R * Math.sin(t)], [cx + R * Math.cos(u), cy + R * Math.sin(u)]], i); }
  } else if (type === "bands" || type === "bandsv") {
    const v = type === "bandsv";
    const [s, e, p, q] = v ? [x0, x1, y0, y1] : [y0, y1, x0, x1];
    const wave = (t, u) => t + Math.sin(u / 26 + t) * Math.min(7, (e - s) / n / 4);
    const edge = (t) => Array.from({ length: 41 }, (_, i) => p - 4 + ((q - p + 8) * i) / 40).map((u) => (v ? [wave(t, u), u] : [u, wave(t, u)]));
    for (let i = 0; i < n; i++) add([...edge(i ? s + ((e - s) * i) / n : s - 20), ...edge(i < n - 1 ? s + ((e - s) * (i + 1)) / n : e + 20).reverse()], i);
  } else if (type === "diamonds") {
    for (let r = -1, y = y0 - n; y < y1 + n; y += n / 2, r++) for (let x = x0 - n + ((r & 1) * n) / 2, k = 0; x < x1 + n; x += n, k++) add([[x, y], [x + n / 2, y - n / 2], [x + n, y], [x + n / 2, y + n / 2]], r + k * 2 + (k % 3));
  } else if (type === "bricks") {
    for (let r = 0, y = y0; y < y1; y += n * 0.7, r++) for (let x = x0 - ((r % 2) * n) / 2, k = 0; x < x1; x += n, k++) add([[x, y], [x + n, y], [x + n, y + n * 0.7], [x, y + n * 0.7]], r * 2 + k);
  } else if (type === "scales") {
    for (let r = Math.ceil((y1 - y0) / (n * 0.6)); r >= -1; r--) for (let k = -1, x = x0 - ((r & 1) * n) / 2; x < x1 + n; x += n, k++) out.push([[Array.from({ length: 21 }, (_, i) => { const t = (i / 20) * Math.PI * 2; return [x + n / 2 + (n / 1.75) * Math.cos(t), y0 + r * n * 0.6 + (n / 1.5) * Math.sin(t)]; })], fills[(((r + k * 2) % fills.length) + fills.length) % fills.length]]);
  }
  return { list: out, overlap: type === "scales" };
}
const boxOf = (rings) => { const pts = rings.flat(); return [Math.min(...pts.map((q) => q[0])), Math.min(...pts.map((q) => q[1])), Math.max(...pts.map((q) => q[0])), Math.max(...pts.map((q) => q[1]))]; };

const LINE = "#6D5C9A";
/** The finished picture, small, for the level cards. */
async function thumbnail(picture) {
  const hex = Object.fromEntries(picture.palette.map((q) => [q.number, q.hex]));
  const back = picture.bleed ? `<image href="data:image/webp;base64,${readFileSync("public/assets/design/plate-paint.webp", "base64")}" width="${W}" height="${H}"/>` : "";
  await page.setViewportSize({ width: 480, height: 360 });
  await page.evaluate((html) => { document.body.style.margin = 0; document.body.innerHTML = html; }, `<svg viewBox="0 0 ${W} ${H}" width="480" height="360" style="display:block;background:#fff">${back}${picture.under}${picture.regions.map((r) => `<path d="${r.path}" fill-rule="evenodd" fill="${hex[r.colourNumber] ?? "#fff"}" stroke="${LINE}" stroke-width="${picture.isBlankCanvas ? 2 : 0.8}"/>`).join("")}${picture.details}</svg>`);
  await page.waitForTimeout(picture.bleed ? 400 : 0);
  await page.screenshot({ path: `${THUMBS}/${picture.id}.jpg`, type: "jpeg", quality: 84 });
}

async function convert([id, title, theme, body, bleed], blank) {
  const shapes = await flatten(body);
  const frame = [[[0, 0], [W, 0], [W, H], [0, H], [0, 0]]];
  let layers = []; // drawing order: { poly, fill } | { line } | { dot }
  shapes.forEach((s, index) => {
    if (s.fill === "none") return s.stroke && layers.push({ line: s.rings, stroke: s.stroke, width: s.width, opacity: s.opacity });
    const rings = s.rings.map(clean).filter((q) => q.length > 3);
    if (!rings.length) return;
    const size = rings.reduce((sum, q) => sum + area(q), 0);
    const tiny = polylabel([rings.reduce((a, b) => (area(b) > area(a) ? b : a))], 0.5).distance < MIN_RADIUS;
    if (tiny || s.opacity < 1 || s.solid || !s.stroke && size < 260) return layers.push({ dot: s.rings, fill: full(s.fill), opacity: s.opacity, stroke: s.stroke, width: s.width });
    let poly;
    try { poly = pc.intersection(pc.union(...rings.map((q) => [q])), frame); } catch { return; }
    if (!poly.length) return;
    let { split, fills } = s;
    const box = boxOf(rings);
    if (blank) split = undefined;
    else if (!split && s.auto && size > 2600 && full(s.fill) !== "#3E4A6B") {
      const f = full(s.fill);
      const light = parseInt(f.slice(1, 3), 16) + parseInt(f.slice(3, 5), 16) + parseInt(f.slice(5, 7), 16) > 690;
      fills = light ? [f, hexMix(f, "#9FD3F2", 0.28), hexMix(f, "#C3B6EE", 0.34)] : [f, hexMix(f, "#FFFFFF", 0.3), hexMix(f, "#3E4A6B", 0.13)];
      const n = Math.max(3, Math.min(9, Math.round(size / 2600)));
      split = index % 2 ? `bands:${n}` : `rays:${n + 1}:${(box[0] + box[2]) / 2}:${box[1] - 30}`;
    }
    if (!split) return layers.push({ poly, fill: full(s.fill), stroked: s.stroke });
    const { list } = cells(split, fills, box);
    for (const [cell, fill] of list) {
      let piece;
      try { piece = pc.intersection(poly, cell); } catch { continue; }
      if (piece.length) layers.push({ poly: piece, fill: full(fill) });
    }
    layers.push({ line: s.rings, stroke: "#3E4A6B", width: s.stroke ? s.width : 0 });
  });

  // From the top down: keep only what is still visible.
  let cover = [];
  const regions = [], details = [], marks = [];
  for (const layer of layers.reverse()) {
    if (layer.poly) {
      let seen;
      // The clipper can trip on near-touching edges; a hair's nudge fixes it.
      for (let nudge = 0; nudge < 12 && !seen; nudge++) {
        const poly = layer.poly.map((q) => q.map((ring) => ring.map(([x, y]) => [Math.round(x * 50) / 50 + nudge * 0.013, Math.round(y * 50) / 50 + nudge * 0.017])));
        try {
          const visible = cover.length ? pc.difference(poly, cover) : poly;
          cover = cover.length ? pc.union(cover, poly) : poly;
          seen = visible;
        } catch { /* try again */ }
      }
      if (!seen) throw new Error(`${id}: could not cut a shape`);
      for (const poly of seen) {
        let spot = polylabel(poly, 0.4);
        // A full-screen picture keeps its numbers clear of the palette and the buttons.
        if (bleed) {
          const clear = pc.intersection(poly, [[[4, 4], [364, 4], [364, 278], [4, 278], [4, 4]]]).map((q) => polylabel(q, 0.4)).sort((a, b) => b.distance - a.distance)[0];
          if (clear) spot = clear;
        }
        if (spot.distance < 1.2) continue;
        regions.push({ poly, fill: layer.fill, spot });
      }
    } else if (layer.dot) {
      const box = boxOf(layer.dot);
      if (!inMulti([(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], cover)) marks.push(box), details.push(`<path d="${toPath(layer.dot.map((q) => [...q, q[0]]))}" fill="${layer.fill}"${layer.opacity < 1 ? ` opacity="${layer.opacity}"` : ""}${layer.stroke ? ` stroke="${layer.stroke}" stroke-width="${round(layer.width)}"` : ""}/>`);
    } else if (layer.width > 0) {
      let d = "";
      for (const ring of layer.line) {
        let run = [];
        const flush = () => { if (run.length > 1) d += `M${simplify(run, 0.25).map(([x, y]) => `${round(x)} ${round(y)}`).join("L")}`; run = []; };
        for (const q of ring) inMulti(q, cover) ? flush() : run.push(q);
        flush();
      }
      if (d) details.push(`<path d="${d}" fill="none" stroke="${layer.stroke}" stroke-width="${round(layer.width)}"${layer.opacity < 1 ? ` opacity="${layer.opacity}"` : ""}/>`);
    }
  }
  regions.reverse();
  details.reverse();
  // Move numbers off eyes, mouths and cheeks where there is room beside them.
  for (const r of regions) {
    const hits = marks.filter(([x0, y0, x1, y1]) => inside([(x0 + x1) / 2, (y0 + y1) / 2], r.poly)).map(([x0, y0, x1, y1]) => [[[x0 - 1, y0 - 1], [x1 + 1, y0 - 1], [x1 + 1, y1 + 1], [x0 - 1, y1 + 1], [x0 - 1, y0 - 1]]]);
    if (!hits.length) continue;
    try {
      const best = pc.difference(r.poly, ...hits).map((q) => polylabel(q, 0.4)).sort((a, b) => b.distance - a.distance)[0];
      if (best?.distance >= 3.2) r.label = best;
    } catch { /* keep the middle */ }
  }

  // Slivers too small to tap are shown already painted.
  const big = regions.filter((r) => r.spot.distance >= MIN_RADIUS);
  const slivers = regions.filter((r) => r.spot.distance < MIN_RADIUS);
  // Merge near-identical colours until there are 18 or fewer.
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const gap = (a, b) => { const [x, y] = [rgb(a), rgb(b)]; return Math.hypot(...x.map((v, i) => v - y[i])); };
  const use = new Map();
  for (const r of big) use.set(r.fill, (use.get(r.fill) ?? 0) + 1);
  const alias = new Map([...use.keys()].map((c) => [c, c]));
  for (;;) {
    const live = [...use.keys()];
    let best = [Infinity];
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) { const d = gap(live[i], live[j]); if (d < best[0]) best = [d, live[i], live[j]]; }
    if (live.length <= 10 || (live.length <= MAX_COLOURS && best[0] >= 24)) break;
    const [keep, drop] = use.get(best[1]) >= use.get(best[2]) ? [best[1], best[2]] : [best[2], best[1]];
    use.set(keep, use.get(keep) + use.get(drop));
    use.delete(drop);
    for (const [k, v] of alias) if (v === drop) alias.set(k, keep);
  }
  const palette = [...use.keys()].map((hex, i) => ({ number: i + 1, hex }));
  const numberOf = new Map(palette.map((q) => [q.hex, q.number]));
  const picture = {
    id, title, theme, viewBox: `0 0 ${W} ${H}`, isBlankCanvas: blank, ...(bleed && { bleed: true }),
    palette: blank ? [] : palette,
    regions: big.map((r, i) => ({ id: i + 1, colourNumber: blank ? 0 : numberOf.get(alias.get(r.fill)), path: toPath(r.poly), label: ((q) => [round(q[0]), round(q[1]), round(q.distance)])(r.label ?? r.spot) })),
    under: slivers.map((r) => `<path d="${toPath(r.poly)}" fill="${blank ? "#fff" : r.fill}"/>`).join(""),
    details: details.join(""),
  };
  writeFileSync(`${OUT}/${id}.json`, JSON.stringify(picture));
  await thumbnail(picture);
  return { id, title, theme, blank, regions: big.length, colours: picture.palette.length, kb: Math.round(JSON.stringify(picture).length / 1024) };
}

if (process.argv[2] === "thumbs") {
  for (const file of readdirSync(OUT)) await thumbnail(JSON.parse(readFileSync(`${OUT}/${file}`, "utf8")));
  await browser.close();
  process.exit(0);
}
const only = process.argv.slice(2);
const wanted = (id) => !only.length || only.includes(id);
if (!only.length) rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
mkdirSync(THUMBS, { recursive: true });
const report = [];
for (const picture of PICTURES) if (wanted(picture[0])) report.push(await convert(picture, false));
for (const [id, title, body] of BLANKS) if (wanted(id)) report.push(await convert([id, title, "free paint", body], true));
await browser.close();
if (!only.length) writeFileSync(`${OUT}/../index.json`, JSON.stringify(report.map(({ id, title, theme, blank }) => ({ id, title, theme, blank })), null, 1));
console.table(report.map(({ theme: _t, title: _n, ...rest }) => rest));
