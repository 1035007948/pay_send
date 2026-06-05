import { createSignal } from 'solid-js';
import { store, updateFilter, resetFilter } from '../stores/mainStore';
import type { StatusType } from '../types';
import { getStatusLabel } from '../utils/format';

const statusOptions: { value: StatusType | 'all'; label: string }[] = [
  { value: 'all', label: '全部状态' },
  { value: 'draft', label: getStatusLabel('draft') },
  { value: 'pending_review', label: getStatusLabel('pending_review') },
  { value: 'pending_supplement', label: getStatusLabel('pending_supplement') },
  { value: 'confirmed', label: getStatusLabel('confirmed') },
  { value: 'archived', label: getStatusLabel('archived') },
  { value: 'rejected', label: getStatusLabel('rejected') },
];

const assignees = ['all', '张明', '李芳', '赵雪', '刘敏', '孙丽', '管理员'];
const stores = ['all', 'ST001', 'ST002', 'ST003'];

export function AdvancedFilterBar() {
  const [showAdvanced, setShowAdvanced] = createSignal(false);

  return (
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div class="flex flex-wrap gap-3 items-center">
        <div class="relative flex-1 min-w-[200px]">
          <input
            type="text"
            placeholder="搜索编号、名称、卡号..."
            value={store.filter.keywords}
            onInput={(e) => updateFilter({ keywords: e.currentTarget.value })}
            class="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
        </div>

        <select
          value={store.filter.status}
          onChange={(e) => updateFilter({ status: e.currentTarget.value as StatusType | 'all' })}
          class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {statusOptions.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>

        <select
          value={store.filter.assignee}
          onChange={(e) => updateFilter({ assignee: e.currentTarget.value })}
          class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {assignees.map(a => (
            <option key={a} value={a}>{a === 'all' ? '全部负责人' : a}</option>
          ))}
        </select>

        <button
          onClick={() => setShowAdvanced(!showAdvanced())}
          class="px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
        >
          {showAdvanced() ? '收起' : '高级筛选'}
        </button>

        <button
          onClick={() => resetFilter()}
          class="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
        >
          重置
        </button>
      </div>

      {showAdvanced() && (
        <div class="mt-4 pt-4 border-t border-gray-200 flex flex-wrap gap-3">
          <select
            value={store.filter.storeId}
            onChange={(e) => updateFilter({ storeId: e.currentTarget.value })}
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            {stores.map(s => (
              <option key={s} value={s}>{s === 'all' ? '全部门店' : s}</option>
            ))}
          </select>

          <input
            type="date"
            value={store.filter.startTime ? store.filter.startTime.split('T')[0] : ''}
            onChange={(e) => updateFilter({ startTime: e.currentTarget.value ? `${e.currentTarget.value}T00:00:00Z` : '' })}
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />

          <span class="self-center text-gray-400">-</span>

          <input
            type="date"
            value={store.filter.endTime ? store.filter.endTime.split('T')[0] : ''}
            onChange={(e) => updateFilter({ endTime: e.currentTarget.value ? `${e.currentTarget.value}T23:59:59Z` : '' })}
            class="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      )}
    </div>
  );
}
