import { createSignal, onMount, onCleanup } from 'solid-js';
import { calculateSlaRemainingSeconds } from '../utils/ruleEngine';

export function useSlaTimer(deadline: string) {
  const [remainingSeconds, setRemainingSeconds] = createSignal(0);
  let interval: ReturnType<typeof setInterval> | null = null;
  
  const update = () => {
    setRemainingSeconds(calculateSlaRemainingSeconds(deadline));
  };
  
  onMount(() => {
    update();
    interval = setInterval(update, 1000);
  });
  
  onCleanup(() => {
    if (interval) {
      clearInterval(interval);
    }
  });
  
  return { remainingSeconds };
}
