// ./src/components/quiz_screen.tsx

import { useRef } from 'react';
import { useQuizRound } from '../hooks/use_quiz_round';
import { generate_hint } from '../game/answers';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { Country, GameMode } from '../types';
import { AppleAlert } from './apple_alert';
import { trigger_light_haptic } from '../utils/haptics';
import { play_tap_sound } from '../utils/audio';



export function QuizScreen(props: QuizScreenProps) {
  const { countries, coins, paused, game_mode, on_finish_quiz, on_coins_change, on_record_answer } = props;
  const round_options = {
    countries,
    game_mode,
    on_finish_quiz,
    on_coins_change,
    on_record_answer,
    paused,
    coins
  };

  const round = useQuizRound(round_options);
  const {
    current_index,
    input_value,
    set_input_value,
    revealed_hint,
    is_success,
    is_surrendered,
    is_wrong,
    is_shaking,
    is_flipped,
    is_hint_modal_open,
    set_is_hint_modal_open,
    is_surrender_modal_open,
    set_is_surrender_modal_open,
    handle_check_answer,
    handle_confirm_hint,
    handle_confirm_surrender,
    current_country,
    answer_length,
    can_buy_hint
  } = round;
  const input_ref = useRef<HTMLInputElement>(null);
  if (!current_country) {
    return <p className="p-4 text-center">Нет вопросов для выбранных континентов.</p>;
  }

  return (
    <div className="min-h-full flex-1 w-full max-w-md mx-auto px-5 pb-[max(env(safe-area-inset-bottom),12px)] flex flex-col justify-between select-none">
      <div className="flex-1 flex flex-col items-center justify-center text-center my-auto py-2">
        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8E8E93] dark:text-[#8E8E93] mb-1.5 drop-shadow-sm">
          {current_country.continent === 'europe' && 'Европа'}
          {current_country.continent === 'asia' && 'Азия'}
          {current_country.continent === 'africa' && 'Африка'}
          {current_country.continent === 'north_america' && 'Северная Америка'}
          {current_country.continent === 'south_america' && 'Южная Америка'}
          {current_country.continent === 'oceania' && 'Океания'}
        </div>

        {game_mode === 'country_to_capital' ? (
          <div className="flex flex-col items-center">
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className="text-7xl sm:text-8xl select-none my-1 drop-shadow-md leading-tight"
              role="img"
              aria-label={current_country.name}
            >
              {current_country.flag}
            </motion.div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white tracking-tight mt-1 text-center drop-shadow-sm">
              {current_country.name}
            </h2>

            <div className="h-8 mt-2 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {is_success ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 3, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="glass-green text-white px-3.5 py-1 rounded-full text-sm font-bold flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>{current_country.capital}</span>
                  </motion.div>
                ) : is_surrendered ? (
                  <motion.div
                    key="surrendered"
                    initial={{ opacity: 0, y: 3, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="bg-red-500/90 text-white px-3.5 py-1 rounded-full text-sm font-bold shadow-md shadow-red-500/30"
                  >
                    Столица: {current_country.capital}
                  </motion.div>
                ) : revealed_hint ? (
                  <motion.div
                    key="hint"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-pill px-3 py-0.5 rounded-full text-amber-600 dark:text-amber-400 font-mono font-bold tracking-widest text-xs"
                  >
                    {generate_hint(current_country.capital)}
                  </motion.div>
                ) : (
                  <div className="text-xs font-medium text-[#8E8E93] dark:text-[#AEAEB2]">
                    Назовите столицу
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center">
            <div className="quiz-flag-bubble my-3 perspective-1000">
              <motion.div
                key={current_index}
                className="w-full h-full relative transform-style-3d cursor-default"
                initial={{ rotateY: 0 }}
                animate={{ rotateY: is_flipped ? 180 : 0 }}
                transition={{ duration: 0.5, type: 'spring', stiffness: 260, damping: 20 }}
              >
                <div className="quiz-flag-face backface-hidden flex items-center justify-center glass-panel shadow-md">
                  <span className="text-5xl font-black text-[#007AFF] dark:text-[#0A84FF]">?</span>
                </div>

                <div
                  className="quiz-flag-face backface-hidden flex items-center justify-center glass-panel shadow-md"
                  style={{ transform: 'rotateY(180deg)' }}
                >
                  {is_flipped || is_success || is_surrendered ? (
                    <span className="text-6xl drop-shadow" role="img" aria-label={current_country.name}>
                      {current_country.flag}
                    </span>
                  ) : null}
                </div>
              </motion.div>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white tracking-tight mt-1 text-center drop-shadow-sm">
              {current_country.capital}
            </h2>

            <div className="h-8 mt-2 flex items-center justify-center">
              <AnimatePresence mode="wait">
                {is_success ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: 3, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="glass-green text-white px-3.5 py-1 rounded-full text-sm font-bold flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                    <span>{current_country.name}</span>
                  </motion.div>
                ) : is_surrendered ? (
                  <motion.div
                    key="surrendered"
                    initial={{ opacity: 0, y: 3, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    className="bg-red-500/90 text-white px-3.5 py-1 rounded-full text-sm font-bold shadow-md shadow-red-500/30"
                  >
                    Страна: {current_country.name}
                  </motion.div>
                ) : revealed_hint ? (
                  <motion.div
                    key="hint"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-pill px-3 py-0.5 rounded-full text-amber-600 dark:text-amber-400 font-mono font-bold tracking-widest text-xs"
                  >
                    {generate_hint(current_country.name)}
                  </motion.div>
                ) : (
                  <div className="text-xs font-medium text-[#8E8E93] dark:text-[#AEAEB2]">
                    Назовите страну
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>

      <div className="quiz-controls w-full flex flex-col gap-3 pb-2 pt-2">
        <motion.div
          animate={is_shaking ? { x: [-8, 8, -6, 6, -3, 3, 0] } : {}}
          transition={{ duration: 0.35 }}
          className="relative w-full"
        >
          <input
            ref={input_ref}
            type="text"
            aria-label={game_mode === 'country_to_capital' ? 'Столица' : 'Страна'}
            value={input_value}
            disabled={is_success || is_surrendered}
            onChange={(e) => {
              set_input_value(e.target.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handle_check_answer();
              }
            }}
            placeholder={game_mode === 'country_to_capital' ? 'Введите столицу...' : 'Введите страну...'}
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="words"
            spellCheck="false"
            className={`w-full py-3.5 pl-5 pr-11 rounded-full text-black dark:text-white placeholder-[#8E8E93] font-medium text-base transition-all duration-200 outline-none text-center ${
              is_wrong
                ? 'border border-[#FF3B30] ring-4 ring-[#FF3B30]/20 bg-red-500/10'
                : 'glass-pill focus:border-[#007AFF] focus:ring-4 focus:ring-[#007AFF]/20'
            }`}
          />

          {input_value.length > 0 && !is_success && !is_surrendered && (
            <button
              type="button"
              onClick={() => {
                trigger_light_haptic();
                set_input_value('');
                input_ref.current?.focus();
              }}
              aria-label="Очистить ответ"
              className="absolute right-3.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#8E8E93]/30 dark:bg-[#8E8E93]/40 flex items-center justify-center text-white active:opacity-60 transition"
            >
              <X className="w-3.5 h-3.5 stroke-[2.5]" />
            </button>
          )}
        </motion.div>

        <div className="w-full flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            disabled={revealed_hint || is_success || is_surrendered || !can_buy_hint}
            onClick={() => {
              trigger_light_haptic();
              set_is_hint_modal_open(true);
            }}
            className={`glass-pill w-12 h-12 min-w-[48px] rounded-full flex items-center justify-center transition-all ${
              revealed_hint
                ? 'opacity-50 text-amber-500 cursor-not-allowed'
                : 'text-amber-500 font-bold active:opacity-80'
            }`}
            title="Подсказка (-2 монеты)"
          >
            <span className="text-xl font-bold font-mono">?</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            disabled={is_success || is_surrendered}
            onClick={() => {
              play_tap_sound();
              handle_check_answer();
            }}
            className={`flex-1 h-12 px-6 rounded-full font-bold text-base flex items-center justify-center gap-2 transition-all ${
              is_success
                ? 'glass-green text-white'
                : is_surrendered
                  ? 'bg-[#FF3B30] text-white shadow-md shadow-red-500/30'
                  : 'glass-blue text-white active:brightness-95'
            }`}
          >
            {is_success ? (
              <>
                <Check className="w-5 h-5 stroke-[2.5]" />
                <span>Верно! (+{answer_length})</span>
              </>
            ) : is_surrendered ? (
              <>
                <X className="w-5 h-5 stroke-[2.5]" />
                <span>Неверно (-{answer_length})</span>
              </>
            ) : (
              <span>Проверить</span>
            )}
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.93 }}
            transition={{ type: 'spring', stiffness: 450, damping: 25 }}
            disabled={is_success || is_surrendered}
            onClick={() => {
              trigger_light_haptic();
              set_is_surrender_modal_open(true);
            }}
            className="glass-pill w-12 h-12 min-w-[48px] rounded-full flex items-center justify-center text-[#FF3B30] active:opacity-80 transition-all"
            title={`Сдаться (-${answer_length} монет)`}
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </motion.button>
        </div>

        <div className="w-full text-center pt-2">
          <span className="text-xs font-semibold tracking-wider text-[#8E8E93] dark:text-[#AEAEB2]">
            {current_index + 1} / {countries.length}
          </span>
        </div>
      </div>

      <AppleAlert
        is_open={is_hint_modal_open}
        title="Подсказка"
        message="Потратить 2 монетки на подсказку? Будут открыты первая и последняя буквы ответа."
        confirm_text="Купить (-2)"
        cancel_text="Отмена"
        on_confirm={handle_confirm_hint}
        on_cancel={() => set_is_hint_modal_open(false)}
      />

      <AppleAlert
        is_open={is_surrender_modal_open}
        title="Сдаться?"
        message={`С вашего счёта спишется ${answer_length} монеток, а вопрос будет помечен как неугаданный.`}
        confirm_text={`Сдаться (-${answer_length})`}
        cancel_text="Продолжить"
        is_destructive={true}
        on_confirm={handle_confirm_surrender}
        on_cancel={() => set_is_surrender_modal_open(false)}
      />
    </div>
  );
}



interface QuizScreenProps {
  countries: Country[];
  coins: number;
  paused: boolean;
  game_mode: GameMode;
  on_finish_quiz: (stats: {
    total: number;
    correct: number;
    incorrect: number;
    coins_delta: number;
    errors: Country[];
  }) => void;
  on_coins_change: (amount: number) => void;
  on_record_answer?: (is_correct: boolean, country: Country) => void;
}
