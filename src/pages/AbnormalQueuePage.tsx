import { createSignal } from 'solid-js';
import { store, updateAbnormalEvent } from '../stores/mainStore';
import { AdvancedFilterBar } from '../components/AdvancedFilterBar';
import { PriorityBadge } from '../components/StatusBadge';
import { SlaTimer } from '../components/SlaTimer';
import { formatDateTime, formatCurrency, getEventTypeLabel } from '../utils/format';
import { useFilteredAbnormalEvents } from '../hooks/useFilteredData';
import type { PriorityType } from '../types';

export function AbnormalQueuePage() {
  const events = useFilteredAbnormalEvents();
  const [selectedEventId, setSelectedEventId] = createSignal<string | null>(null);
  const [resolveRemark, setResolveRemark] = createSignal('');

  const selectedEvent = () => 
    store.abnormalEvents.find(e => e.id === selectedEventId());

  const filteredByPriority = (priority: PriorityType) => 
    events().filter(e => e.priority === priority && !e.resolvedAt);

  const handleResolve = () => {
    if (selectedEventId() && resolveRemark()) {
      updateAbnormalEvent(selectedEventId()!, {
        status: 'confirmed',
        resolvedAt: new Date().toISOString(),
        remark: resolveRemark(),
      });
      setResolveRemark('');
      setSelectedEventId(null);
    }
  };

  const criticalCount = filteredByPriority('critical').length;
  const highCount = filteredByPriority('high').length;
  const mediumCount = filteredByPriority('medium').length;
  const lowCount = filteredByPriority('low').length;

  return (
    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <div class="lg:col-span-3 space-y-4">
        <AdvancedFilterBar />

        <div class="grid grid-cols-4 gap-3">
          <div class="bg-red-50 rounded-lg p-4">
            <p class="text-xs text-red-500">紧急</p>
            <p class="text-2xl font-bold text-red-600">{criticalCount}</p>
          </div>
          <div class="bg-orange-50 rounded-lg p-4">
            <p class="text-xs text-orange-500">高</p>
            <p class="text-2xl font-bold text-orange-600">{highCount}</p>
          </div>
          <div class="bg-blue-50 rounded-lg p-4">
            <p class="text-xs text-blue-500">中</p>
            <p class="text-2xl font-bold text-blue-600">{mediumCount}</p>
          </div>
          <div class="bg-gray-50 rounded-lg p-4">
            <p class="text-xs text-gray-500">低</p>
            <p class="text-2xl font-bold text-gray-600">{lowCount}</p>
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <table class="w-full text-sm">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">优先级</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">事件类型</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">触发字段</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">阈值</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">实际值</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">负责人</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">SLA</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">创建时间</th>
                <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              {events().map(event => (
                <tr 
                  key={event.id}
                  class={`hover:bg-gray-50 cursor-pointer ${
                    selectedEventId() === event.id ? 'bg-blue-50' : ''
                  }`}
                  onClick={() => setSelectedEventId(event.id)}
                >
                  <td class="px-4 py-3">
                    <PriorityBadge priority={event.priority} />
                  </td>
                  <td class="px-4 py-3 text-gray-900">{getEventTypeLabel(event.eventType)}</td>
                  <td class="px-4 py-3 text-gray-900">{event.triggerField}</td>
                  <td class="px-4 py-3 text-gray-900">{formatCurrency(event.threshold)}</td>
                  <td class="px-4 py-3 text-red-600 font-medium">{formatCurrency(event.actualValue)}</td>
                  <td class="px-4 py-3 text-gray-900">{event.handler || event.assignee}</td>
                  <td class="px-4 py-3">
                    {event.deadline && !event.resolvedAt && (
                      <SlaTimer deadline={event.deadline} />
                    )}
                  </td>
                  <td class="px-4 py-3 text-gray-500">{formatDateTime(event.createdAt)}</td>
                  <td class="px-4 py-3">
                    {!event.resolvedAt && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedEventId(event.id); }}
                        class="text-xs text-blue-600 hover:text-blue-800"
                      >
                        处理
                      </button>
                    )}
                    {event.resolvedAt && (
                      <span class="text-xs text-green-600">已解决</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div class="lg:col-span-1">
        {selectedEvent() ? (
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sticky top-4">
            <h3 class="text-sm font-medium text-gray-700 mb-4">处理异常</h3>

            <div class="space-y-3 mb-4">
              <div class="bg-gray-50 rounded-lg p-3">
                <p class="text-xs text-gray-500">事件名称</p>
                <p class="text-sm font-medium text-gray-900">{selectedEvent()!.name}</p>
              </div>
              <div class="bg-gray-50 rounded-lg p-3">
                <p class="text-xs text-gray-500">差异详情</p>
                <p class="text-sm text-gray-900">
                  阈值: {formatCurrency(selectedEvent()!.threshold)}
                </p>
                <p class="text-sm text-red-600">
                  实际: {formatCurrency(selectedEvent()!.actualValue)}
                </p>
              </div>
              <div class="bg-gray-50 rounded-lg p-3">
                <p class="text-xs text-gray-500">负责人</p>
                <p class="text-sm text-gray-900">{selectedEvent()!.handler || selectedEvent()!.assignee}</p>
              </div>
            </div>

            <div>
              <label class="block text-xs font-medium text-gray-500 mb-2">处理备注</label>
              <textarea
                value={resolveRemark()}
                onInput={(e) => setResolveRemark(e.currentTarget.value)}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="请输入处理备注..."
              />
              <button
                onClick={handleResolve}
                disabled={!resolveRemark()}
                class="w-full mt-3 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                确认处理
              </button>
            </div>
          </div>
        ) : (
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4 h-64 flex items-center justify-center text-gray-400">
            请选择一个异常事件进行处理
          </div>
        )}
      </div>
    </div>
  );
}
