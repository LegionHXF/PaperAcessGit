/**
 * 玩法常量。数值与 docs/01-游戏玩法.md 和 docs/04-视觉规范.md 保持一致，
 * 修改时请同步更新文档。
 */

/** 灯的状态（玩法文档 3.3 节；颜色见视觉规范 3.3 节） */
export const LAMP_STATUSES = {
  writing: { label: '写作中', color: 0xfff0d2, needsDays: false },
  reviewing: { label: '审稿中', color: 0xffd24f, needsDays: true },
  revising: { label: '大修 / 小修', color: 0xff9636, needsDays: true },
  resubmitting: { label: '被拒重投', color: 0x8ec5ff, needsDays: false },
  defending: { label: '答辩前', color: 0xff6b5a, needsDays: true },
  graduated: { label: '已毕业', color: 0x7fdca0, needsDays: false },
  accepted: { label: '已录用', color: 0xffc531, needsDays: false },
} as const;

export type LampStatus = keyof typeof LAMP_STATUSES;

/** 状态是否算"喜报"（会给学校加喜报分） */
export const GOOD_NEWS_STATUSES: readonly LampStatus[] = ['accepted', 'graduated'];

/** 房间规则（玩法文档 3.1 节） */
export const ROOM = {
  /** 每间殿堂的人数上限 */
  capacity: 50,
  /** 本校在线人数低于此值时，提供跨校公共自习室 */
  publicRoomThreshold: 5,
  /** 灯在灯架上保留的时长（毫秒） */
  lampTtlMs: 24 * 60 * 60 * 1000,
  /** 同一所学校灯墙最多显示的灯数，其余折叠 */
  lampWallMax: 200,
} as const;

/** 计分规则（玩法文档 4.3 节）。上限均为每人每日 */
export const SCORE = {
  light: { points: 10, dailyMax: 10 },
  /** 每满 intervalMs 静坐加 points */
  sit: { points: 1, intervalMs: 5 * 60 * 1000, dailyMax: 6 },
  oil: { points: 1, dailyMax: 3 },
  /** 喜报：每人每 cooldownDays 天最多 1 次 */
  goodNews: { points: 20, dailyMax: 20, cooldownDays: 30 },
} as const;

/** 每人每日可给他人添油的次数 */
export const OIL_PER_DAY = 3;

/** 心跳间隔（毫秒），用于计算陪伴时长 */
export const HEARTBEAT_MS = 20 * 1000;
