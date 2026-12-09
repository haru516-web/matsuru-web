// 料金プラン。いまは仮で、実際の支払いはしない（公開前にストアの課金に差し替える）。
// ・最初の1か月はお試しで、すべてのホームデザインを使える
// ・その後は基本の4つと、買ったデザインだけ。デザインは1つ300円
// ・推しは1人まで無料。サブスク（月500円）は全デザインと推しの登録し放題
import { createContext, useContext } from 'react';
import { Currency, currentCurrency } from './i18n';
import { ThemeId, THEMES } from './themes';

// 通貨ごとの価格（仮）。公開時は、ストアが国ごとに返す価格をそのまま出す
const PRICES: Record<Currency, { design: string; sub: string }> = {
  JPY: { design: '¥300', sub: '¥500' },
  KRW: { design: '₩3,300', sub: '₩5,500' },
  USD: { design: '$1.99', sub: '$3.49' },
  EUR: { design: '€1.99', sub: '€3.49' },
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

export type PlanApi = {
  plan: Plan;
  buyTheme: (id: ThemeId) => void;
  setSub: (on: boolean) => void;
};

export const PlanContext = createContext<PlanApi | null>(null);

export function usePlan() {
  const api = useContext(PlanContext);
  if (!api) throw new Error('PlanContext がありません');
  return api;
}
