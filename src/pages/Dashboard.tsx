import { createMemo } from 'solid-js';
import { store } from '../stores/mainStore';
import { mockService } from '../services/mockService';
import { MetricCard } from '../components/MetricCard';
import { ChartWidget } from '../components/ChartWidget';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateTime, formatCurrency } from '../utils/format';
import { openDrawer } from '../stores/mainStore';

export function Dashboard() {
  const stats = createMemo(() => mockService.getAggregatedStats());

  const batchTrendData = createMemo(() => {
    const batches = store.migrationBatches;
    const monthlyData: Record<string, number> = {};
    
    batches.forEach(batch => {
      const month = batch.createdAt.slice(0, 7);
      monthlyData[month] = (monthlyData[month] || 0) + 1;
    });

    return Object.entries(monthlyData).map(([time, value]) => ({ time, value }));
  });

  const amountTrendData = createMemo(() => {
    const batches = store.migrationBatches;
    const monthlyData: Record<string, number> = {};
    
    batches.forEach(batch => {
      const month = batch.createdAt.slice(0, 7);
      monthlyData[month] = (monthlyData[month] || 0) + batch.totalAmount;
    });

    return Object.entries(monthlyData).map(([time, value]) => ({ time, value }));
  });

  const recentApplications = createMemo(() => 
    [...store.lossApplications]
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
      .slice(0, 5)
  );

  const recentAbnormalEvents = createMemo(() => 
    [...store.abnormalEvents]
      .filter(e => !e.resolvedAt)
      .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .slice(0, 5)
  );

  return (
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard 
          title="迁移批次" 
          value={stats().totalBatches} 
          icon="📦"
          trend="up"
          trendValue="+12%"
        />
        <MetricCard 
          title="成功率" 
          value={stats().successRate} 
          format="percent"
          icon="✅"
          trend="up"
          trendValue="+5%"
        />
        <MetricCard 
          title="迁移金额" 
          value={stats().totalAmount} 
          format="currency"
          icon="💰"
          trend="up"
          trendValue="+28%"
        />
        <MetricCard 
          title="异常事件" 
          value={stats().unresolvedEvents} 
          icon="⚠️"
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartWidget 
          title="迁移批次趋势" 
          data={batchTrendData()} 
          type="bar"
        />
        <ChartWidget 
          title="迁移金额趋势" 
          data={amountTrendData()} 
          type="line"
        />
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-4">待处理挂失申请</h3>
          <div class="space-y-3">
            {recentApplications().map(app => (
              <div 
                key={app.id}
                class="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                onClick={() => openDrawer('application-detail', app)}
              >
                <div>
                  <p class="text-sm font-medium text-gray-900">{app.name}</p>
                  <p class="text-xs text-gray-500">{formatDateTime(app.createdAt)}</p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </div>

        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-4">异常事件队列</h3>
          <div class="space-y-3">
            {recentAbnormalEvents().map(event => (
              <div 
                key={event.id}
                class="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer hover:bg-gray-100"
                onClick={() => openDrawer('abnormal-event-detail', event)}
              >
                <div>
                  <p class="text-sm font-medium text-gray-900">{event.name}</p>
                  <p class="text-xs text-gray-500">
                    差异: {formatCurrency(event.actualValue - event.threshold)}
                  </p>
                </div>
                <span class={`text-xs font-medium px-2 py-1 rounded-full ${
                  event.priority === 'critical' ? 'bg-red-100 text-red-700' :
                  event.priority === 'high' ? 'bg-orange-100 text-orange-700' :
                  'bg-blue-100 text-blue-700'
                }`}>
                  {event.priority === 'critical' ? '紧急' : 
                   event.priority === 'high' ? '高' : '中'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
