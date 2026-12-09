// ./src/hooks/use_stats.ts

import { useState, useCallback } from 'react';
import { Country } from '../types';
import { StatsData } from '../utils/stats_data';



export function useStats(initial_stats: StatsData) {
  const [stats, set_stats] = useState(initial_stats);


  const apply_answer = (is_correct: boolean, country: Country) => {
    const update_answer_stats = (prev: StatsData) => {
      const new_total_guesses = prev.total_guesses + 1;
      let new_total_correct = prev.total_correct;
      let new_total_errors = prev.total_errors;
      let new_current_streak = prev.current_streak;
      let new_best_streak = prev.best_streak;
      const new_city_mistakes = { ...prev.city_mistakes };
      if (is_correct) {
        new_total_correct += 1;
        new_current_streak += 1;
        if (new_current_streak > new_best_streak) {
          new_best_streak = new_current_streak;
        }
      } else {
        new_total_errors += 1;
        new_current_streak = 0;
        const current_count = new_city_mistakes[country.capital]?.count || 0;
        new_city_mistakes[country.capital] = {
          city: country.capital,
          country: country.name,
          flag: country.flag,
          count: current_count + 1
        };
      }

      return {
        ...prev,
        total_guesses: new_total_guesses,
        total_correct: new_total_correct,
        total_errors: new_total_errors,
        current_streak: new_current_streak,
        best_streak: new_best_streak,
        city_mistakes: new_city_mistakes
      };
    };


    set_stats(update_answer_stats);
  };


  const record_answer = useCallback(apply_answer, []);


  const add_round = () => {
    const update_round_count = (prev: StatsData) => ({
      ...prev,
      total_rounds: prev.total_rounds + 1
    });


    set_stats(update_round_count);
  };


  const record_round_complete = useCallback(add_round, []);

  return {
    stats,
    record_answer,
    record_round_complete
  };
}
