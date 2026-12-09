// ./src/hooks/use_quiz_round.ts

import { useEffect, useRef, useState } from 'react';
import { Country, GameMode, RoundSummary } from '../types';
import { normalize_answer } from '../game/answers';
import { add_answer, create_summary } from '../game/round_state';
import { trigger_error_haptic, trigger_medium_haptic, trigger_success_haptic } from '../utils/haptics';
import { play_error_sound, play_success_sound } from '../utils/audio';



export function useQuizRound(options: QuizOptions) {
  const { countries, game_mode, coins, paused, on_coins_change, on_record_answer } = options;
  const [current_index, set_current_index] = useState(0);
  const [input_value, set_input_value] = useState('');
  const [status, set_status] = useState('pending');
  const [revealed_hint, set_revealed_hint] = useState(false);
  const [is_hint_modal_open, set_is_hint_modal_open] = useState(false);
  const [is_surrender_modal_open, set_is_surrender_modal_open] = useState(false);
  const summary = useRef(create_summary(countries.length));
  const locked = useRef(false);
  const hint_used = useRef(false);
  const callbacks = useRef(options);
  callbacks.current = options;
  const current_country = countries[current_index];
  let target = '';
  if (current_country) {
    if (game_mode === 'country_to_capital') {
      target = current_country.capital;
    } else {
      target = current_country.name;
    }
  }
  const answer_length = target.trim().length;
  const is_success = status === 'correct';
  const is_surrendered = status === 'wrong' || status === 'surrendered';
  const can_buy_hint = coins >= 2;


  const watch_transition = () => {
    if (status === 'pending' || paused) {
      return;
    }
    let delay = 1600;
    if (status === 'correct') {
      delay = 1300;
    }


    const next_question = () => {
      if (current_index + 1 === countries.length) {
        callbacks.current.on_finish_quiz(summary.current);
      } else {
        locked.current = false;
        hint_used.current = false;
        set_current_index((index) => index + 1);
        set_input_value('');
        set_revealed_hint(false);
        set_status('pending');
      }
    };


    const timer = window.setTimeout(next_question, delay);

    return () => window.clearTimeout(timer);
  };


  useEffect(watch_transition, [status, paused, current_index, countries.length]);


  function record_answer(correct: boolean, next_status: string) {
    if (locked.current || paused || !current_country) {
      return;
    }
    locked.current = true;
    summary.current = add_answer(summary.current, current_country, correct, answer_length);
    on_record_answer?.(correct, current_country);
    let delta = -answer_length;
    if (correct) {
      delta = answer_length;
      trigger_success_haptic();
      play_success_sound();
    } else {
      trigger_error_haptic();
      play_error_sound();
    }
    on_coins_change(delta);
    set_status(next_status);
  }


  function handle_check_answer() {
    if (!input_value.trim()) {
      trigger_error_haptic();

      return;
    }
    const correct = normalize_answer(input_value) === normalize_answer(target);
    let next_status = 'wrong';
    if (correct) {
      next_status = 'correct';
    }
    record_answer(correct, next_status);
  }


  function handle_confirm_hint() {
    set_is_hint_modal_open(false);
    if (!can_buy_hint || hint_used.current || locked.current || paused) {
      return;
    }
    hint_used.current = true;
    trigger_medium_haptic();
    summary.current = { ...summary.current, coins_delta: summary.current.coins_delta - 2 };
    on_coins_change(-2);
    set_revealed_hint(true);
  }


  function handle_confirm_surrender() {
    set_is_surrender_modal_open(false);
    record_answer(false, 'surrendered');
  }

  return {
    current_index,
    input_value,
    set_input_value,
    revealed_hint,
    is_success,
    is_surrendered,
    is_wrong: status === 'wrong',
    is_shaking: status === 'wrong',
    is_flipped: is_success || is_surrendered,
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
  };
}



interface QuizOptions {
  countries: Country[];
  game_mode: GameMode;
  coins: number;
  paused: boolean;
  on_finish_quiz: (summary: RoundSummary) => void;
  on_coins_change: (delta: number) => void;
  on_record_answer?: (correct: boolean, country: Country) => void;
}
