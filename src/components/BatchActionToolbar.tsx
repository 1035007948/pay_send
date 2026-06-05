import { store, clearSelection, selectAll } from '../stores/mainStore';
import type { StatusType } from '../types';
import { getStatusLabel } from '../utils/format';

interface BatchActionToolbarProps {
  allIds: string[];
  onBatchUpdate?: (ids: string[], status: StatusType) => void;
  onBatchDelete?: (ids: string[]) => void;
  onExport?: () => void;
}

const batchStatusOptions: StatusType[] = ['pending_review', 'confirmed', 'archived', 'rejected'];

export function BatchActionToolbar(props: BatchActionToolbarProps) {
  const selectedCount = () => store.selectedIds.length;
  const allSelected = () => selectedCount() === props.allIds.length && props.allIds.length > 0;

  return (
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mb-4">
      <div class="flex flex-wrap items-center gap-3">
        <label class="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={allSelected()}
            onChange={(e) => {
              if (e.target.checked) {
                selectAll(props.allIds);
              } else {
                clearSelection();
              }
            }}
            class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
          />
          <span class="text-sm font-medium text-gray-700">全选</span>
        </label>

        <span class="text-sm text-gray-500">
          已选择 <span class="font-medium text-blue-600">{selectedCount()}</span> 项
        </span>

        {selectedCount() > 0 && (
          <>
            <div class="h-6 w-px bg-gray-300"></div>

            <select
              onChange={(e) => {
                if (props.onBatchUpdate && e.target.value) {
                  props.onBatchUpdate(store.selectedIds, e.target.value as StatusType);
                }
              }}
              class="px-3 py-1.5 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="">批量操作</option>
              {batchStatusOptions.map(status => (
                <option key={status} value={status}>
                  设为 {getStatusLabel(status)}
                </option>
              ))}
            </select>

            <button
              onClick={() => props.onBatchDelete?.(store.selectedIds)}
              class="px-3 py-1.5 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100"
            >
              批量删除
            </button>
          </>
        )}

        <div class="ml-auto flex items-center gap-2">
          <button
            onClick={props.onExport}
            class="px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
          >
            导出数据
          </button>
        </div>
      </div>
    </div>
  );
}
