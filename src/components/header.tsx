// ./src/components/header.tsx

import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Coins } from 'lucide-react';
import { Screen } from '../types';
import { FloatingDelta } from '../hooks/use_coins';
import { trigger_light_haptic } from '../utils/haptics';



export function Header(props: HeaderProps) {
  const { coins, floating_deltas, current_screen, on_back, on_open_stats } = props;


  const render_delta = (delta: FloatingDelta) => (
    <motion.div
      key={delta.id}
      initial={{ opacity: 0, y: 0, scale: 0.7, x: 0 }}
      animate={{
        opacity: [0, 1, 1, 0],
        y: -28,
        scale: 1.05,
        x: delta.amount > 0 ? 6 : -6
      }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1.3, ease: 'easeOut' }}
      className={`absolute right-0 top-0 pointer-events-none text-[11px] font-black px-2 py-0.5 rounded-full shadow-lg ${
        delta.amount > 0 ? 'glass-green text-white' : 'bg-[#FF3B30] text-white shadow-red-500/30'
      }`}
    >
      {delta.amount > 0 ? `+${delta.amount}` : delta.amount}
    </motion.div>
  );

  return (
    <header className="app-header w-full px-4">
      <div className="max-w-md mx-auto flex items-center justify-between h-10">
        <div className="flex items-center min-w-[70px]">
          {current_screen !== 'menu' ? (
            <button
              type="button"
              onClick={() => {
                trigger_light_haptic();
                if (on_back) {
                  on_back();
                }
              }}
              className="min-h-[44px] flex items-center gap-0.5 -ml-2 text-[#007AFF] dark:text-[#0A84FF] active:opacity-40 transition-opacity select-none py-1 pr-2"
            >
              <ChevronLeft className="w-6 h-6 -mr-1 stroke-[2.5]" />
              <span className="text-[17px] font-normal leading-none tracking-tight">Назад</span>
            </button>
          ) : (
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.94 }}
              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
              onClick={() => {
                trigger_light_haptic();
                if (on_open_stats) {
                  on_open_stats();
                }
              }}
              className="glass-pill py-1 px-3 rounded-full text-xs font-semibold text-black dark:text-white active:opacity-75 transition-all"
            >
              <span>Статистика</span>
            </motion.button>
          )}
        </div>

        <div className="flex-1" />

        {current_screen !== 'statistics' && (
          <div className="relative flex items-center">
            <motion.div
              key={coins}
              initial={{ scale: 1 }}
              animate={{ scale: [1, 1.09, 1] }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
              className="glass-gold flex items-center gap-1.5 text-white dark:text-zinc-950 font-bold px-3 py-1 rounded-full select-none"
            >
              <Coins className="w-3.5 h-3.5 text-yellow-100 fill-yellow-200 dark:text-zinc-900 dark:fill-zinc-900 stroke-[2.5]" />
              <span className="text-xs font-mono tracking-tight text-white dark:text-zinc-950 font-bold">
                {coins}
              </span>
            </motion.div>

            <AnimatePresence>{floating_deltas.map(render_delta)}</AnimatePresence>
          </div>
        )}
      </div>
    </header>
  );
}



interface HeaderProps {
  coins: number;
  floating_deltas: FloatingDelta[];
  current_screen: Screen;
  on_back?: () => void;
  on_open_stats?: () => void;
}
