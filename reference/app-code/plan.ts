// 料金プラン。本物の課金は billing.ts（RevenueCat）。キーがない環境では仮の動きで、支払いはしない。
// ・最初の1か月はお試しで、すべてのホームデザインを使える
// ・その後は基本の4つと、買ったデザインだけ。デザインは1つ300円
// ・推しは1人まで無料。サブスク（月480円／年3,800円）は全デザインと推しの登録し放題
import { createContext, useContext } from 'react';
import { Currency, currentCurrency } from './i18n';
import { Prices } from './billing';
import { ThemeId, THEMES } from './themes';

// 通貨ごとの価格（仮）。公開時は、ストアが国ごとに返す価格をそのまま出す
const PRICES: Record<Currency, { design: string; sub: string; year: string }> = {
  JPY: { design: '¥300', sub: '¥480', year: '¥3,800' },
  KRW: { design: '₩3,300', sub: '₩5,500', year: '₩44,000' },
  USD: { design: '$1.99', sub: '$3.99', year: '$31.99' },
  EUR: { design: '€1.99', sub: '€3.99', year: '€31.99' },
};
export const price = () => PRICES[currentCurrency()];

export type Plan = { trialStart: number; sub: boolean; owned: ThemeId[] };

export const newPlan = (): Plan => ({ trialStart: Date.now(), sub: false, owned: [] });

export function readPlan(saved: string | null): Plan | null {
  try {
    const p = saved ? (JSON.parse(saved) as Partial<Plan>) : null;
    return p && typeof p.trialStart === 'number' ? { trialStart: p.trialStart, sub: !!p.sub, owned: Array.isArray(p.owned) ? p.owned : [] } : null;
  } catch {
    return null;
  }
}

export function trialEnd(plan: Plan) {
  const end = new Date(plan.trialStart);
  end.setMonth(end.getMonth() + 1);
  return end;
}

export const inTrial = (plan: Plan) => new Date() < trialEnd(plan);

// 基本の4つ（画像素材ではないテイスト）はずっと無料
export const canUseTheme = (plan: Plan, id: ThemeId) => !THEMES[id].design || plan.sub || plan.owned.includes(id) || inTrial(plan);

export const canAddOshi = (plan: Plan, count: number) => count < 1 || plan.sub;

export type BuyStatus = 'ok' | 'cancelled' | 'failed';

export type PlanApi = {
  plan: Plan;
  real: boolean; // 本物の課金が使えるか（false のときは仮の動き）
  prices: Prices | null; // ストアが返す価格（取れたとき）
  buyTheme: (id: ThemeId) => Promise<BuyStatus>;
  subscribe: (yearly: boolean) => Promise<BuyStatus>;
  restore: () => Promise<boolean>; // 購入の復元。何か戻ったら true
  manage: () => void; // サブスクの管理画面
  setSub: (on: boolean) => void; // 仮の動きのときだけ使う
};

export const PlanContext = createContext<PlanApi | null>(null);

export function usePlan() {
  const api = useContext(PlanContext);
  if (!api) throw new Error('PlanContext がありません');
  return api;
}
