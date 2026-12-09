// ./src/components/main_menu.tsx

import { motion } from 'framer-motion';
import { Check, Play } from 'lucide-react';
import { Continent, Country, GameMode, APP_VERSION } from '../types';
import { SegmentedControl } from './segmented_control';
import { trigger_light_haptic, trigger_medium_haptic } from '../utils/haptics';

const CONTINENTS_LIST: ContinentInfo[] = [
  { id: 'europe', name: 'Европа', emoji: '🇪🇺' },
  { id: 'asia', name: 'Азия', emoji: '🌏' },
  { id: 'africa', name: 'Африка', emoji: '🌍' },
  { id: 'north_america', name: 'Северная Америка', emoji: '🌎' },
  { id: 'south_america', name: 'Южная Америка', emoji: '🌎' },
  { id: 'oceania', name: 'Океания', emoji: '🏝️' }
];



export function MainMenu(props: MainMenuProps) {
  const {
    all_countries,
    selected_continents,
    on_toggle_continent,
    on_select_all_continents,
    game_mode,
    on_change_game_mode,
    on_start_quiz
  } = props;
  const all_selected = selected_continents.length === CONTINENTS_LIST.length;
  const available_count = all_countries.filter((country) => selected_continents.includes(country.continent)).length;


  const render_continent = (continent: ContinentInfo, index: number) => {
    const is_selected = selected_continents.includes(continent.id);
    const count = all_countries.filter((c) => c.continent === continent.id).length;
    const is_last = index === CONTINENTS_LIST.length - 1;

    return (
      <div key={continent.id}>
        <motion.button
          whileTap={{ scale: 0.98 }}
          type="button"
          aria-pressed={is_selected}
          onClick={() => {
            trigger_light_haptic();
            on_toggle_continent(continent.id);
          }}
          className="w-full flex items-center justify-between px-4 py-2.5 active:bg-black/5 dark:active:bg-white/5 transition-colors text-left"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl leading-none" role="img" aria-label={continent.name}>
              {continent.emoji}
            </span>
            <div>
              <span className="text-[14px] font-semibold text-black dark:text-white">{continent.name}</span>
              <span className="text-[11px] text-[#8E8E93] dark:text-[#AEAEB2] ml-1.5">({count})</span>
            </div>
          </div>

          <motion.div
            animate={is_selected ? { scale: [1, 1.15, 1] } : {}}
            transition={{ duration: 0.25 }}
            className={`w-5 h-5 rounded-full flex items-center justify-center transition-all duration-150 border ${
              is_selected
                ? 'bg-[#007AFF] border-[#007AFF] text-white shadow-sm shadow-blue-500/30'
                : 'border-[#C7C7CC] dark:border-[#48484A] bg-transparent'
            }`}
          >
            {is_selected && <Check className="w-3 h-3 stroke-[3]" />}
          </motion.div>
        </motion.button>
        {!is_last && <div className="w-full border-t border-black/[0.06] dark:border-white/[0.08]" />}
      </div>
    );
  };

  return (
    <div className="main-menu min-h-full flex-1 w-full max-w-md mx-auto px-4 pb-[max(env(safe-area-inset-bottom),8px)] flex flex-col justify-between select-none">
      <div className="menu-hero flex-1 flex flex-col items-center justify-center text-center py-3">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
          className="relative w-20 h-20 rounded-3xl overflow-hidden shadow-xl shadow-blue-500/25 border border-white/40 dark:border-white/20 flex items-center justify-center bg-[#1C61B8]"
        >
          <img
            src="/icon.png"
            alt="CapitalQuiz Logo"
            className="w-full h-full object-cover select-none"
            draggable={false}
          />
        </motion.div>

        <h1 className="mt-2.5 text-2xl font-extrabold tracking-tight text-black dark:text-white drop-shadow-sm">
          CapitalQuiz
        </h1>
      </div>

      <div className="flex flex-col gap-1.5 py-1">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93] dark:text-[#AEAEB2]">
            Континенты
          </span>
          <button
            type="button"
            onClick={() => {
              trigger_light_haptic();
              on_select_all_continents();
            }}
            className="text-[11px] font-semibold text-[#007AFF] dark:text-[#0A84FF] active:opacity-60 transition"
          >
            {all_selected ? 'Снять все' : 'Выбрать все'}
          </button>
        </div>

        <div className="glass-panel rounded-3xl overflow-hidden">{CONTINENTS_LIST.map(render_continent)}</div>
      </div>

      <div className="flex flex-col pt-2">
        <SegmentedControl mode={game_mode} on_change={on_change_game_mode} />

        <div className="mt-3 flex flex-col items-center gap-1">
          <motion.button
            whileHover={available_count > 0 ? { scale: 1.02 } : {}}
            whileTap={available_count > 0 ? { scale: 0.96 } : {}}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            disabled={available_count === 0}
            onClick={() => {
              trigger_medium_haptic();
              on_start_quiz();
            }}
            className={`w-full py-4 px-6 rounded-full font-bold text-base flex items-center justify-center gap-2 transition-all ${
              available_count > 0
                ? 'glass-blue text-white cursor-pointer active:brightness-95'
                : 'bg-gray-300 dark:bg-[#2C2C2E] text-gray-500 dark:text-gray-400 opacity-50 cursor-not-allowed shadow-none'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Начать</span>
          </motion.button>

          <span className="text-[10px] sm:text-[11px] font-medium text-[#8E8E93] dark:text-[#AEAEB2]/70 tracking-wide select-none leading-none pt-0.5">
            CapitalQuiz {APP_VERSION}, Egor Urban
          </span>
        </div>
      </div>
    </div>
  );
}



interface MainMenuProps {
  all_countries: Country[];
  selected_continents: Continent[];
  on_toggle_continent: (continent: Continent) => void;
  on_select_all_continents: () => void;
  game_mode: GameMode;
  on_change_game_mode: (mode: GameMode) => void;
  on_start_quiz: () => void;
}


interface ContinentInfo {
  id: Continent;
  name: string;
  emoji: string;
}
