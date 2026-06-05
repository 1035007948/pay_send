import { createMemo } from 'solid-js';
import { formatCurrency } from '../utils/format';

interface DiffViewerProps {
  expected: Record<string, unknown>;
  actual: Record<string, unknown>;
}

export function DiffViewer(props: DiffViewerProps) {
  const diffs = createMemo(() => {
    const keys = new Set([...Object.keys(props.expected), ...Object.keys(props.actual)]);
    return Array.from(keys).map(key => {
      const expectedValue = props.expected[key];
      const actualValue = props.actual[key];
      const isDifferent = String(expectedValue) !== String(actualValue);
      
      let formattedExpected = String(expectedValue ?? '');
      let formattedActual = String(actualValue ?? '');
      
      if (key.includes('balance') || key.includes('Amount')) {
        formattedExpected = formatCurrency(Number(expectedValue));
        formattedActual = formatCurrency(Number(actualValue));
      } else if (key.includes('Time') || key.includes('At')) {
        const formatDate = (dateStr: string) => {
          const date = new Date(dateStr);
          return date.toLocaleString('zh-CN');
        };
        formattedExpected = formatDate(String(expectedValue));
        formattedActual = formatDate(String(actualValue));
      }

      return {
        key,
        label: key.replace(/([A-Z])/g, ' $1').trim(),
        expected: formattedExpected,
        actual: formattedActual,
        isDifferent,
      };
    });
  });

  const hasDifferences = () => diffs().some(d => d.isDifferent);

  return (
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div class="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-medium text-gray-700">余额差异对比</h3>
          <span class={`text-xs font-medium px-2 py-1 rounded-full ${
            hasDifferences() ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
          }`}>
            {hasDifferences() ? '存在差异' : '完全一致'}
          </span>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 divide-x divide-gray-200">
        <div class="p-4">
          <p class="text-xs font-medium text-gray-500 mb-3 text-center">快照余额</p>
          <div class="space-y-2">
            {diffs().map(diff => (
              <div key={diff.key} class={`p-2 rounded ${diff.isDifferent ? 'bg-red-50' : 'bg-gray-50'}`}>
                <p class="text-xs text-gray-500">{diff.label}</p>
                <p class="text-sm font-medium text-gray-900">{diff.expected}</p>
              </div>
            ))}
          </div>
        </div>

        <div class="p-4">
          <p class="text-xs font-medium text-gray-500 mb-3 text-center">实际余额</p>
          <div class="space-y-2">
            {diffs().map(diff => (
              <div key={diff.key} class={`p-2 rounded ${diff.isDifferent ? 'bg-red-50' : 'bg-gray-50'}`}>
                <p class="text-xs text-gray-500">{diff.label}</p>
                <p class={`text-sm font-medium ${diff.isDifferent ? 'text-red-600' : 'text-gray-900'}`}>
                  {diff.actual}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
