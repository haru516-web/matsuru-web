import { CONCEPTS, Chrome, Deco, DesignId, LAYOUTS, Layout, Concept, PALETTES } from './designs';

type BasicId = 'glass' | 'magazine' | 'neon' | 'train';
export type ThemeId = BasicId | DesignId;

export type Theme = {
  id: ThemeId;
  name: string;
  description: string;
  dark: boolean;
  bg: [string, string, string];
  orbs: { color: string; x: number; y: number; r: number; o: number }[];
  text: string;
  sub: string;
  accent: string;
  accentGradient: [string, string];
  onAccent: string;
  surface?: string; // 一覧や入力画面の地の色。省くと bg[1]
  panel: string;
  panelBorder: string;
  line: string;
  radius: number;
  serif: boolean;
  italic: boolean;
  light?: Light; // 光の演出
  glow?: string; // 光の色
  design?: { concept: Concept; layout: Layout; chrome: Chrome; decos: Deco[] }; // 画像素材で組むテイスト
};

export type Light = 'none' | 'back' | 'rim' | 'both';
export const LIGHTS: [Light, string][] = [['none', 'なし'], ['back', 'バックライト'], ['rim', '発光フレーム'], ['both', '両方']];

// カードの裏から漏れる光と、縁の発光
export function lightShadow(theme: Theme): string {
  const c = theme.glow ?? theme.accentGradient[0];
  const parts: string[] = [];
  // 明るいテイストは白い芯を足して、光の縁をはっきりさせる
  if (!theme.dark && (theme.light === 'rim' || theme.light === 'both')) parts.push('0px 0px 4px 2px #FFFFFF', `0px 0px 20px 6px ${c}`);
  if (theme.light === 'rim' || theme.light === 'both') parts.push(`0px 0px 2px 1px ${c}`, `0px 0px 14px 2px ${c}`, `inset 0px 0px 12px 0px ${c}`);
  if (theme.light === 'back' || theme.light === 'both') parts.push(`0px 0px 38px 10px ${c}CC`, `0px 0px 80px 24px ${c}66`);
  return parts.join(', ');
}

const BASIC: Record<BasicId, Theme> = {
  glass: {
    id: 'glass',
    name: 'グラス',
    description: '透明感のある、洗練されたスタンダード',
    dark: false,
    bg: ['#EEE6EE', '#D9D6F0', '#CDE2EE'],
    orbs: [
      { color: '#B9A7FF', x: 0.95, y: 0.08, r: 0.75, o: 0.75 },
      { color: '#FFC3A8', x: 0.0, y: 0.34, r: 0.7, o: 0.8 },
      { color: '#9FD8E8', x: 0.9, y: 0.66, r: 0.75, o: 0.75 },
      { color: '#F3B6D6', x: 0.15, y: 0.95, r: 0.65, o: 0.6 },
    ],
    text: '#17161C',
    sub: 'rgba(23,22,28,0.56)',
    accent: '#17161C',
    accentGradient: ['#2A2833', '#121117'],
    onAccent: '#FFFFFF',
    panel: 'rgba(255,255,255,0.38)',
    panelBorder: 'rgba(255,255,255,0.85)',
    line: 'rgba(23,22,28,0.12)',
    radius: 28,
    serif: false,
    italic: false,
  },
  magazine: {
    id: 'magazine',
    name: 'マガジン',
    description: '雑誌の活字と、裏から光るガラス',
    dark: false,
    // 光が見えるように、地は少し沈んだ色にする
    bg: ['#ABA6AD', '#615E69', '#42434F'],
    surface: '#EFEDEA',
    orbs: [
      { color: '#8E2C3C', x: 0.95, y: 0.08, r: 0.75, o: 0.42 },
      { color: '#4A4B55', x: 0.0, y: 0.34, r: 0.7, o: 0.36 },
      { color: '#A9B0BF', x: 0.9, y: 0.66, r: 0.75, o: 0.5 },
      { color: '#B9A596', x: 0.15, y: 0.95, r: 0.65, o: 0.4 },
    ],
    text: '#111111',
    sub: 'rgba(17,17,17,0.8)',
    accent: '#111111',
    accentGradient: ['#7A1F2B', '#5C151F'],
    onAccent: '#FFFFFF',
    panel: 'rgba(255,255,255,0.42)',
    panelBorder: 'rgba(255,255,255,0.85)',
    line: 'rgba(17,17,17,0.26)',
    radius: 18,
    serif: true,
    italic: false,
  },
  neon: {
    id: 'neon',
    name: 'ネオンナイト',
    description: '夜の余韻と、光の曲線',
    dark: true,
    bg: ['#1C0B33', '#0B0612', '#14062A'],
    orbs: [
      { color: '#6B2FB5', x: 0.0, y: 0.0, r: 0.8, o: 0.35 },
      { color: '#4B1790', x: 1.0, y: 0.95, r: 0.8, o: 0.35 },
    ],
    text: '#FBF8FF',
    sub: 'rgba(251,248,255,0.68)',
    accent: '#C9A2FF',
    accentGradient: ['#B57BFF', '#FFD9C2'],
    onAccent: '#1C0B33',
    panel: 'rgba(255,255,255,0.05)',
    panelBorder: 'rgba(201,162,255,0.28)',
    line: 'rgba(201,162,255,0.24)',
    radius: 18,
    serif: true,
    italic: false,
  },
  train: {
    id: 'train',
    name: '車窓',
    description: '帰り道の光と、見終わったあとの気分',
    dark: true,
    bg: ['#0F3B42', '#0B2C36', '#0A1F2B'],
    orbs: [
      { color: '#7FE0D0', x: 0.85, y: 0.06, r: 0.55, o: 0.35 },
      { color: '#4FA7B8', x: 0.05, y: 0.45, r: 0.6, o: 0.3 },
      { color: '#FF9A4D', x: 0.95, y: 0.86, r: 0.5, o: 0.32 },
    ],
    text: '#F4FBFB',
    sub: 'rgba(244,251,251,0.7)',
    accent: '#FF8A3D',
    accentGradient: ['#FFA45C', '#D9622A'],
    onAccent: '#FFFFFF',
    panel: 'rgba(160,220,225,0.10)',
    panelBorder: 'rgba(205,240,242,0.32)',
    line: 'rgba(205,240,242,0.22)',
    radius: 8,
    serif: false,
    italic: true,
  },
};

const designs = CONCEPTS.flatMap(([concept, name, description]) =>
  LAYOUTS.map(([layout, layoutName]) => {
    const id: DesignId = `${concept}-${layout}`;
    const p = PALETTES[id];
    const theme: Theme = {
      id,
      name: `${name}・${layoutName}`,
      description,
      dark: p.dark,
      bg: [p.bg, p.bg, p.bg],
      orbs: [],
      text: p.text,
      sub: p.sub,
      accent: p.accent,
      accentGradient: [p.accent, p.accent],
      onAccent: p.onAccent,
      surface: p.surface,
      panel: p.panel,
      panelBorder: p.panelBorder,
      line: p.line,
      radius: p.radius,
      serif: true,
      italic: false,
      design: { concept, layout, chrome: p.chrome, decos: p.decos },
    };
    return [id, theme] as const;
  }),
);

export const THEMES = { ...BASIC, ...Object.fromEntries(designs) } as Record<ThemeId, Theme>;
export const BASIC_THEMES = Object.values(BASIC);
