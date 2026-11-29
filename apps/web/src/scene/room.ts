import { BlurFilter, Container, Graphics } from 'pixi.js';
import { LAMP_STATUSES, type LampStatus } from '@paperacess/shared';
import { isoToScreen, type Point } from './iso';
import { PALETTE } from './palette';

/** 房间边长（格） */
export const ROOM_SIZE = 8;
const WALL_HEIGHT = 150;
const WALL_THICKNESS = 10;

function polygon(g: Graphics, pts: Point[], color: number): void {
  g.poly(pts.flatMap((p) => [p.x, p.y])).fill(color);
}

/**
 * M0 占位场景：只有房间壳和一排示例灯，用来验证渲染管线、
 * 等距换算和共享常量都能正常工作。正式美术在 M1 替换。
 */
export function createRoom(): { root: Container; update: (t: number) => void } {
  const root = new Container();
  const N = ROOM_SIZE;

  // 墙
  const walls = new Graphics();
  polygon(
    walls,
    [isoToScreen(0, 0), isoToScreen(0, N), isoToScreen(0, N, WALL_HEIGHT), isoToScreen(0, 0, WALL_HEIGHT)],
    PALETTE.wallLeft,
  );
  polygon(
    walls,
    [isoToScreen(0, 0), isoToScreen(N, 0), isoToScreen(N, 0, WALL_HEIGHT), isoToScreen(0, 0, WALL_HEIGHT)],
    PALETTE.wallRight,
  );
  // 墙顶的厚度边缘
  polygon(
    walls,
    [
      isoToScreen(0, N, WALL_HEIGHT),
      isoToScreen(0, 0, WALL_HEIGHT),
      isoToScreen(N, 0, WALL_HEIGHT),
      isoToScreen(N, 0, WALL_HEIGHT + WALL_THICKNESS),
      isoToScreen(0, 0, WALL_HEIGHT + WALL_THICKNESS),
      isoToScreen(0, N, WALL_HEIGHT + WALL_THICKNESS),
    ],
    PALETTE.wallEdge,
  );
  root.addChild(walls);

  // 地砖
  const floor = new Graphics();
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      polygon(
        floor,
        [isoToScreen(i, j), isoToScreen(i + 1, j), isoToScreen(i + 1, j + 1), isoToScreen(i, j + 1)],
        (i + j) % 2 ? PALETTE.floor : PALETTE.floorAlt,
      );
    }
  }
  for (let i = 0; i <= N; i++) {
    const a = isoToScreen(i, 0);
    const b = isoToScreen(i, N);
    const c = isoToScreen(0, i);
    const d = isoToScreen(N, i);
    floor.moveTo(a.x, a.y).lineTo(b.x, b.y).moveTo(c.x, c.y).lineTo(d.x, d.y);
  }
  floor.stroke({ color: PALETTE.floorGrout, width: 1, alpha: 0.6 });
  root.addChild(floor);

  // 右墙上的示例灯架：每种状态一盏灯
  const shelfY = 0.35;
  const shelfZ = 70;
  const shelf = new Graphics();
  polygon(
    shelf,
    [
      isoToScreen(2.4, shelfY, shelfZ),
      isoToScreen(7.2, shelfY, shelfZ),
      isoToScreen(7.2, shelfY, shelfZ - 6),
      isoToScreen(2.4, shelfY, shelfZ - 6),
    ],
    PALETTE.woodLight,
  );
  root.addChild(shelf);

  const statuses = Object.keys(LAMP_STATUSES) as LampStatus[];
  const glows: Graphics[] = [];
  const flames: Graphics[] = [];
  statuses.forEach((status, i) => {
    const { color } = LAMP_STATUSES[status];
    const p = isoToScreen(2.8 + i * 0.65, shelfY, shelfZ);
    const isGold = status === 'accepted';

    const glow = new Graphics().circle(0, 0, isGold ? 34 : 22).fill({ color, alpha: 0.35 });
    glow.position.set(p.x, p.y - 12);
    glow.filters = [new BlurFilter({ strength: 12 })];
    glow.blendMode = 'add';
    glows.push(glow);

    const jar = new Graphics()
      .roundRect(-6, -16, 12, 16, 3)
      .fill({ color: 0xffffff, alpha: 0.12 })
      .stroke({ color: 0xffffff, alpha: 0.3, width: 1 });
    jar.position.set(p.x, p.y);

    const flame = new Graphics().ellipse(0, 0, 2.6, 5).fill(color);
    flame.position.set(p.x, p.y - 9);
    flames.push(flame);

    root.addChild(glow, jar, flame);
  });

  const update = (t: number): void => {
    glows.forEach((g, i) => {
      const f = 0.85 + 0.1 * Math.sin(t * 5.1 + i * 1.7) + 0.05 * Math.sin(t * 12.7 + i * 3.1);
      g.scale.set(f);
      g.alpha = f;
      flames[i]?.scale.set(1, f);
    });
  };

  return { root, update };
}
