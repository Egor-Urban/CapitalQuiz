// ./src/game/round_state.ts

import { Country, RoundSummary } from '../types';



export function create_summary(total: number): RoundSummary {
  return { total, correct: 0, incorrect: 0, accuracy: 0, coins_delta: 0, errors: [] };
}


export function add_answer(summary: RoundSummary, country: Country, correct: boolean, points: number) {
  const next = { ...summary, errors: [...summary.errors] };
  if (correct) {
    next.correct += 1;
    next.coins_delta += points;
  } else {
    next.incorrect += 1;
    next.coins_delta -= points;
    next.errors.push(country);
  }
  next.accuracy = Math.round((next.correct / next.total) * 100);

  return next;
}
