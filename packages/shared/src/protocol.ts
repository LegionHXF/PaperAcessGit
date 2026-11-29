/**
 * WebSocket 消息协议（技术方案 6.2 节）。
 * 前后端共用这份类型，改协议只改这里。
 */
import type { LampStatus } from './constants.js';

export type AvatarAction = 'sit' | 'light';

/** 期刊或会议等级标签（MVP 后再启用） */
export type TierTag = string;

export interface Seat {
  seatId: string;
  /** 分身外观的随机种子 */
  avatarSeed: number;
  discipline: string;
  /** 在公共自习室中显示学校简称 */
  schoolShort?: string;
  action: AvatarAction;
}

export interface Lamp {
  lampId: string;
  status: LampStatus;
  days?: number;
  tier?: TierTag;
  /** 毫秒时间戳 */
  litAt: number;
  /** 主人当前是否在线（离线的灯照样亮，座位空着） */
  ownerOnline: boolean;
}

export interface SchoolBoard {
  schoolId: string;
  schoolName: string;
  todayLamps: number;
  todayRank: number;
  online: number;
}

/** 客户端 → 服务端 */
export type C2S =
  | { t: 'join'; schoolId: string; token: string; publicRoom?: boolean }
  | { t: 'act'; action: AvatarAction }
  | { t: 'light'; status: LampStatus; days?: number; tier?: TierTag }
  | { t: 'oil'; lampId: string }
  | { t: 'ping' };

/** 服务端 → 客户端 */
export type S2C =
  | { t: 'snapshot'; roomId: string; seats: Seat[]; lamps: Lamp[]; board: SchoolBoard }
  | {
      t: 'delta';
      join?: Seat[];
      leave?: string[];
      act?: [seatId: string, action: AvatarAction][];
      lamps?: Lamp[];
    }
  | { t: 'gold' }
  | { t: 'board'; todayRank: number; todayScore: number; online: number }
  | { t: 'pong' }
  | { t: 'error'; code: string };
