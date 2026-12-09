// ./src/utils/stats_data.ts

const COUNT_FIELDS = {
  total_guesses: 'totalGuesses',
  total_correct: 'totalCorrect',
  total_errors: 'totalErrors',
  total_rounds: 'totalRounds',
  best_streak: 'bestStreak',
  current_streak: 'currentStreak'
} as const;



export function empty_stats(): StatsData {
  return {
    total_guesses: 0,
    total_correct: 0,
    total_errors: 0,
    total_rounds: 0,
    best_streak: 0,
    current_streak: 0,
    city_mistakes: {}
  };
}


function is_record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}


export function read_stats(value: unknown) {
  const stats = empty_stats();
  if (!is_record(value)) {
    return stats;
  }
  for (const key of Object.keys(COUNT_FIELDS) as (keyof typeof COUNT_FIELDS)[]) {
    const count = value[key] ?? value[COUNT_FIELDS[key]];
    if (typeof count === 'number' && Number.isSafeInteger(count) && count >= 0) {
      stats[key] = count;
    }
  }
  const mistakes = value.city_mistakes ?? value.cityMistakes;
  if (is_record(mistakes)) {
    for (const item of Object.values(mistakes)) {
      if (!is_record(item)) {
        continue;
      }
      if (
        typeof item.city !== 'string' ||
        typeof item.country !== 'string' ||
        typeof item.flag !== 'string'
      ) {
        continue;
      }
      if (typeof item.count !== 'number' || !Number.isSafeInteger(item.count) || item.count < 1) {
        continue;
      }
      const mistake = { city: item.city, country: item.country, flag: item.flag, count: item.count };
      const mistake_field = {
        value: mistake,
        enumerable: true,
        writable: true,
        configurable: true
      };

      Object.defineProperty(stats.city_mistakes, item.city, mistake_field);
    }
  }
  stats.total_guesses = stats.total_correct + stats.total_errors;
  stats.current_streak = Math.min(stats.current_streak, stats.total_correct);
  stats.best_streak = Math.max(stats.current_streak, Math.min(stats.best_streak, stats.total_correct));

  return stats;
}



export interface CityMistake {
  city: string;
  country: string;
  flag: string;
  count: number;
}


export interface StatsData {
  total_guesses: number;
  total_correct: number;
  total_errors: number;
  total_rounds: number;
  best_streak: number;
  current_streak: number;
  city_mistakes: Record<string, CityMistake>;
}
