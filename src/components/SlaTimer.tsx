import { useSlaTimer } from '../hooks/useSlaTimer';
import { formatSlaTime } from '../utils/ruleEngine';

interface SlaTimerProps {
  deadline: string;
  label?: string;
}

export function SlaTimer(props: SlaTimerProps) {
  const { remainingSeconds } = useSlaTimer(props.deadline);

  const status = () => {
    const hours = remainingSeconds() / 3600;
    if (hours <= 1) return 'critical';
    if (hours <= 24) return 'warning';
    return 'normal';
  };

  const bgClass = () => {
    switch (status()) {
      case 'critical': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      default: return 'bg-green-500';
    }
  };

  const textClass = () => {
    switch (status()) {
      case 'critical': return 'text-red-700';
      case 'warning': return 'text-yellow-700';
      default: return 'text-green-700';
    }
  };

  return (
    <div class={`flex items-center gap-2 px-3 py-2 rounded-lg ${
      status() === 'critical' ? 'bg-red-50' : 
      status() === 'warning' ? 'bg-yellow-50' : 'bg-green-50'
    }`}>
      <div class={`w-2 h-2 rounded-full ${bgClass()}`}></div>
      <span class="text-xs font-medium text-gray-600">{props.label || 'SLA'}</span>
      <span class={`text-sm font-bold ${textClass()}`}>
        {formatSlaTime(remainingSeconds())}
      </span>
    </div>
  );
}
