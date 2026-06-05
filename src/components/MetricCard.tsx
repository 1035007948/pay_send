import { formatCurrency, formatPercent } from '../utils/format';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'stable';
  trendValue?: string;
  icon?: string;
  format?: 'currency' | 'percent' | 'number';
}

const trendClassMap = {
  up: 'text-green-500',
  down: 'text-red-500',
  stable: 'text-gray-500',
};

const trendIconMap = {
  up: '↑',
  down: '↓',
  stable: '→',
};

export function MetricCard(props: MetricCardProps) {
  const formattedValue = () => {
    if (props.format === 'currency') {
      return formatCurrency(Number(props.value));
    } else if (props.format === 'percent') {
      return formatPercent(Number(props.value));
    }
    return String(props.value);
  };

  const trendClass = () => {
    if (!props.trend) return '';
    return trendClassMap[props.trend];
  };

  const trendIcon = () => {
    if (!props.trend) return '';
    return trendIconMap[props.trend];
  };

  return (
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-5">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm font-medium text-gray-500">{props.title}</p>
          <p class="text-2xl font-bold text-gray-900 mt-1">{formattedValue()}</p>
          {props.subtitle && (
            <p class="text-xs text-gray-400 mt-1">{props.subtitle}</p>
          )}
        </div>
        {props.icon && (
          <div class="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
            {props.icon}
          </div>
        )}
      </div>
      {props.trend && props.trendValue && (
        <div class={`mt-3 flex items-center text-sm ${trendClass()}`}>
          <span>{trendIcon()}</span>
          <span class="ml-1">{props.trendValue}</span>
        </div>
      )}
    </div>
  );
}
