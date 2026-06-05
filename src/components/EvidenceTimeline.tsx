import { store } from '../stores/mainStore';
import { formatDateTime, getStatusLabel } from '../utils/format';
import type { LossApplication } from '../types';

interface EvidenceTimelineProps {
  applicationId: string;
}

export function EvidenceTimeline(props: EvidenceTimelineProps) {
  const application = store.lossApplications.find(a => a.id === props.applicationId) as LossApplication;
  const materials = store.verificationMaterials.filter(m => m.applicationId === props.applicationId);
  const flowRecords = store.statusFlowRecords.filter(r => r.targetId === props.applicationId);

  const events = [
    ...materials.map(m => ({
      time: m.createdAt,
      type: 'material',
      title: m.name,
      description: `材料类型: ${m.materialType}`,
      status: m.status,
    })),
    ...flowRecords.map(r => ({
      time: r.operateTime,
      type: 'status',
      title: `状态变更: ${getStatusLabel(r.fromStatus)} -> ${getStatusLabel(r.toStatus)}`,
      description: `操作人: ${r.operator}`,
      status: r.toStatus,
    })),
    {
      time: application?.applyTime,
      type: 'application',
      title: '提交挂失申请',
      description: `挂失类型: ${application?.lossType}`,
      status: application?.status,
    },
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time.getTime ? a.time.getTime() : a.time));

  return (
    <div class="relative">
      <div class="absolute left-4 top-0 bottom-0 w-0.5 bg-gray-200"></div>

      <div class="space-y-4">
        {events.map((event, index) => (
          <div key={index} class="relative pl-10">
            <div class={`absolute left-2 w-5 h-5 rounded-full flex items-center justify-center ${
              event.type === 'application' ? 'bg-blue-500' :
              event.type === 'status' ? 'bg-green-500' :
              'bg-orange-500'
            }`}>
              {event.type === 'application' && '📝'}
              {event.type === 'status' && '🔄'}
              {event.type === 'material' && '📎'}
            </div>

            <div class="bg-white rounded-lg border border-gray-200 p-3">
              <div class="flex items-center justify-between">
                <h4 class="text-sm font-medium text-gray-900">{event.title}</h4>
                <span class="text-xs text-gray-500">
                  {formatDateTime(String(event.time))}
                </span>
              </div>
              <p class="text-xs text-gray-500 mt-1">{event.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
