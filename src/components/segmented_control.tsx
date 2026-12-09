// ./src/components/segmented_control.tsx

import { useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { trigger_light_haptic } from '../utils/haptics';
import { GameMode } from '../types';

const OPTIONS: ModeOption[] = [
  { id: 'country_to_capital', label: 'Страна → Столица', icon: '🏛️' },
  { id: 'capital_to_country', label: 'Столица → Страна', icon: '🗺️' }
];



export function SegmentedControl(props: SegmentedControlProps) {
  const { mode, on_change } = props;
  const [moving, set_moving] = useState(false);
  const [pressed, set_pressed] = useState(false);
  const [preview, set_preview] = useState<GameMode | null>(null);
  const gesture = useRef({ x: 0, y: 0, active: false, dragged: false });
  const reduce_motion = useReducedMotion();
  const active_mode = preview ?? mode;
  const lens_motion = {
    x: active_mode === 'country_to_capital' ? '0%' : '100%',
    scaleX: (pressed || moving) && !reduce_motion ? 1.035 : 1,
    scaleY: (pressed || moving) && !reduce_motion ? 1.07 : 1
  };
  const lens_spring = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 };
  const still = { duration: 0 };


  const finish_motion = () => set_moving(false);


  function select_mode(next: GameMode) {
    if (next !== mode) {
      set_moving(true);
      trigger_light_haptic();
      on_change(next);
    }
  }


  const render_option = (option: ModeOption) => {
    const selected = mode === option.id;


    const choose_option = () => {
      if (gesture.current.dragged) {
        gesture.current.dragged = false;

        return;
      }
      select_mode(option.id);
    };

    return (
      <button
        key={option.id}
        type="button"
        role="radio"
        aria-checked={selected}
        tabIndex={selected ? 0 : -1}
        data-mode={option.id}
        onClick={choose_option}
        className="segment-option"
      >
        <span aria-hidden="true" className="segment-icon">
          {option.icon}
        </span>
        <span>{option.label}</span>
      </button>
    );
  };


  function begin_gesture(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }
    gesture.current = { x: event.clientX, y: event.clientY, active: true, dragged: false };
    set_pressed(true);
  }


  function move_gesture(event: React.PointerEvent<HTMLDivElement>) {
    const current = gesture.current;
    if (!current.active) {
      return;
    }
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.dragged && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) {
      current.dragged = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (current.dragged) {
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX - box.left < box.width / 2) {
        set_preview('country_to_capital');
      } else {
        set_preview('capital_to_country');
      }
    }
  }


  function end_gesture() {
    if (gesture.current.dragged && preview) {
      select_mode(preview);
    }
    gesture.current.active = false;
    set_pressed(false);
    set_preview(null);
  }


  function cancel_gesture() {
    gesture.current.active = false;
    gesture.current.dragged = false;
    set_pressed(false);
    set_preview(null);
  }


  function handle_keys(event: React.KeyboardEvent<HTMLDivElement>) {
    let next = mode;
    if (event.key === 'ArrowLeft' || event.key === 'Home') {
      next = OPTIONS[0].id;
    } else if (event.key === 'ArrowRight' || event.key === 'End') {
      next = OPTIONS[1].id;
    } else {
      return;
    }
    event.preventDefault();
    select_mode(next);
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-mode="${next}"]`)?.focus();
  }

  return (
    <div
      role="radiogroup"
      aria-label="Режим викторины"
      className="segment-track"
      data-pressed={pressed}
      onPointerDown={begin_gesture}
      onPointerMove={move_gesture}
      onPointerUp={end_gesture}
      onPointerCancel={cancel_gesture}
      onKeyDown={handle_keys}
    >
      <motion.span
        aria-hidden="true"
        className="segment-lens glass-pill"
        initial={false}
        onAnimationComplete={finish_motion}
        animate={lens_motion}
        transition={reduce_motion ? still : lens_spring}
      />
      {OPTIONS.map(render_option)}
    </div>
  );
}



interface ModeOption {
  id: GameMode;
  label: string;
  icon: string;
}


interface SegmentedControlProps {
  mode: GameMode;
  on_change: (mode: GameMode) => void;
}
