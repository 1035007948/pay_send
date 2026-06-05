import { createSignal } from 'solid-js';
import { store, toggleSelect, openDrawer, updateLossApplication, addStatusFlowRecord } from '../stores/mainStore';
import { AdvancedFilterBar } from '../components/AdvancedFilterBar';
import { BatchActionToolbar } from '../components/BatchActionToolbar';
import { StatusBadge } from '../components/StatusBadge';
import { EvidenceTimeline } from '../components/EvidenceTimeline';
import { formatDateTime, getLossTypeLabel } from '../utils/format';
import { useFilteredApplications } from '../hooks/useFilteredData';
import { getStatusTransitionOptions } from '../utils/ruleEngine';
import type { StatusType } from '../types';

export function LossApplicationPage() {
  const applications = useFilteredApplications();
  const [selectedApplication, setSelectedApplication] = createSignal<string | null>(null);

  const handleBatchUpdate = (ids: string[], status: StatusType) => {
    ids.forEach(id => {
      const app = store.lossApplications.find(a => a.id === id);
      if (app) {
        const prevStatus = app.status;
        updateLossApplication(id, { status });
        addStatusFlowRecord({
          targetId: id,
          targetType: 'application',
          fromStatus: prevStatus,
          toStatus: status,
          operator: '当前用户',
          operateTime: new Date().toISOString(),
          remark: `批量更新状态`,
        });
      }
    });
  };

  const selectedAppData = () => 
    store.lossApplications.find(a => a.id === selectedApplication());

  return (
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-4">
        <AdvancedFilterBar />
        
        <BatchActionToolbar 
          allIds={applications().map(a => a.id)}
          onBatchUpdate={handleBatchUpdate}
        />

        <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-gray-50">
              <tr>
                <th class="w-10 px-4 py-3">
                  <input
                    type="checkbox"
                    checked={store.selectedIds.length === applications().length && applications().length > 0}
                    onChange={(e) => {
                      if (e.target.checked) {
                        store.selectedIds = applications().map(a => a.id);
                      } else {
                        store.selectedIds = [];
                      }
                    }}
                    class="w-4 h-4 text-blue-600 border-gray-300 rounded"
                  />
                </th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">编号</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">名称</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">卡号</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">挂失类型</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">状态</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">负责人</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">申请时间</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              {applications().map(app => (
                <tr 
                  key={app.id} 
                  class={`hover:bg-gray-50 cursor-pointer ${
                    selectedApplication() === app.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedApplication(app.id)}
                >
                  <td class="px-4 py-3">
                    <input
                      type="checkbox"
                      checked={store.selectedIds.includes(app.id)}
                      onChange={() => toggleSelect(app.id)}
                      class="w-4 h-4 text-blue-600 border-gray-300 rounded"
                    />
                  </td>
                  <td class="px-4 py-3 text-gray-900">{app.code}</td>
                  <td class="px-4 py-3 text-gray-900">{app.name}</td>
                  <td class="px-4 py-3 text-gray-900">{app.cardNumber}</td>
                  <td class="px-4 py-3 text-gray-900">{getLossTypeLabel(app.lossType)}</td>
                  <td class="px-4 py-3">
                    <StatusBadge status={app.status} />
                  </td>
                  <td class="px-4 py-3 text-gray-900">{app.assignee}</td>
                  <td class="px-4 py-3 text-gray-500">{formatDateTime(app.applyTime)}</td>
                  <td class="px-4 py-3">
                    <button
                      onClick={(e) => { e.stopPropagation(); openDrawer('application-detail', app); }}
                      class="text-xs text-blue-600 hover:text-blue-800"
                    >
                      详情
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div class="lg:col-span-1">
        {selectedAppData() ? (
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sticky top-4">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-sm font-medium text-gray-700">证据时间线</h3>
              <StatusBadge status={selectedAppData()!.status} />
            </div>

            <EvidenceTimeline applicationId={selectedApplication()!} />

            <div class="mt-4 pt-4 border-t border-gray-200">
              <label class="block text-xs font-medium text-gray-500 mb-2">状态变更</label>
              <select
                onChange={(e) => {
                  const newStatus = e.target.value as StatusType;
                  if (newStatus) {
                    updateLossApplication(selectedApplication()!, { status: newStatus });
                    addStatusFlowRecord({
                      targetId: selectedApplication()!,
                      targetType: 'application',
                      fromStatus: selectedAppData()!.status,
                      toStatus: newStatus,
                      operator: '当前用户',
                      operateTime: new Date().toISOString(),
                      remark: `状态变更为${newStatus}`,
                    });
                  }
                }}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">选择操作</option>
                {getStatusTransitionOptions(selectedAppData()!.status).map(status => (
                  <option key={status} value={status}>
                    {status === 'pending_review' ? '提交复核' :
                     status === 'confirmed' ? '确认通过' :
                     status === 'pending_supplement' ? '待补充材料' :
                     status === 'rejected' ? '驳回' :
                     status === 'archived' ? '归档' : status}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : (
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-64 flex items-center justify-center text-gray-400">
            请选择一个挂失申请查看详情
          </div>
        )}
      </div>
    </div>
  );
}
