import { onMount, onCleanup } from 'solid-js';
import { createChart, IChartApi, ISeriesApi, CandlestickData, Time } from 'lightweight-charts';

interface ChartWidgetProps {
  title: string;
  data: { time: string; value: number }[];
  type?: 'line' | 'bar' | 'candlestick';
  height?: number;
}

export function ChartWidget(props: ChartWidgetProps) {
  const chartContainer = () => document.getElementById(`chart-${props.title.replace(/\s/g, '-')}`);
  let chart: IChartApi | null = null;
  let series: ISeriesApi<'Line'> | ISeriesApi<'Bar'> | ISeriesApi<'Candlestick'> | null = null;

  onMount(() => {
    const container = chartContainer();
    if (!container) return;

    chart = createChart(container, {
      layout: {
        background: { type: 'solid', color: '#ffffff' },
        textColor: '#666',
      },
      grid: {
        vertLines: { color: '#f0f0f0' },
        horzLines: { color: '#f0f0f0' },
      },
      width: container.clientWidth,
      height: props.height || 250,
      crosshair: {
        mode: 1,
      },
      rightPriceScale: {
        borderColor: '#e0e0e0',
      },
      timeScale: {
        borderColor: '#e0e0e0',
        timeVisible: true,
        secondsVisible: false,
      },
    });

    if (props.type === 'bar') {
      series = chart.addBarSeries({
        color: '#26a69a',
      });
    } else if (props.type === 'candlestick') {
      series = chart.addCandlestickSeries();
      const candleData = props.data.map(d => ({
        time: d.time as Time,
        open: d.value,
        high: d.value * 1.1,
        low: d.value * 0.9,
        close: d.value,
      }));
      series.setData(candleData as unknown as CandlestickData[]);
    } else {
      series = chart.addLineSeries({
        color: '#26a69a',
        lineWidth: 2,
      });
    }

    if (props.type !== 'candlestick') {
      const formattedData = props.data.map(d => ({
        time: d.time as Time,
        value: d.value,
      }));
      series.setData(formattedData);
    }

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (chart && container) {
        chart.applyOptions({ width: container.clientWidth });
      }
    };

    window.addEventListener('resize', handleResize);

    onCleanup(() => {
      window.removeEventListener('resize', handleResize);
      if (chart) {
        chart.remove();
      }
    });
  });

  return (
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <h3 class="text-sm font-medium text-gray-700 mb-3">{props.title}</h3>
      <div 
        id={`chart-${props.title.replace(/\s/g, '-')}`}
        class="w-full"
        style={{ height: `${props.height || 250}px` }}
      ></div>
    </div>
  );
}
