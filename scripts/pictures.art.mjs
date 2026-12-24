// The 25 numbered pictures and 8 blank canvases, composed in a 0 0 480 360 box.
import { icon } from "../src/shared/art/icons.ts";
import { pegasus } from "../src/shared/art/pegasus.ts";
import { circle as c, darken, ellipse as e, face, group, heartPath, INK, lighten, line, path as p, rect as r, starPath, twinklePath } from "../src/shared/art/svg.ts";

const T = "#5FC9C3", A = "#8FE3DC", S = "#9FD3F2", V = "#C3B6EE", P = "#9C86D9", B = "#F6B8CC", C = "#FFF8EE", Y = "#FFD66B", G = "#7ED6A5", HOT = "#F07FA8", RED = "#EE6B7B", BRN = "#B9835A", TAN = "#F0C48E", ORG = "#FFB26B", LEAF = "#6CC48F";
const g = (body, w = 3) => `<g stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
const at = (name, x, y, size, colour, mood, turn = 0) => group(`translate(${x} ${y}) rotate(${turn}) scale(${size / 100}) translate(-50 -50)`, icon(name, { colour, mood }));
const put = (body, x, y, s, turn = 0) => group(`translate(${x} ${y}) rotate(${turn}) scale(${s})`, body);
/** Cut a shape into coloured cells: rays, bands or diamonds, listed as fills. */
const split = (kind, fills, extra = "") => `data-split="${kind}" data-fills="${fills.join(",")}" ${extra}`;

// ---------- backgrounds ----------
const all = "M0 0H480V360H0Z";
const rays = (x, y, n, ...fills) => p(all, fills[0], split(`rays:${n}:${x}:${y}`, fills));
const bands = (n, ...fills) => p(all, fills[0], split(`bands:${n}`, fills));
const diamonds = (n, ...fills) => p(all, fills[0], split(`diamonds:${n}`, fills));
const hills = (y, a, b, k) => g(p(`M0 ${y}Q90 ${y - 60} 200 ${y - 6}T480 ${y - 26}V360H0Z`, a, split("rays:7:120:420", [a, lighten(a, 0.25)])) + p(`M0 ${y + 50}Q150 ${y - 14} 280 ${y + 40}T480 ${y + 24}V360H0Z`, b, split("rays:8:340:460", [b, lighten(b, 0.25), k ?? darken(b, 0.12)])));
const sea = (y, ...cols) => g(cols.map((col, i) => p(`M0 ${y + i * 34}q30 -18 60 0t60 0t60 0t60 0t60 0t60 0t60 0t60 0V360H0Z`, col, split("rays:6:240:-300", [col, lighten(col, 0.2)]))).join(""));
const stars = (...list) => g(list.map(([x, y, s, col = Y]) => p(starPath(x, y, s), col)).join(""), 2);
const twinkles = (...list) => g(list.map(([x, y, s, col = "#fff"]) => p(twinklePath(x, y, s), col)).join(""), 2);
const hearts = (...list) => g(list.map(([x, y, s, col = HOT]) => p(heartPath(x, y, s), col)).join(""), 2);
const flowers = (...list) => list.map(([x, y, s, col]) => at("flower", x, y, s, col)).join("");

// ---------- big subjects ----------
const bow = (x, y, s, col) => put(p("M0 0L-24 -15Q-30 0 -24 15Z", col, split("bands:2", [col, lighten(col)])) + p("M0 0L24 -15Q30 0 24 15Z", col, split("bands:2", [col, lighten(col)])) + c(0, 0, 7, darken(col)), x, y, s);
/** A character in a spotty party dress; heads come from the icon set. */
const dressed = (head, headColour, skin, dress, spot) =>
  g(
    p("M196 346L206 300H232V346Z", skin) + p("M284 346L274 300H248V346Z", skin) + e(208, 346, 22, 10, HOT) + e(272, 346, 22, 10, HOT) +
      p("M186 214Q150 226 132 200Q126 190 136 184Q160 200 194 188Z", skin) + p("M294 214Q330 226 348 200Q354 190 344 184Q320 200 286 188Z", skin) +
      p("M200 178H280L286 222Q340 262 346 312Q240 336 134 312Q140 262 194 222Z", dress, split("rays:9:240:120", [dress, lighten(dress, 0.3)])) +
      p("M134 312Q240 336 346 312L350 326Q240 352 130 326Z", lighten(dress, 0.6), split("rays:12:240:120", [lighten(dress, 0.65), spot])) +
      [[190, 262], [224, 280], [262, 268], [300, 284], [172, 296], [240, 244], [286, 246]].map(([x, y]) => c(x, y, 9, spot)).join("") +
      p("M192 214Q240 232 288 214V228Q240 246 192 228Z", Y),
  ) + at(head, 240, 112, 190, headColour, "joy");

const castle = () => {
  const tower = (x, y, w, h, wall, roof) => p(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, wall, split("bricks:22", [wall, lighten(wall, 0.35), darken(wall, 0.08)])) + p(`M${x - 8} ${y}L${x + w / 2} ${y - w * 1.15}L${x + w + 8} ${y}Z`, roof, split("rays:4:" + (x + w / 2) + ":" + (y - w * 1.15), [roof, lighten(roof, 0.3)])) + p(`M${x + w / 2} ${y - w * 1.15 - 24}L${x + w / 2 + 20} ${y - w * 1.15 - 15}L${x + w / 2} ${y - w * 1.15 - 6}Z`, HOT) + p(`M${x + w / 2 - 8} ${y + 44}V${y + 26}Q${x + w / 2} ${y + 12} ${x + w / 2 + 8} ${y + 26}V${y + 44}Z`, Y);
  return g(tower(120, 160, 52, 160, V, T) + tower(308, 160, 52, 160, V, T) + p("M150 220H330V326H150Z", B, split("bricks:26", [B, lighten(B, 0.4), "#EFA3BC"])) + p("M150 220V206H172V214H194V206H216V214H264V206H286V214H308V206H330V220Z", P) + tower(208, 130, 64, 116, "#DCEBFA", HOT) + p("M212 326V276Q240 242 268 276V326Z", BRN, split("rays:5:240:200", [BRN, TAN])) + p(heartPath(240, 224, 13), RED));
};
const mermaid = () =>
  g(
    p("M258 226C330 236 360 290 330 330C318 344 300 340 290 330C300 300 280 284 236 280Z", T, split("scales:20", [T, A, G])) + p("M318 330Q280 318 262 344Q290 356 318 344Q346 366 378 350Q366 322 330 322Z", P, split("rays:6:320:336", [P, V])) +
      p("M176 86C130 110 130 190 112 250Q132 246 140 262Q160 240 176 262Q206 240 200 180Z", ORG, split("bandsv:5", [ORG, "#FF9A6B", Y])) + p("M282 86C330 106 322 180 344 232Q322 232 316 248Q296 232 282 246Q258 220 262 170Z", ORG, split("bandsv:5", ["#FF9A6B", Y, ORG])) +
      p("M206 176H252Q268 206 260 240Q246 262 234 282Q206 268 200 236Q194 204 206 176Z", "#FBD9C0", split("bands:2", ["#FBD9C0", "#F5C6A8"])) + p("M204 190Q170 206 158 232L170 240Q186 220 208 214Z", "#FBD9C0") + p("M254 190Q288 200 304 178L296 168Q280 180 254 176Z", "#FBD9C0") +
      p("M200 196Q230 178 260 196Q262 218 246 220Q230 208 214 220Q196 218 200 196Z", V, split("rays:6:230:240", [V, B])) +
      e(230, 122, 50, 52, "#FBD9C0") + p("M178 124C170 50 290 50 282 124Q270 98 250 84Q222 108 178 124Z", ORG, split("rays:6:240:60", [ORG, Y, "#FF9A6B"])),
  ) + face(230, 128, 1.5, "joy") + at("starfish", 268, 76, 40, HOT) + at("shell", 300, 164, 44, B);
const airBalloon = () =>
  g(p("M240 18C140 18 120 120 172 184Q204 216 214 238H266Q276 216 308 184C360 120 340 18 240 18Z", HOT, split("rays:7:240:330", [HOT, Y, T, V])) + p("M146 128Q240 160 334 128L326 156Q240 184 154 156Z", C, split("rays:10:240:-200", [C, B])) + p("M206 284H274L266 330H214Z", TAN, split("bricks:15", [TAN, BRN, lighten(TAN)])) + p("M200 274H280V288H200Z", BRN) + line("M216 238L212 274M264 238L268 274")) + at("bear", 226, 262, 40, BRN) + at("bunny", 258, 262, 40);
const tallCake = () => {
  const tier = (x, y, w, h, col, icing) => p(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, col, split("bandsv:" + Math.round(w / 26), [col, lighten(col, 0.35)])) + p(`M${x - 6} ${y - 4}H${x + w + 6}V${y + 14}${Array.from({ length: Math.round(w / 24) }, () => `q${-(w + 12) / Math.round(w / 24) / 2} 26 ${-(w + 12) / Math.round(w / 24)} 0`).join("")}Z`, icing);
  return g(e(240, 326, 156, 20, V) + tier(120, 236, 240, 84, B, C) + tier(152, 160, 176, 76, A, "#fff") + tier(186, 92, 108, 68, V, B) + [[160, 290], [208, 296], [272, 296], [320, 290]].map(([x, y]) => p(heartPath(x, y, 12), RED)).join("") + [[180, 208], [220, 214], [262, 214], [302, 208]].map(([x, y]) => p(starPath(x, y, 12), Y)).join("") + [206, 240, 274].map((x, i) => r(x - 5, 56, 10, 34, 3, [T, HOT, P][i]) + p(`M${x} 32Q${x + 11} 48 ${x} 55Q${x - 11} 48 ${x} 32Z`, ORG)).join("")) + at("strawberry", 110, 230, 44) + at("cherry", 372, 230, 44);
};
const bigButterfly = () => {
  const wing = p("M234 170C190 40 60 20 50 100C44 160 120 196 232 186Z", P, split("rays:7:236:182", [P, V, B, "#7FB9EC"])) + p("M232 188C140 186 80 240 116 296C146 336 226 290 236 200Z", T, split("rays:6:236:186", [T, A, Y, G])) + c(104, 96, 20, Y) + c(104, 96, 10, HOT) + c(146, 260, 17, C) + c(146, 260, 8, P) + p(heartPath(172, 122, 15), HOT) + c(188, 230, 10, HOT);
  return g(wing + `<g transform="translate(480 0) scale(-1 1)">${wing}</g>` + p("M228 150Q240 138 252 150V270Q240 316 228 270Z", BRN, split("bands:5", [BRN, TAN])) + c(240, 134, 20, TAN) + line("M232 116Q220 84 196 80M248 116Q260 84 284 80", INK, 4) + c(194, 80, 6, HOT) + c(286, 80, 6, HOT)) + face(240, 134, 0.75);
};
const owl = () =>
  g(p("M150 120L146 60L200 86Q240 74 280 86L334 60L330 120C366 220 330 320 240 322S114 220 150 120Z", P, split("rays:8:240:90", [P, V])) + p("M176 210Q240 180 304 210Q316 300 240 312Q164 300 176 210Z", C, split("scales:20", [C, B, V])) + p("M144 176Q100 220 124 290Q160 280 172 220Z", T, split("bands:5", [T, A, S])) + p("M336 176Q380 220 356 290Q320 280 308 220Z", T, split("bands:5", [T, A, S])) + c(200, 146, 42, C, split("rays:9:200:146", [C, Y])) + c(280, 146, 42, C, split("rays:9:280:146", [C, Y])) + c(200, 146, 22, "#fff") + c(280, 146, 22, "#fff") + p("M228 172L240 200L252 172Q240 162 228 172Z", ORG) + r(110, 318, 260, 18, 9, BRN) + e(212, 320, 16, 10, ORG) + e(268, 320, 16, 10, ORG)) + c(202, 148, 13, INK) + c(278, 148, 13, INK) + c(206, 142, 4.5, "#fff") + c(282, 142, 4.5, "#fff");
const rainbowRoad = () => g([[190, RED], [164, ORG], [138, Y], [112, G], [86, S], [60, V]].map(([w, col]) => p(`M${240 - w} 300A${w} ${w} 0 0 1 ${240 + w} 300Z`, col, split("rays:7:240:300", [col, lighten(col, 0.25)]))).join("") + p("M206 300A34 34 0 0 1 274 300Z", "#fff"));
const steamer = () => g(e(240, 214, 160, 40, TAN) + p("M80 214V300Q240 356 400 300V214Q240 268 80 214Z", BRN, split("bandsv:12", [BRN, TAN, lighten(TAN, 0.4)])) + p("M80 236Q240 290 400 236V250Q240 304 80 250Z", ORG)) + at("dumpling", 160, 176, 104, B, "joy") + at("dumpling", 320, 176, 104, A, "wink") + at("dumpling", 240, 158, 120, Y, "happy");
const teaParty = () => g(e(240, 300, 200, 44, B) + e(240, 296, 176, 34, C)) + at("cupcake", 100, 236, 100, V) + at("teacup", 236, 228, 128, A, "joy") + at("macaron", 356, 262, 74, HOT) + at("macaron", 360, 214, 70, G) + at("cherry", 176, 292, 50);
const garland = (y, ...cols) => g(Array.from({ length: 9 }, (_, i) => p(`M${i * 54 - 2} ${y + 10 * Math.sin(i * 0.8)}l50 ${6 * Math.cos(i)}l-25 40Z`, cols[i % cols.length])).join(""), 2.5);

const auto = (body) => `<g data-auto="1">${body}</g>`;
/** The approved unicorn, drawn in the design's own 1152 x 864 space. Its painted background shows behind it. */
const meadowUnicorn = () => {
  const W = "#FFFFFF", mane = "#C79BE6", pink = "#EBA6DD", violet = "#A58BE3", teal = "#6FD3C7", hoof = "#9F7FD3", wing = "#C3A2EE", ear = "#D9BDF3";
  const s = (d, fill, w = 2.6) => p(d, fill, `stroke="#6D5C9A" stroke-width="${w}" stroke-linejoin="round"`);
  const bloom = (x, y, r, fill) => s(Array.from({ length: 5 }, (_, i) => { const t = (i * 72 - 90) * Math.PI / 180, u = t + 72 * Math.PI / 180, k = (q, m) => `${(x + Math.cos(q) * r * m).toFixed(1)} ${(y + Math.sin(q) * r * m).toFixed(1)}`; return `${i ? "" : "M" + k(t - 0.63, 0.62)}C${k(t - 0.55, 1.25)} ${k(t + 0.55, 1.25)} ${k(u - 0.63, 0.62)}`; }).join("") + "Z", fill) + c(x, y, r * 0.22, "#FFF3C4");
  return group("scale(.4166667)",
    // the scene: cloud, tree, meadow
    s("M628 200C640 160 680 150 690 160C688 100 735 90 752 112C764 48 850 20 892 48C980 10 1080 30 1156 20V220C1060 190 960 180 892 214C870 200 850 206 830 212C800 205 765 225 770 262C745 262 730 280 734 304C700 300 690 260 694 228C690 180 660 190 628 200Z", "#A9E6DC", 1.4) +
    s("M734 304C726 280 745 258 770 262C765 225 800 205 830 212C850 200 872 210 892 224C960 190 1080 200 1156 230V440H850L846 396L870 372L842 380L836 352L828 380L800 366L826 398L824 440H812C822 400 790 350 746 336C738 326 734 314 734 304Z", "#C39BE0", 1.4) +
    s("M246 602C300 566 420 556 560 560C680 556 716 580 694 612C660 640 640 670 600 868H474C470 670 440 650 410 645C400 620 370 600 330 605C310 586 270 592 246 602Z", "#E3A3DC", 1.4) +
    s("M694 612C740 566 830 556 892 552Q1040 530 1156 540V868H600C640 670 660 640 694 612Z", "#5CC8BD", 1.4) +
    s("M130 566C125 530 160 512 188 524C212 494 284 500 292 530C322 536 328 566 306 584C280 586 256 598 242 612C214 626 196 640 190 660C194 620 160 584 130 566Z", "#F3F0FF", 1.6) +
    s("M0 576C40 550 92 560 112 590C152 580 192 612 180 660C166 666 164 680 164 868H-4Z", "#E4F6FA", 1.6) +
    s("M164 868C164 650 214 626 242 612C270 592 312 586 330 605C370 600 400 620 410 645C440 650 470 670 474 868Z", "#FBE4F3", 1.6) +
    bloom(702, 648, 32, "#F59BC0") +
    // white sticker edge
    p("M290 40L352 108C400 76 470 88 500 118C548 160 556 210 550 262C590 232 640 214 684 192C704 250 672 320 650 346C690 306 770 304 786 380C790 430 780 456 822 476C832 540 820 596 780 604L664 606L602 616L528 600L484 606L416 612L364 588L380 446C350 454 324 430 318 390C318 356 330 330 346 312C300 324 262 306 262 280C262 252 276 238 284 226L280 206C250 196 250 172 262 156L312 134Z", W, 'stroke="#FFFFFF" stroke-width="15" stroke-linejoin="round" data-solid="1"') +
    // tail
    s("M640 352C680 300 772 308 784 380C792 430 772 456 800 488C812 494 819 484 822 472C830 500 815 522 790 518C750 510 742 470 740 430C738 390 700 358 655 374Z", pink) +
    s("M655 374C700 358 738 390 740 430C742 470 750 510 776 530C802 555 800 592 770 604C745 608 730 606 718 602C750 590 735 550 715 510C690 460 700 412 666 388Z", teal) +
    s("M666 388C700 412 690 460 715 510C735 550 750 590 718 602C680 590 664 540 664 470C664 430 670 410 666 388Z", violet) +
    s("M776 530C782 522 786 520 790 518C816 530 828 562 814 595C802 604 786 604 770 604C800 592 802 555 776 530Z", mane) +
    // far legs
    s("M378 432L430 446L424 556L370 552Q364 500 378 432Z", "#EEF1FC") + s("M370 552L424 546L422 590Q392 602 370 584Z", hoof) +
    s("M532 458L598 470L594 570L528 566Q542 520 532 458Z", "#E8ECFA") + s("M528 566Q560 574 594 570V592Q560 606 526 594Z", hoof) +
    // body and near legs
    s("M374 296C366 360 370 420 380 446L426 456C428 500 426 540 420 576Q452 586 484 580C482 530 482 500 488 466C530 484 566 480 596 470C614 500 612 540 606 576Q634 586 662 580C658 530 660 490 664 452C676 410 674 370 652 352C630 332 590 338 560 350C500 352 460 330 440 290Z", W) +
    s("M426 456C446 464 470 468 488 466C482 500 482 530 484 580Q452 586 420 576C426 540 428 500 426 456Z", "#F6F3FF") + s("M420 576Q452 586 484 580V604Q450 620 416 608Z", hoof) +
    s("M596 470C626 466 648 460 664 452C660 490 658 530 662 580Q634 586 606 576C612 540 614 500 596 470Z", "#F1F6FF") + s("M606 576Q634 586 662 580V606Q630 620 600 606Z", hoof) +
    s("M409 440C388 424 378 408 384 392C390 378 404 380 409 392C414 380 430 378 435 392C440 408 430 424 409 440Z", "#4FC4B8") +
    s("M610 482C580 456 558 430 565 402C572 376 602 374 610 402Z", "#CDB0F2") + s("M610 482C640 456 662 430 655 402C648 376 618 374 610 402Z", "#B48FE6") +
    // mane behind the head
    s("M436 96C500 90 548 180 548 262C546 300 522 312 530 346C520 330 524 300 516 262C520 190 498 140 452 120Z", pink) +
    s("M452 120C498 140 520 190 516 262C510 300 500 330 530 370C500 376 480 368 470 350C500 320 506 280 500 232C500 200 484 176 470 164Z", violet) +
    s("M470 164C484 176 500 200 500 232C506 280 500 320 484 352C492 366 500 370 506 374C480 380 458 360 446 336C470 300 480 260 474 226C472 200 464 186 452 172Z", teal) +
    s("M420 168C436 176 464 186 474 226C480 260 470 300 446 336C426 320 424 296 438 270C446 236 440 200 420 168Z", mane) +
    s("M346 306C312 344 306 396 338 440C352 452 372 448 376 430C356 420 366 392 378 374C370 346 372 320 386 304Z", "#B79AE8") +
    // head
    s("M296 214C320 180 392 160 426 184C450 226 440 280 414 298C392 310 356 304 334 306C306 320 268 306 265 280C264 254 280 236 296 214Z", W) +
    s("M292 232C324 228 337 262 332 296C326 314 300 319 285 312C268 304 262 288 266 266C271 248 280 236 292 232Z", "#58C5B9") +
    // horn and ear
    s("M282 46C286 36 296 38 300 48L314 68Q302 78 290 76Z", "#FFF6DC") + s("M290 76Q302 78 314 68L329 92Q318 104 301 104Z", "#FFE9B0") + s("M301 104Q318 104 329 92L344 116Q332 130 314 130Z", "#FFF6DC") + s("M314 130Q332 130 344 116L360 144L332 160Z", "#FFE9B0") +
    s("M424 152Q438 94 470 90Q484 130 464 172Z", W) + s("M438 156Q444 116 466 104Q472 136 456 166Z", ear, 1.6) +
    s("M258 158C268 172 288 166 304 136C340 88 412 84 444 118C430 130 424 150 424 170C400 150 380 160 362 176C340 200 300 210 276 200C256 190 250 172 258 158Z", mane) +
    s("M362 102C352 84 362 74 376 80C384 90 382 102 372 106Z", hoof) +
    // leaves and flowers
    [[336, 162, -20], [296, 146, 30], [398, 126, 60], [414, 124, 110], [484, 160, -30], [480, 186, 10]].map(([x, y, t]) => `<g transform="rotate(${t} ${x} ${y})">${s(`M${x - 18} ${y}Q${x} ${y - 15} ${x + 18} ${y}Q${x} ${y + 15} ${x - 18} ${y}Z`, "#5FBF9F", 1.8)}</g>`).join("") +
    bloom(372, 154, 31, "#9676D8") + bloom(414, 165, 27, "#F59BC0") + bloom(453, 184, 25, "#6FD3C7") +
    // wing
    s("M516 354C528 290 560 262 610 236C650 214 666 188 684 194C694 220 676 250 640 262C610 272 580 284 566 310C556 336 548 352 536 356Z", wing) +
    s("M612 272C640 260 666 240 682 238C694 268 668 292 640 294C626 294 612 290 604 284Z", W) + s("M606 284C626 296 650 294 664 290C672 316 646 332 620 326C608 322 602 306 606 284Z", "#F6F3FF") + s("M600 316C612 326 622 328 632 328C630 346 610 356 592 352Z", W) +
    s("M536 356C548 352 556 336 566 310C576 288 592 276 612 268C606 284 610 300 600 316C594 340 584 356 576 370C560 382 544 374 536 356Z", "#7FD8CB") +
    // eye, cheek, smile
    `<path d="M356 250Q378 218 400 250M392 238L404 234M390 230L400 224" fill="none" stroke="#3B3560" stroke-width="5" stroke-linecap="round"/><path d="M290 300Q312 312 326 294" fill="none" stroke="#3B3560" stroke-width="3" stroke-linecap="round"/>` +
    e(390, 266, 13, 11, "#F9C3D6", 'opacity=".85"') + e(276, 272, 3, 5, "#3B3560") + e(296, 268, 3, 5, "#3B3560"));
};

export const PICTURES = [
  ["unicorn-meadow", "Unicorn Meadow", "unicorn", meadowUnicorn(), true],
  ["bow-bunny", "Bow Bunny", "character with a bow", diamonds(62, A, "#C9F2EC", "#DDF6F3") + dressed("bunny", "#FFFFFF", "#FFFFFF", HOT, C) + hearts([50, 60, 22], [430, 70, 22], [60, 200, 17, P], [424, 210, 17, P])],
  ["dumpling-steamer", "Dumpling Steamer", "squishy dumplings", rays(240, 170, 16, V, "#DAD1F6", B) + steamer() + twinkles([60, 60, 24, Y], [420, 60, 24, Y], [240, 50, 26, C])],
  ["star-castle", "Star Castle", "castle", bands(7, "#7F6FC4", P, "#B09FE2", V, "#DAD1F6", B, "#FBDDE6") + stars([60, 60, 20], [420, 50, 22], [380, 110, 13], [96, 120, 13], [40, 170, 11]) + castle() + hills(312, G, LEAF)],
  ["mermaid-song", "Mermaid Song", "mermaid", rays(240, -40, 11, "#7CC4EE", S, "#BDE3F8") + mermaid() + at("fish", 70, 80, 74, Y) + at("fish", 414, 110, 62, HOT) + at("shell", 62, 318, 72, V) + at("starfish", 424, 312, 70)],
  ["pegasus-night", "Night Flight", "unicorn", bands(8, "#4C4A8C", "#5E58A6", "#7568BD", "#8D7DCD") + at("moon", 410, 74, 104) + stars([60, 50, 18], [150, 34, 11], [300, 36, 13], [40, 160, 12], [450, 200, 14]) + put(pegasus({ coat: "#E9E4FB", mane: HOT, mane2: Y, wing: T }), 60, 74, 1.7) + at("cloud", 90, 324, 120) + at("cloud", 390, 322, 130)],
  ["butterfly-garden", "Butterfly Queen", "butterfly", rays(240, 180, 18, "#DDF6F3", "#C9F2EC", "#E9F8D9") + bigButterfly() + flowers([44, 322, 60, HOT], [436, 322, 60, ORG], [44, 40, 50, V], [436, 40, 50, B])],
  ["birthday-cake", "Birthday Cake", "party", diamonds(70, S, "#BDE3F8", "#DDF1FB") + garland(4, HOT, Y, T, P) + tallCake() + at("gift", 56, 306, 86, T) + at("gift", 424, 306, 86, Y)],
  ["balloon-ride", "Balloon Ride", "adventure", bands(6, "#7CC4EE", S, "#BDE3F8", "#DDF1FB", "#FBE9D9") + at("cloud", 70, 90, 110) + at("cloud", 412, 150, 116) + at("cloud", 90, 250, 90) + hills(326, G, LEAF) + airBalloon()],
  ["moon-owl", "Moonlight Owl", "owl", rays(240, 170, 14, "#4C4A8C", "#5E58A6", "#6B62B4") + stars([50, 50, 18], [430, 60, 18], [70, 230, 13], [410, 250, 13], [116, 30, 10]) + owl()],
  ["rainbow-friends", "Rainbow Friends", "rainbow", bands(6, "#BDE3F8", "#DDF1FB", S) + rainbowRoad() + at("cloud", 60, 296, 140) + at("cloud", 420, 296, 140) + at("unicorn", 240, 292, 124, HOT, "joy") + twinkles([60, 60, 22, Y], [420, 60, 22, Y])],
  ["ballet-kitty", "Ballet Kitty", "character with a bow", rays(240, 0, 13, V, "#DAD1F6", "#EAE4FB") + dressed("cat", TAN, TAN, T, B) + bow(300, 52, 1.15, HOT) + stars([54, 80, 20], [430, 80, 20], [70, 230, 14], [414, 230, 14])],
  ["tea-party", "Tea Party", "party", diamonds(66, "#FBDDE6", B, C) + garland(4, T, P, Y, HOT) + teaParty() + at("teddy", 74, 126, 108) + at("bunny", 404, 126, 108)],
  ["flower-crown", "Flower Crown Unicorn", "unicorn", rays(240, 190, 17, A, "#C9F2EC", "#DDF6F3") + auto(at("unicorn", 240, 200, 300, P, "wink")) + flowers([140, 112, 70, HOT], [194, 78, 66, Y], [300, 84, 66, B], [352, 128, 66, ORG]) + at("butterfly", 60, 80, 76) + at("butterfly", 420, 290, 76, T) + at("tulip", 50, 300, 90)],
  ["sweet-shop", "Sweet Shop", "treats", diamonds(76, S, "#BDE3F8", C) + g(r(10, 170, 460, 16, 4, BRN) + r(10, 336, 460, 18, 4, BRN)) + auto(at("cupcake", 80, 112, 116) + at("icecream", 196, 112, 116, G) + at("lollipop", 300, 112, 116, P) + at("donut", 408, 112, 104) + at("macaron", 76, 286, 96) + at("candy", 184, 284, 98) + at("cake", 294, 280, 108, V) + at("boba", 408, 280, 112))],
  ["panda-boba", "Panda Boba", "animals", rays(240, 180, 14, "#E9F8D9", "#D3F0C8", "#DDF6F3") + auto(at("panda", 190, 176, 270, "#FFFFFF", "joy")) + auto(at("boba", 392, 226, 190, B)) + bow(118, 66, 1.4, HOT) + at("leaf", 50, 316, 76) + at("leaf", 440, 50, 76) + hearts([310, 60, 18], [46, 66, 16])],
  ["ocean-whale", "Whale Splash", "ocean", bands(5, "#FBE9D9", "#FBDDE6", "#DDF1FB") + at("sun", 400, 70, 96) + at("cloud", 90, 60, 100) + auto(at("whale", 236, 190, 270, "#7FB9EC", "happy")) + sea(270, T, "#4DB5C9", "#3E93C4") + at("starfish", 60, 330, 56) + at("fish", 420, 326, 60, ORG)],
  ["fox-forest", "Forest Fox", "animals", rays(240, 100, 13, "#FBE9D9", "#FFDDB8", "#FFE9A8") + hills(262, LEAF, "#4FA57A", "#3F8E6A") + at("mushroom", 64, 270, 110) + at("mushroom", 424, 286, 90, P) + auto(at("fox", 240, 178, 260, ORG, "cheeky")) + at("butterfly", 90, 70, 74) + at("ladybird", 400, 80, 60) + flowers([140, 330, 50, B], [342, 334, 50, "#FFFFFF"])],
  ["space-trip", "Space Trip", "space", bands(7, "#34356F", "#45448A", "#5752A2", "#6B62B4") + auto(at("planet", 104, 100, 160, HOT) + at("rocket", 256, 190, 220) + at("ufo", 400, 96, 128) + at("moon", 404, 270, 120)) + stars([40, 220, 16], [170, 40, 13], [330, 40, 12], [320, 330, 15], [110, 310, 18], [460, 180, 11])],
  ["princess-bear", "Princess Bear", "character with a bow", diamonds(68, V, "#DAD1F6", B) + dressed("bear", BRN, BRN, P, Y) + put(icon("crown"), 196, -6, 0.88) + hearts([56, 70, 20], [424, 70, 20], [56, 230, 15, T], [430, 230, 15, T])],
  ["penguin-snow", "Snowy Penguin", "winter", bands(6, "#7CC4EE", S, "#BDE3F8", "#DDF1FB") + g(p("M0 290Q120 250 250 284T480 270V360H0Z", "#FFFFFF", split("rays:9:240:430", ["#FFFFFF", "#E4F2FB", "#D3E6F6"]))) + auto(at("penguin", 230, 186, 250, "#6E8FC9", "joy")) + g(p("M168 232Q230 262 292 232V256Q230 284 168 256Z", HOT, split("bandsv:7", [HOT, C])) + p("M270 250L300 320L272 326L250 262Z", HOT, split("bands:4", [HOT, C]))) + at("snowflake", 70, 70, 90) + at("snowflake", 410, 80, 100, V) + at("snowflake", 400, 230, 64) + at("snowflake", 66, 220, 58, V)],
  ["fairy-mushroom", "Mushroom House", "fairy garden", rays(60, 40, 12, "#FFF3C4", "#FFE9A8", "#E9F8D9") + hills(270, G, LEAF) + g(p("M170 180H310Q300 260 322 330H158Q180 260 170 180Z", C, split("bandsv:6", [C, TAN, "#FBE9D9"])) + p("M90 196C90 10 390 10 390 196Q240 232 90 196Z", RED, split("rays:9:240:260", [RED, "#F58A96"])) + c(170, 120, 22, "#fff") + c(246, 74, 24, "#fff") + c(320, 126, 22, "#fff") + c(226, 160, 17, "#fff") + c(130, 176, 13, "#fff") + p("M212 330V272Q240 240 268 272V330Z", BRN, split("bandsv:4", [BRN, TAN])) + c(196, 236, 15, S) + c(286, 236, 15, S)) + at("ladybird", 62, 306, 64) + at("bee", 414, 80, 76) + at("tulip", 414, 290, 90) + at("tulip", 116, 316, 62, P)],
  ["movie-night", "Movie Night", "movies", rays(240, 330, 15, "#5752A2", "#6B62B4", "#8D7DCD") + auto(at("popcorn", 150, 196, 220) + at("clapper", 340, 110, 150) + at("boba", 338, 262, 140, V)) + at("ticket", 60, 70, 96) + at("camera", 430, 300, 74) + stars([230, 40, 16], [430, 34, 14], [44, 300, 16], [250, 316, 13])],
  ["teacup-chick", "Teacup Chick", "animals", diamonds(72, "#DDF6F3", "#C9F2EC", "#FBE9D9") + auto(at("chick", 236, 116, 190, Y, "joy")) + auto(at("teacup", 246, 236, 240, V, "happy").replace(/<path d="M36 22[^>]*>/, "")) + at("strawberry", 60, 300, 84) + at("cookie", 424, 306, 84) + bow(180, 48, 1, HOT) + hearts([64, 80, 22], [420, 80, 22, P])],
  ["jewel-treasure", "Jewel Treasure", "jewels", rays(240, 180, 20, "#7568BD", P, "#B09FE2") + auto(at("gem", 240, 200, 220, T) + at("crown", 240, 66, 130) + at("ring", 84, 250, 130, HOT) + at("necklace", 398, 246, 140, RED) + at("gem", 74, 84, 84, HOT) + at("gem", 408, 84, 84, Y)) + twinkles([150, 110, 18, C], [330, 110, 18, C], [160, 320, 16, C], [320, 326, 16, C])],
];

export const BLANKS = [
  ["free-unicorn", "Unicorn", put(pegasus(), 60, 40, 1.8)],
  ["free-bunny", "Bunny Dress", dressed("bunny", "#FFFFFF", "#FFFFFF", HOT, C)],
  ["free-castle", "Castle", castle()],
  ["free-butterfly", "Butterfly", bigButterfly()],
  ["free-mermaid", "Mermaid", mermaid()],
  ["free-cake", "Cake", tallCake()],
  ["free-dumplings", "Dumplings", steamer()],
  ["free-empty", "Empty Canvas", ""],
];
