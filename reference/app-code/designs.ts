// 画像素材で組むテイスト。8つのコンセプトに、整列型と主役型の2つの配置がある。
import { ImgKey } from './themeAssets';

export const CONCEPTS = [
  ['gothic', '月夜', '紫紺の夜と銀の唐草'],
  ['street', 'ストリート', 'ピンクと黒の勢い'],
  ['ruby', 'ルビー', '深紅の宝石と黒いガラス'],
  ['scrapbook', '手帳', 'ギンガムとフィルムの切り貼り'],
  ['bloom', '花とレース', '真珠とリボンの淡い色'],
  ['graffiti', 'グラフィティ', '赤と黄緑のスプレー'],
  ['concrete', 'コンクリート', '光の差す壁と銀'],
  ['letter', 'エアメール', '青空と手紙'],
] as const;

export const LAYOUTS = [
  ['grid', '整列型'],
  ['hero', '主役型'],
] as const;

export type Concept = (typeof CONCEPTS)[number][0];
export type Layout = (typeof LAYOUTS)[number][0];
export type DesignId = `${Concept}-${Layout}`;

// 背景の上に置く飾り。位置と大きさは画面の幅・高さに対する割合
export type Deco = { img: ImgKey; w: number; top?: number; bottom?: number; left?: number; right?: number; flipX?: boolean; flipY?: boolean };

// 見出し・名前の札・下部ナビの色
export type Chrome = {
  header: string; // 題字と西暦
  headerFont?: string;
  pill: [string, string];
  pillInk: string;
  nav: string;
  navInk: string;
  active: string;
  onActive: string;
};

export type Palette = {
  dark: boolean;
  bg: string;
  text: string;
  sub: string;
  accent: string;
  onAccent: string;
  panel: string;
  panelBorder: string;
  line: string;
  surface: string;
  radius: number;
  chrome: Chrome;
  decos: Deco[];
};

const night: Omit<Palette, 'decos'> = {
  dark: true, bg: '#17122E', text: '#F1ECFA', sub: 'rgba(241,236,250,0.74)', accent: '#E9E2F5', onAccent: '#231A3A',
  panel: 'rgba(38,30,66,0.84)', panelBorder: 'rgba(214,204,240,0.45)', line: 'rgba(214,204,240,0.3)', surface: '#1D1733', radius: 16,
  chrome: { header: '#EDE8F7', pill: ['#F4F1FA', '#C7BEDB'], pillInk: '#211A35', nav: 'rgba(30,24,54,0.94)', navInk: '#EEE9F8', active: '#E9E4F3', onActive: '#1E1733' },
};

const street: Omit<Palette, 'decos'> = {
  dark: false, bg: '#E8A3A6', text: '#151014', sub: 'rgba(21,16,20,0.7)', accent: '#111111', onAccent: '#FFFFFF',
  panel: 'rgba(252,240,238,0.92)', panelBorder: '#FFFFFF', line: 'rgba(21,16,20,0.2)', surface: '#F8E9E8', radius: 18,
  chrome: { header: '#111111', pill: ['#FDF4F2', '#F2E2E1'], pillInk: '#111111', nav: '#FAEEEC', navInk: '#111111', active: '#0E0C0D', onActive: '#FFFFFF' },
};

const ruby: Omit<Palette, 'decos'> = {
  dark: true, bg: '#12070A', text: '#F6EEF0', sub: 'rgba(246,238,240,0.72)', accent: '#E4586F', onAccent: '#1A0B10',
  panel: 'rgba(28,14,19,0.84)', panelBorder: 'rgba(255,225,230,0.42)', line: 'rgba(255,225,230,0.26)', surface: '#1A0B10', radius: 18,
  chrome: { header: '#F1EAEC', pill: ['#EEE9EA', '#B7ACAF'], pillInk: '#1A1013', nav: 'rgba(14,8,10,0.94)', navInk: '#F1EAEC', active: '#7A1228', onActive: '#FFFFFF' },
};

const scrapbook: Omit<Palette, 'decos'> = {
  dark: false, bg: '#F3EBD8', text: '#223A66', sub: 'rgba(34,58,102,0.72)', accent: '#223A66', onAccent: '#FFFFFF',
  panel: 'rgba(250,244,231,0.94)', panelBorder: '#FFFFFF', line: 'rgba(34,58,102,0.22)', surface: '#F6EFE0', radius: 16,
  chrome: { header: '#223A66', pill: ['#FBF6EA', '#F0E8D5'], pillInk: '#223A66', nav: '#F8F2E4', navInk: '#223A66', active: '#26416F', onActive: '#FFFFFF' },
};

const bloom: Omit<Palette, 'decos'> = {
  dark: false, bg: '#E8D6EC', text: '#531C4B', sub: 'rgba(83,28,75,0.7)', accent: '#6B2362', onAccent: '#FFFFFF',
  panel: 'rgba(255,248,253,0.84)', panelBorder: '#FFFFFF', line: 'rgba(83,28,75,0.2)', surface: '#F8EEF7', radius: 20,
  chrome: { header: '#531C4B', pill: ['#FFFAFE', '#F1E2F0'], pillInk: '#531C4B', nav: 'rgba(253,244,251,0.95)', navInk: '#531C4B', active: '#6B2362', onActive: '#FFFFFF' },
};

const concrete: Omit<Palette, 'decos'> = {
  dark: true, bg: '#101A28', text: '#EDF1F6', sub: 'rgba(237,241,246,0.72)', accent: '#E3E7ED', onAccent: '#111722',
  panel: 'rgba(24,34,50,0.86)', panelBorder: 'rgba(222,230,240,0.45)', line: 'rgba(222,230,240,0.28)', surface: '#152032', radius: 12,
  chrome: { header: '#E7EBF1', pill: ['#EEF0F4', '#B9C0CB'], pillInk: '#131822', nav: '#D9DDE4', navInk: '#131822', active: '#0D0F14', onActive: '#FFFFFF' },
};

export const PALETTES: Record<DesignId, Palette> = {
  'gothic-grid': {
    ...night,
    decos: [
      { img: 'gothic/moon-cathedral', w: 0.36, top: 0, left: 0.39 },
      { img: 'gothic/corner-screen', w: 0.17, top: 0, left: 0 },
      { img: 'gothic/corner-screen', w: 0.17, top: 0, right: 0, flipX: true },
      { img: 'gothic/corner-screen', w: 0.17, bottom: 0, left: 0, flipY: true },
      { img: 'gothic/corner-screen', w: 0.17, bottom: 0, right: 0, flipX: true, flipY: true },
    ],
  },
  'gothic-hero': { ...night, decos: [{ img: 'gothic/moon-clouds', w: 0.5, top: 0.005, left: 0.25 }] },
  'street-grid': {
    ...street,
    decos: [
      { img: 'street/brush-top-right', w: 0.5, top: 0, right: 0 },
      { img: 'street/brush-left', w: 0.09, top: 0.36, left: 0 },
      { img: 'street/brush-bottom', w: 1, bottom: 0.01, left: 0 },
    ],
  },
  'street-hero': { ...street, bg: '#B77C8C', decos: [] },
  'ruby-grid': {
    ...ruby,
    decos: [
      { img: 'ruby/ruby-top', w: 0.46, top: 0.04, right: 0 },
      { img: 'ruby/reflection-floor', w: 1, bottom: -0.04, left: 0 },
      { img: 'ruby/ruby-bottom', w: 0.28, bottom: 0, left: -0.03 },
      { img: 'ruby/perfume', w: 0.18, bottom: 0.005, right: 0 },
    ],
  },
  'ruby-hero': { ...ruby, chrome: { ...ruby.chrome, active: '#CFC6C8', onActive: '#14090C' }, decos: [] },
  'scrapbook-grid': {
    ...scrapbook,
    decos: [
      { img: 'scrapbook/gingham-left', w: 0.34, top: 0, left: 0 },
      { img: 'scrapbook/film-negative', w: 0.4, top: 0.07, right: -0.02 },
      { img: 'scrapbook/lace-corner', w: 0.34, top: 0, right: 0 },
      { img: 'scrapbook/flower-sprig', w: 0.065, top: 0.07, left: 0.63 },
      { img: 'scrapbook/gingham-bottom-left', w: 0.42, bottom: 0, left: 0 },
      { img: 'scrapbook/gingham-bottom-right', w: 0.2, bottom: 0, right: 0 },
      { img: 'scrapbook/flower-bunch', w: 0.18, bottom: 0.02, right: 0 },
    ],
  },
  'scrapbook-hero': {
    ...scrapbook,
    bg: '#B9CBD6',
    text: '#2A2A22',
    sub: 'rgba(42,42,34,0.7)',
    accent: '#2F4527',
    chrome: { header: '#26261F', pill: ['#FBF6EA', '#F0E8D5'], pillInk: '#26261F', nav: '#F8F2E4', navInk: '#26261F', active: '#2F4527', onActive: '#FFFFFF' },
    decos: [
      { img: 'scrapbook/leaves-top', w: 0.36, top: 0, right: 0 },
      { img: 'scrapbook/clover-field', w: 1, bottom: -0.03, left: 0 },
    ],
  },
  'bloom-grid': {
    ...bloom,
    decos: [
      { img: 'bloom/lace-top', w: 0.62, top: -0.005, left: 0 },
      { img: 'bloom/ribbon-pearl', w: 0.52, top: 0.05, right: -0.01 },
      { img: 'bloom/lace-side', w: 0.07, top: 0.5, left: -0.01 },
      { img: 'bloom/lace-side', w: 0.07, top: 0.5, right: -0.01, flipX: true },
      { img: 'bloom/lace-bottom', w: 1, bottom: -0.01, left: 0 },
      { img: 'bloom/flowers-bottom-left', w: 0.22, bottom: 0.07, left: -0.05 },
      { img: 'bloom/flowers-bottom-right', w: 0.16, bottom: 0, right: -0.02 },
    ],
  },
  'bloom-hero': { ...bloom, decos: [] },
  'graffiti-grid': {
    dark: true, bg: '#141414', text: '#FFFFFF', sub: 'rgba(255,255,255,0.72)', accent: '#D6F84C', onAccent: '#111111',
    panel: 'rgba(16,16,16,0.9)', panelBorder: '#E5202A', line: 'rgba(255,255,255,0.22)', surface: '#161616', radius: 14,
    chrome: { header: '#FFFFFF', headerFont: 'BarlowCondensed_800ExtraBold', pill: ['#FFFFFF', '#ECECEC'], pillInk: '#0E0E0E', nav: '#D9F56A', navInk: '#101010', active: '#0D0D0D', onActive: '#FFFFFF' },
    decos: [{ img: 'graffiti/spray-red-top', w: 0.36, top: 0, right: 0 }],
  },
  'graffiti-hero': {
    dark: false, bg: '#D6D4D2', text: '#101010', sub: 'rgba(16,16,16,0.7)', accent: '#111111', onAccent: '#FFFFFF',
    panel: 'rgba(255,255,255,0.92)', panelBorder: '#FFFFFF', line: 'rgba(16,16,16,0.2)', surface: '#EDEBE9', radius: 4,
    chrome: { header: '#101010', pill: ['#FFFFFF', '#ECECEC'], pillInk: '#101010', nav: '#F4F2F0', navInk: '#101010', active: '#0D0D0D', onActive: '#FFFFFF' },
    decos: [
      { img: 'graffiti/paint-red-top', w: 0.66, top: -0.01, right: -0.04 },
      { img: 'graffiti/paint-red-bottom', w: 1, bottom: 0.01, left: 0 },
    ],
  },
  'concrete-grid': { ...concrete, decos: [{ img: 'concrete/slab-top', w: 1, top: 0, left: 0 }] },
  'concrete-hero': { ...concrete, chrome: { ...concrete.chrome, nav: '#E6E8EC' }, decos: [] },
  'letter-grid': {
    dark: false, bg: '#4FA6F5', text: '#0E3F7A', sub: 'rgba(14,63,122,0.74)', accent: '#10467F', onAccent: '#FFFFFF',
    panel: 'rgba(248,242,228,0.95)', panelBorder: '#FFFDF6', line: 'rgba(14,63,122,0.22)', surface: '#F6F0E1', radius: 16,
    chrome: { header: '#0C3668', pill: ['#FBF6EA', '#F1EAD9'], pillInk: '#0E3F7A', nav: '#F7F1E3', navInk: '#0E3F7A', active: '#10467F', onActive: '#FFFFFF' },
    decos: [
      { img: 'letter/leaves-top-left', w: 0.17, top: -0.05, left: -0.07 },
      { img: 'letter/campus-bottom', w: 1, bottom: 0, left: 0 },
    ],
  },
  'letter-hero': {
    dark: false, bg: '#B9CCE4', text: '#15161A', sub: 'rgba(21,22,26,0.68)', accent: '#111111', onAccent: '#FFFFFF',
    panel: 'rgba(250,247,240,0.94)', panelBorder: '#FFFFFF', line: 'rgba(21,22,26,0.18)', surface: '#F4F1EA', radius: 14,
    chrome: { header: '#15161A', pill: ['#FDFBF6', '#F1EEE6'], pillInk: '#15161A', nav: '#F8F6F0', navInk: '#15161A', active: '#101014', onActive: '#FFFFFF' },
    decos: [],
  },
};
