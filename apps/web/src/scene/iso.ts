/**
 * 等距坐标换算（技术方案 5 节）。
 * 网格坐标 (gx, gy) 和高度 z（像素）转成屏幕坐标，地砖宽高比 2 : 1。
 */
export const TILE_W = 64;
export const TILE_H = 32;

export interface Point {
  x: number;
  y: number;
}

export function isoToScreen(gx: number, gy: number, z = 0): Point {
  return {
    x: ((gx - gy) * TILE_W) / 2,
    y: ((gx + gy) * TILE_H) / 2 - z,
  };
}

/** 遮挡排序用的深度：越靠前（gx + gy 越大）越后画 */
export function depthOf(gx: number, gy: number): number {
  return gx + gy;
}
