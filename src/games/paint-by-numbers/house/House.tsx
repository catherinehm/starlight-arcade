import { useEffect, useRef, useState } from "react";
import { icon } from "../../../shared/art/icons";
import { group, INK, path, rect, soften } from "../../../shared/art/svg";
import { playSfx } from "../../../shared/audio/audio";
import { listItems } from "../../../shared/storage/storage";
import type { GameProps } from "../../../shared/types";
import { Art } from "../../../shared/ui/Art";
import { ChunkyButton } from "../../../shared/ui/Buttons";
import { PictureButton, Stage, useStageSize } from "../../../shared/ui/Stage";
import { type SavedPainting, SLOTS_PER_WALL, slotIndex, WALLS_PER_ROOM } from "../pictures";

const g = (body: string) => soften(`<g stroke="${INK}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">${body}</g>`);
const at = (name: Parameters<typeof icon>[0], x: number, y: number, s: number, colour?: string) => group(`translate(${x} ${y}) scale(${s})`, icon(name, { colour }));

/** Furniture along the floor, in a 0 0 1000 220 box. */
const ROOMS = [
  { name: "Living room", wall: "#BDE8E2", stripe: "#AFE0D9", floor: "#D9B48F", art: g(rect(300, 80, 400, 100, 34, "#9C86D9") + rect(270, 110, 70, 86, 26, "#C3B6EE") + rect(660, 110, 70, 86, 26, "#C3B6EE") + rect(340, 126, 320, 50, 18, "#C3B6EE")) + at("cat", 460, 60, 0.9) + at("cactus", 100, 90, 1.1) + at("teddy", 840, 96, 1.05) },
  { name: "Bedroom", wall: "#D9D0F5", stripe: "#CFC4F1", floor: "#C9A98C", art: g(rect(560, 50, 340, 140, 24, "#F6B8CC") + rect(540, 110, 380, 80, 20, "#FFF8EE") + rect(700, 120, 220, 70, 20, "#5FC9C3") + rect(570, 90, 110, 48, 20, "#fff")) + at("bunny", 590, 20, 0.85) + at("moon", 90, 60, 1) + at("book", 290, 110, 0.8) + at("lantern", 420, 70, 1.1, "#FFD66B") },
  { name: "Kitchen", wall: "#CFE8F8", stripe: "#C1E0F5", floor: "#E6CBA8", art: g(rect(180, 100, 640, 26, 10, "#B9835A") + path("M230 126V200M770 126V200", "none", 'stroke="#8a6a55" stroke-width="16"') + path("M230 126V200M770 126V200", "none", 'stroke="#B9835A" stroke-width="8"')) + at("cake", 260, 6, 1) + at("teacup", 450, 20, 0.86) + at("cupcake", 620, 8, 0.96) + at("milk", 60, 100, 0.95) + at("strawberry", 870, 106, 0.9) },
  { name: "Playroom", wall: "#FBE0E8", stripe: "#F8D5E0", floor: "#B9D9A8", art: g(path("M330 190L460 30L590 190Z", "#9FD3F2") + path("M430 190L460 90L490 190Z", "#FFF8EE") + rect(700, 130, 60, 60, 10, "#FFD66B") + rect(764, 130, 60, 60, 10, "#5FC9C3") + rect(732, 68, 60, 60, 10, "#F07FA8")) + at("unicorn", 120, 80, 1.1) + at("rocket", 860, 80, 1.1) + at("kite", 640, 0, 0.8) },
];

export function House({ goHome, exit }: GameProps) {
  const size = useStageSize();
  const [paintings, setPaintings] = useState<SavedPainting[]>();
  const [room, setRoom] = useState(0);
  const [viewing, setViewing] = useState<SavedPainting>();
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    void listItems<SavedPainting>("paintings").then((all) => {
      const free = all.filter((p) => p.kind === "free" && p.houseSlot);
      setPaintings(free);
      // Open on the newest picture's room.
      const newest = [...free].sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
      if (newest) requestAnimationFrame(() => strip.current?.scrollTo({ left: newest.houseSlot!.room * strip.current.clientWidth, behavior: "instant" }));
    });
  }, []);

  const byIndex = new Map(paintings?.map((p) => [slotIndex(p.houseSlot!), p]));
  const perRoom = WALLS_PER_ROOM * SLOTS_PER_WALL;
  const roomCount = Math.max(ROOMS.length, Math.floor(Math.max(0, ...byIndex.keys()) / perRoom) + 1);
  const go = (to: number) => strip.current?.scrollTo({ left: to * strip.current.clientWidth, behavior: "smooth" });

  return (
    <Stage size={size} className="house see-through" behind={
      <div className="rooms" ref={strip} onScroll={(e) => setRoom(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
        {Array.from({ length: roomCount }, (_, r) => {
          const look = ROOMS[r % ROOMS.length];
          return (
            <section key={r} className="room" aria-label={look.name} style={{ background: `radial-gradient(circle at 50% 20%, rgb(255 255 255 / 0.55), transparent 70%), repeating-linear-gradient(90deg, ${look.wall} 0 46px, ${look.stripe} 46px 92px)` }}>
              <div className="frames">
                {Array.from({ length: perRoom }, (_, s) => {
                  const painting = byIndex.get(r * perRoom + s);
                  return painting ? (
                    <button key={s} type="button" className="frame" aria-label="Your painting" onClick={() => { playSfx("sparkle"); setViewing(painting); }}>
                      <img src={painting.imageDataUrl} alt="" draggable={false} />
                    </button>
                  ) : (
                    <span key={s} className="frame empty" />
                  );
                })}
              </div>
              <div className="floor" style={{ background: `linear-gradient(rgb(255 255 255 / 0.35), transparent), ${look.floor}` }} />
              <Art markup={look.art} viewBox="0 0 1000 220" className="furniture" />
            </section>
          );
        })}
      </div>
    }>
      <PictureButton label="Home" art="home-paint" x={19} y={13} w={187} h={185} onClick={goHome} />
      <h1 className="house-title">My House</h1>
      <ChunkyButton label="Back" icon="back" className="house-back" onClick={exit} />
      <PictureButton label="Paint a new picture" art="p-blank" right={24} y={20} w={330} h={104} onClick={() => { window.location.hash = "/paint-by-numbers/free"; }} />
      <ChunkyButton label="Room to the left" icon="back" className="room-arrow left" disabled={room === 0} onClick={() => go(room - 1)} />
      <ChunkyButton label="Room to the right" icon="next" className="room-arrow right" disabled={room >= roomCount - 1} onClick={() => go(room + 1)} />
      {viewing && (
        <div className="overlay" onClick={() => setViewing(undefined)}>
          <div className="panel painting-view" role="dialog" aria-label="Your painting" onClick={(e) => e.stopPropagation()}>
            <ChunkyButton label="Close" icon="close" className="panel-close" onClick={() => setViewing(undefined)} />
            <img src={viewing.imageDataUrl} alt="" />
          </div>
        </div>
      )}
    </Stage>
  );
}
