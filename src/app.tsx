// ./src/app.tsx

import { useEffect, useRef, useState } from 'react';
import { Continent, Country, GameMode, Screen, RoundSummary } from './types';
import { Header } from './components/header';
import { MainMenu } from './components/main_menu';
import { QuizScreen } from './components/quiz_screen';
import { ResultsScreen } from './components/results_screen';
import { AppleAlert } from './components/apple_alert';
import { StatisticsScreen } from './components/statistics_screen';
import { GlassEffects } from './components/glass_effects';
import { useCountries } from './hooks/use_countries';
import { useViewport } from './hooks/use_viewport';
import { useCoins } from './hooks/use_coins';
import { useTheme } from './hooks/use_theme';
import { useStats } from './hooks/use_stats';
import { load_save, write_save } from './utils/save_storage';

const ALL_CONTINENTS: Continent[] = ['europe', 'asia', 'africa', 'north_america', 'south_america', 'oceania'];



function shuffle_deck<T>(array: T[]) {
  const deck = [...array];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  return deck;
}


export function App() {
  const all_countries = useCountries();
  useViewport();
  const main_panel = useRef<HTMLElement>(null);
  const [current_screen, set_current_screen] = useState<Screen>('menu');
  const [selected_continents, set_selected_continents] = useState<Continent[]>(ALL_CONTINENTS);
  const [game_mode, set_game_mode] = useState<GameMode>('country_to_capital');
  const [active_deck, set_active_deck] = useState<Country[]>([]);
  const [round_summary, set_round_summary] = useState<RoundSummary | null>(null);
  const [is_exit_quiz_modal_open, set_is_exit_quiz_modal_open] = useState(false);
  const [saved] = useState(load_save);
  const { coins, change_coins, floating_deltas } = useCoins(saved.coins);
  const { stats, record_answer, record_round_complete } = useStats(saved.stats);
  const [save_failed, set_save_failed] = useState(false);


  const sync_save = () => {
    set_save_failed(!write_save({ coins, stats }));
  };


  const reset_scroll = () => {
    if (main_panel.current) {
      main_panel.current.scrollTop = 0;
    }
  };


  useEffect(reset_scroll, [current_screen]);
  useEffect(sync_save, [coins, stats]);
  useTheme();


  const handle_toggle_continent = (continent: Continent) => {
    const update_continents = (prev: Continent[]) => {
      if (prev.includes(continent)) {
        return prev.filter((c) => c !== continent);
      } else {
        return [...prev, continent];
      }
    };


    set_selected_continents(update_continents);
  };


  const handle_select_all_continents = () => {
    if (selected_continents.length === ALL_CONTINENTS.length) {
      set_selected_continents([]);
    } else {
      set_selected_continents(ALL_CONTINENTS);
    }
  };


  const handle_start_quiz = () => {
    const filtered = all_countries.filter((c) => selected_continents.includes(c.continent));
    if (filtered.length === 0) {
      return;
    }
    const shuffled = shuffle_deck(filtered);
    set_active_deck(shuffled);
    set_current_screen('quiz');
  };


  const handle_finish_quiz = (round_stats: { total: number; correct: number; incorrect: number; coins_delta: number; errors: Country[]; }) => {
    const accuracy = round_stats.total > 0 ? Math.round((round_stats.correct / round_stats.total) * 100) : 0;
    const next_summary = {
      ...round_stats,
      accuracy
    };

    set_round_summary(next_summary);
    record_round_complete();
    set_current_screen('results');
  };


  const handle_request_back = () => {
    if (current_screen === 'quiz') {
      set_is_exit_quiz_modal_open(true);
    } else if (current_screen === 'results' || current_screen === 'statistics') {
      set_current_screen('menu');
    }
  };


  const handle_confirm_exit_quiz = () => {
    set_is_exit_quiz_modal_open(false);
    set_active_deck([]);
    set_current_screen('menu');
  };

  return (
    <div className="app-shell text-[#1C1C1E] dark:text-[#F2F2F7] select-none">
      <GlassEffects />
      <div className="relative z-10 flex flex-col min-h-0 h-full w-full pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)]">
        <Header
          coins={coins}
          floating_deltas={floating_deltas}
          current_screen={current_screen}
          on_back={handle_request_back}
          on_open_stats={() => set_current_screen('statistics')}
        />

        {save_failed && (
          <p role="status" className="px-4 text-center text-sm text-red-600">
            Не удалось сохранить прогресс. Проверьте доступ к хранилищу браузера.
          </p>
        )}
        <main
          ref={main_panel}
          className="app-main flex-1 min-h-0 w-full flex flex-col overflow-y-auto overflow-x-hidden scroll-touch"
        >
          {current_screen === 'statistics' && (
            <StatisticsScreen stats={stats} on_back={handle_request_back} />
          )}
          {current_screen === 'menu' && (
            <MainMenu
              all_countries={all_countries}
              selected_continents={selected_continents}
              on_toggle_continent={handle_toggle_continent}
              on_select_all_continents={handle_select_all_continents}
              game_mode={game_mode}
              on_change_game_mode={set_game_mode}
              on_start_quiz={handle_start_quiz}
            />
          )}

          {current_screen === 'quiz' && (
            <QuizScreen
              countries={active_deck.length > 0 ? active_deck : all_countries}
              coins={coins}
              paused={is_exit_quiz_modal_open}
              game_mode={game_mode}
              on_finish_quiz={handle_finish_quiz}
              on_coins_change={change_coins}
              on_record_answer={record_answer}
            />
          )}

          {current_screen === 'results' && round_summary && (
            <ResultsScreen
              summary={round_summary}
              on_play_again={handle_start_quiz}
              on_exit={() => set_current_screen('menu')}
            />
          )}
        </main>

        <AppleAlert
          is_open={is_exit_quiz_modal_open}
          title="Прервать раунд?"
          message="Выйти в меню? Итоги раунда будут сброшены. Монеты и общая статистика сохранятся."
          confirm_text="Выйти"
          cancel_text="Продолжить"
          is_destructive={true}
          on_confirm={handle_confirm_exit_quiz}
          on_cancel={() => set_is_exit_quiz_modal_open(false)}
        />
      </div>
    </div>
  );
}



export default App;
