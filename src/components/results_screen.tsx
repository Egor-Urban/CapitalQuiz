// ./src/components/results_screen.tsx

import confetti from 'canvas-confetti';
import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, Percent, Coins, RotateCcw, Home } from 'lucide-react';
import { Country, RoundSummary } from '../types';
import { trigger_light_haptic, trigger_medium_haptic } from '../utils/haptics';



export function ResultsScreen(props: ResultsScreenProps) {
  const { summary, on_play_again, on_exit } = props;


  const show_confetti = () => {
    if (summary.accuracy >= 50) {
      const confetti_options = {
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#007AFF', '#34C759', '#FFD700', '#FF2D55', '#AF52DE']
      };

      confetti(confetti_options);
    }
  };


  useEffect(show_confetti, [summary.accuracy]);


  const render_country = (country: Country, index: number) => (
              <div
                key={country.id + '-' + index}
                className="flex items-center justify-between px-4 py-2.5 active:bg-black/5 dark:active:bg-white/5 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xl" role="img" aria-label={country.name}>
                    {country.flag}
                  </span>
                  <div className="text-[14px] font-semibold text-black dark:text-white">{country.name}</div>
                </div>
                <div className="text-[14px] font-bold text-[#007AFF] dark:text-[#0A84FF]">
                  {country.capital}
                </div>
              </div>
            );

  return (
    <div className="results-screen min-h-full flex-1 w-full max-w-md mx-auto px-4 pb-[var(--page-bottom)] flex flex-col justify-between select-none">
      <div className="text-left pt-2 pb-1 px-0.5">
        <h1 className="text-2xl font-extrabold text-black dark:text-white tracking-tight drop-shadow-sm">
          Раунд завершен
        </h1>
      </div>

      {summary.accuracy < 40 && (
        <div className="poor-result">
          <div className="tema-portrait">
            <img src="/tema.svg" alt="Тёма" width="160" height="160" />
          </div>
          <p>Тёма тобой недоволен...</p>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2 py-1">
        <motion.div
          whileHover={{ y: -2 }}
          className="glass-panel rounded-2xl p-2.5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-[#34C759]">
            <Trophy className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E8E93]">Угадано</span>
          </div>
          <div className="mt-1">
            <div className="text-base sm:text-lg font-black text-black dark:text-white leading-tight">
              {summary.correct}
              <span className="text-xs font-semibold text-[#8E8E93] ml-1">из {summary.total}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="glass-panel rounded-2xl p-2.5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-[#007AFF] dark:text-[#0A84FF]">
            <Percent className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E8E93]">Точность</span>
          </div>
          <div className="mt-1">
            <div className="text-base sm:text-lg font-black text-black dark:text-white leading-tight">
              {summary.accuracy}%
            </div>
          </div>
        </motion.div>

        <motion.div
          whileHover={{ y: -2 }}
          className="glass-panel rounded-2xl p-2.5 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between text-amber-500">
            <Coins className="w-3.5 h-3.5 stroke-[2.5]" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8E8E93]">Монеты</span>
          </div>
          <div className="mt-1">
            <div
              className={`text-base sm:text-lg font-black leading-tight ${
                summary.coins_delta >= 0
                  ? 'text-[#34C759] dark:text-[#30D158]'
                  : 'text-[#FF3B30] dark:text-[#FF453A]'
              }`}
            >
              {summary.coins_delta >= 0 ? `+${summary.coins_delta}` : summary.coins_delta}
            </div>
          </div>
        </motion.div>
      </div>

      {summary.errors.length > 0 ? (
        <div className="results-errors flex-1 min-h-0 flex flex-col gap-1.5 my-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93] dark:text-[#AEAEB2] px-1">
            Нужно повторить
          </span>

          <div className="results-error-list flex-1 min-h-0 overflow-y-auto glass-panel rounded-3xl divide-y divide-black/[0.06] dark:divide-white/[0.08]">
            {summary.errors.map(render_country)}
          </div>
        </div>
      ) : (
        <div className="flex-1" />
      )}

      <div className="flex flex-col gap-2.5 pt-2 pb-1">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 450, damping: 25 }}
          onClick={() => {
            trigger_medium_haptic();
            on_play_again();
          }}
          className="glass-blue w-full py-3.5 px-6 rounded-full text-white font-bold text-base flex items-center justify-center gap-2 active:brightness-95 transition-all"
        >
          <RotateCcw className="w-4 h-4 stroke-[2.5]" />
          <span>Сыграть снова</span>
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 450, damping: 25 }}
          onClick={() => {
            trigger_light_haptic();
            on_exit();
          }}
          className="glass-pill w-full py-3 px-6 rounded-full text-black dark:text-white font-semibold text-base flex items-center justify-center gap-2 active:opacity-75 transition-all"
        >
          <Home className="w-4 h-4 opacity-75" />
          <span>Выход в меню</span>
        </motion.button>
      </div>
    </div>
  );
}



interface ResultsScreenProps {
  summary: RoundSummary;
  on_play_again: () => void;
  on_exit: () => void;
}
