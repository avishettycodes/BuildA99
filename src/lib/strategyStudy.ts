import data from '../data/strategyStudy.json';
import type { StrategyStudy } from './studyTypes';

export const strategyStudy = data as StrategyStudy;
export const studyTotals = strategyStudy.cases.reduce((total, item) => ({
  higher: total.higher + item.higher,
  tied: total.tied + item.tied,
  lower: total.lower + item.lower,
}), { higher: 0, tied: 0, lower: 0 });
export const unchangedMedians = strategyStudy.cases.filter(item => item.largest.median === item.forecast.median).length;
