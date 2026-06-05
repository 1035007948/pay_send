import { getStatusLabel, getPriorityLabel } from '../utils/format';
import type { StatusType, PriorityType } from '../types';

const statusClassMap: Record<StatusType, string> = {
  draft: 'bg-gray-100 text-gray-600',
  pending_review: 'bg-yellow-100 text-yellow-700',
  pending_supplement: 'bg-orange-100 text-orange-700',
  confirmed: 'bg-green-100 text-green-700',
  archived: 'bg-blue-100 text-blue-700',
  rejected: 'bg-red-100 text-red-700',
};

const priorityClassMap: Record<PriorityType, string> = {
  low: 'bg-gray-100 text-gray-600',
  medium: 'bg-blue-100 text-blue-700',
  high: 'bg-orange-100 text-orange-700',
  critical: 'bg-red-100 text-red-700',
};

interface StatusBadgeProps {
  status: StatusType;
  class?: string;
}

export function StatusBadge(props: StatusBadgeProps) {
  const bgClass = statusClassMap[props.status];

  return (
    <span
      class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgClass} ${props.class || ''}`}
    >
      {getStatusLabel(props.status)}
    </span>
  );
}

interface PriorityBadgeProps {
  priority: PriorityType;
  class?: string;
}

export function PriorityBadge(props: PriorityBadgeProps) {
  const bgClass = priorityClassMap[props.priority];

  return (
    <span
      class={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${bgClass} ${props.class || ''}`}
    >
      {getPriorityLabel(props.priority)}
    </span>
  );
}
