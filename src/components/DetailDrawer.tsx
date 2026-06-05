import { store, closeDrawer } from '../stores/mainStore';
import { formatDateTime, formatCurrency, getStatusLabel } from '../utils/format';

export function DetailDrawer() {
  if (!store.activeDrawer || !store.drawerData) return null;

  const data = store.drawerData as Record<string, unknown>;

  return (
    <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div 
        class="fixed inset-0 bg-black/50 transition-opacity"
        onClick={() => closeDrawer()}
      ></div>

      <div class="relative bg-white w-full max-w-3xl max-h-[80vh] overflow-hidden rounded-t-lg sm:rounded-lg shadow-xl transition-all">
        <div class="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-semibold text-gray-900">
            {data['name'] || '详情'}
          </h3>
          <button
            onClick={() => closeDrawer()}
            class="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg"
          >
            ✕
          </button>
        </div>

        <div class="px-6 py-4 overflow-y-auto max-h-[calc(80vh-80px)]">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(data).map(([key, value]) => {
              if (key === 'id' || key === 'name') return null;
              
              let displayValue = String(value ?? '');
              
              if (key.includes('Time') || key.includes('At')) {
                displayValue = formatDateTime(displayValue);
              } else if (key.includes('balance') || key.includes('Amount')) {
                displayValue = formatCurrency(Number(value));
              } else if (key === 'status') {
                displayValue = getStatusLabel(displayValue);
              } else if (Array.isArray(value)) {
                displayValue = (value as string[]).join(', ');
              }

              return (
                <div key={key} class="bg-gray-50 rounded-lg p-3">
                  <p class="text-sm font-medium text-gray-500 capitalize">
                    {key.replace(/([A-Z])/g, ' $1').trim()}
                  </p>
                  <p class="text-sm text-gray-900 mt-1">{displayValue}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
