// ./src/components/apple_alert.tsx

import { useDialog } from '../hooks/use_dialog';
import { motion, AnimatePresence } from 'framer-motion';
import { trigger_light_haptic, trigger_medium_haptic } from '../utils/haptics';
import { useModalStatusBar } from '../utils/status_bar';



export function AppleAlert(props: AppleAlertProps) {
  const {
    is_open,
    title,
    message,
    confirm_text = 'Подтвердить',
    cancel_text = 'Отмена',
    is_destructive = false,
    on_confirm,
    on_cancel
  } = props;
  useModalStatusBar(is_open);
  const { panel, title_id } = useDialog(is_open, on_cancel);

  return (
    <AnimatePresence>
      {is_open && (
        <div className="app-modal z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="dialog-backdrop absolute inset-0 bg-black/60 dark:bg-black/75"
            onClick={() => {
              trigger_light_haptic();
              on_cancel();
            }}
          />

          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={title_id}
            tabIndex={-1}
            data-dialog-panel
            initial={{ opacity: 0, scale: 0.92, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 10 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-[285px] sm:max-w-[320px] rounded-3xl dialog-panel shadow-2xl text-center overflow-hidden z-10 gpu-layer"
          >
            <div className="px-5 pt-5 pb-4">
              <h3
                id={title_id}
                className="text-[17px] font-bold tracking-tight text-black dark:text-white leading-tight"
              >
                {title}
              </h3>
              <p className="mt-1.5 text-[13px] text-[#636366] dark:text-[#AEAEB2] leading-snug">{message}</p>
            </div>

            <div className="border-t border-black/[0.08] dark:border-white/[0.1] flex flex-row">
              <button
                type="button"
                onClick={() => {
                  trigger_light_haptic();
                  on_cancel();
                }}
                className="flex-1 py-3 text-[17px] text-[#007AFF] dark:text-[#0A84FF] active:bg-black/5 dark:active:bg-white/5 font-normal border-r border-black/[0.08] dark:border-white/[0.1] transition-colors"
              >
                {cancel_text}
              </button>
              <button
                type="button"
                onClick={() => {
                  trigger_medium_haptic();
                  on_confirm();
                }}
                className={`flex-1 py-3 text-[17px] font-bold active:bg-black/5 dark:active:bg-white/5 transition-colors ${
                  is_destructive ? 'text-[#FF3B30] dark:text-[#FF453A]' : 'text-[#007AFF] dark:text-[#0A84FF]'
                }`}
              >
                {confirm_text}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}



interface AppleAlertProps {
  is_open: boolean;
  title: string;
  message: string;
  confirm_text?: string;
  cancel_text?: string;
  is_destructive?: boolean;
  on_confirm: () => void;
  on_cancel: () => void;
}
