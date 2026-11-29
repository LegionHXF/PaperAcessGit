import { Application } from 'pixi.js';
import { createRoom, ROOM_SIZE } from './scene/room';
import { isoToScreen } from './scene/iso';
import { PALETTE } from './scene/palette';

async function boot(): Promise<void> {
  const host = document.getElementById('app');
  if (!host) throw new Error('#app not found');

  const app = new Application();
  await app.init({
    resizeTo: host,
    background: PALETTE.night,
    antialias: true,
    // 技术方案 5.1 节：高分屏最多按 2 倍渲染
    resolution: Math.min(window.devicePixelRatio || 1, 2),
    autoDensity: true,
  });
  host.appendChild(app.canvas);

  const room = createRoom();
  app.stage.addChild(room.root);

  // 把房间居中并按屏幕缩放：手机竖屏和电脑横屏都能完整看到
  const layout = (): void => {
    const left = isoToScreen(0, ROOM_SIZE).x;
    const right = isoToScreen(ROOM_SIZE, 0).x;
    const top = isoToScreen(0, 0, 160).y;
    const bottom = isoToScreen(ROOM_SIZE, ROOM_SIZE).y;
    const w = right - left;
    const h = bottom - top;
    const scale = Math.min((app.screen.width * 0.92) / w, (app.screen.height * 0.85) / h, 2);
    room.root.scale.set(scale);
    room.root.position.set(
      app.screen.width / 2 - ((left + right) / 2) * scale,
      app.screen.height / 2 - ((top + bottom) / 2) * scale,
    );
  };
  layout();
  app.renderer.on('resize', layout);

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let elapsed = 0;
  app.ticker.add((ticker) => {
    if (reduceMotion) return;
    elapsed += ticker.deltaMS / 1000;
    room.update(elapsed);
  });
}

boot().catch((err: unknown) => {
  console.error(err);
});
