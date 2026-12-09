// ./src/hooks/use_coins.ts

import { useState, useEffect, useCallback, useRef } from 'react';
import { play_coin_sound } from '../utils/audio';



export function useCoins(initial_coins: number) {
  const [coins, set_coins] = useState(initial_coins);
  const [floating_deltas, set_floating_deltas] = useState<FloatingDelta[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);


  const watch_coin_timers = () => {
    return () => {
      for (const timer of timers.current) {
        clearTimeout(timer);
      }
    };
  };


  useEffect(watch_coin_timers, []);


  const apply_coin_delta = (delta: number) => {
    if (delta === 0) {
      return;
    }
    set_coins((prev) => prev + delta);
    if (delta > 0) {
      play_coin_sound();
    }
    const delta_id = Date.now() + Math.random();
    set_floating_deltas((prev) => [...prev, { id: delta_id, amount: delta }]);


    const hide_coin_delta = () => {
      set_floating_deltas((prev) => prev.filter((d) => d.id !== delta_id));
      timers.current = timers.current.filter((item) => item !== timer);
    };


    const timer = setTimeout(hide_coin_delta, 1800);
    timers.current.push(timer);
  };


  const change_coins = useCallback(apply_coin_delta, []);


  const clear_coins = () => {
    set_coins(0);
  };


  const reset_coins = useCallback(clear_coins, []);

  return {
    coins,
    change_coins,
    reset_coins,
    floating_deltas
  };
}



export interface FloatingDelta {
  id: number;
  amount: number;
}
