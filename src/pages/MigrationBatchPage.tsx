import { createSignal } from 'solid-js';
import { store, createMigrationBatch, updateMigrationBatch } from '../stores/mainStore';
import { ChartWidget } from '../components/ChartWidget';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateTime, formatCurrency, getBatchTypeLabel } from '../utils/format';
import type { StatusType } from '../types';

export function MigrationBatchPage() {
  const [showCreateForm, setShowCreateForm] = createSignal(false);
  
  const [formData, setFormData] = createSignal({
    batchType: 'balance_migration' as const,
    totalAmount: 0,
    startTime: new Date().toISOString(),
    records: [] as string[],
    assignee: '',
    remark: '',
  });

  const selectedCardIds = createSignal<string[]>([]);

  const toggleCardSelection = (cardId: string) => {
    const current = selectedCardIds();
    if (current.includes(cardId)) {
      selectedCardIds(current.filter(id => id !== cardId));
    } else {
      selectedCardIds([...current, cardId]);
    }
  };

  const cardsWithFrozenBalance = store.prepaidCardAccounts.filter(c => c.frozenBalance > 0);

  const handleCreate = () => {
    if (selectedCardIds().length > 0 && formData().assignee) {
      const totalAmount = cardsWithFrozenBalance
        .filter(c => selectedCardIds().includes(c.id))
        .reduce((sum, c) => sum + c.frozenBalance, 0);

      createMigrationBatch({
        batchType: formData().batchType,
        totalAmount,
        startTime: formData().startTime,
        records: selectedCardIds(),
        assignee: formData().assignee,
        remark: formData().remark,
        name: `${getBatchTypeLabel(formData().batchType)}-${new Date().toLocaleDateString()}`,
        status: 'pending_review' as StatusType,
      });
      setShowCreateForm(false);
      selectedCardIds([]);
      setFormData({
        batchType: 'balance_migration',
        totalAmount: 0,
        startTime: new Date().toISOString(),
        records: [],
        assignee: '',
        remark: '',
      });
    }
  };

  const batchStats = () => {
    const batches = store.migrationBatches;
    const successCount = batches.filter(b => b.status === 'confirmed').length;
    const totalCount = batches.length;
    const successRate = totalCount > 0 ? (successCount / totalCount) * 100 : 0;
    const totalAmount = batches.reduce((sum, b) => sum + b.totalAmount, 0);

    return { successRate, totalAmount, successCount, totalCount };
  };

  const trendData = () => {
    const batches = store.migrationBatches;
    const monthlyData: Record<string, { success: number; total: number }> = {};
    
    batches.forEach(batch => {
      const month = batch.createdAt.slice(0, 7);
      if (!monthlyData[month]) {
        monthlyData[month] = { success: 0, total: 0 };
      }
      monthlyData[month].total++;
      if (batch.status === 'confirmed') {
        monthlyData[month].success++;
      }
    });

    return Object.entries(monthlyData).map(([time, data]) => ({
      time,
      value: data.total > 0 ? (data.success / data.total) * 100 : 0,
    }));
  };

  return (
    <div class="space-y-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p class="text-sm font-medium text-gray-500">总批次</p>
          <p class="text-2xl font-bold text-gray-900">{batchStats().totalCount}</p>
        </div>
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p class="text-sm font-medium text-gray-500">成功批次</p>
          <p class="text-2xl font-bold text-green-600">{batchStats().successCount}</p>
        </div>
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p class="text-sm font-medium text-gray-500">成功率</p>
          <p class="text-2xl font-bold text-blue-600">{batchStats().successRate.toFixed(1)}%</p>
        </div>
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <p class="text-sm font-medium text-gray-500">迁移金额</p>
          <p class="text-2xl font-bold text-purple-600">{formatCurrency(batchStats().totalAmount)}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartWidget 
          title="迁移成功率趋势" 
          data={trendData()} 
          type="line"
        />
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <div class="flex items-center justify-between mb-4">
            <h3 class="text-sm font-medium text-gray-700">批次列表</h3>
            <button
              onClick={() => setShowCreateForm(true)}
              class="px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100"
            >
              创建批次
            </button>
          </div>
          <div class="space-y-3">
            {store.migrationBatches.slice(0, 5).map(batch => (
              <div 
                key={batch.id}
                class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <p class="text-sm font-medium text-gray-900">{batch.name}</p>
                  <p class="text-xs text-gray-500">{formatDateTime(batch.createdAt)}</p>
                </div>
                <StatusBadge status={batch.status} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {showCreateForm && (
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-4">创建迁移批次</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">批次类型</label>
              <select
                value={formData().batchType}
                onChange={(e) => setFormData(prev => ({ ...prev, batchType: e.target.value as 'balance_migration' | 'card_replacement' }))}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="balance_migration">余额迁移</option>
                <option value="card_replacement">补卡迁移</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">负责人</label>
              <input
                type="text"
                value={formData().assignee}
                onInput={(e) => setFormData(prev => ({ ...prev, assignee: e.target.value }))}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">备注</label>
              <input
                type="text"
                value={formData().remark}
                onInput={(e) => setFormData(prev => ({ ...prev, remark: e.target.value }))}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div class="mt-4">
            <label class="block text-xs font-medium text-gray-500 mb-2">选择卡片</label>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2">
              {cardsWithFrozenBalance.map(card => (
                <label 
                  key={card.id}
                  class={`flex items-center gap-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedCardIds().includes(card.id) 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selectedCardIds().includes(card.id)}
                    onChange={() => toggleCardSelection(card.id)}
                    class="w-4 h-4 text-blue-600 border-gray-300 rounded"
                  />
                  <div>
                    <p class="text-sm font-medium text-gray-900">{card.name}</p>
                    <p class="text-xs text-gray-500">{formatCurrency(card.frozenBalance)}</p>
                  </div>
                </label>
              ))}
            </div>
          </div>

          <div class="flex justify-end gap-2 mt-4">
            <button
              onClick={() => { setShowCreateForm(false); selectedCardIds([]); }}
              class="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              取消
            </button>
            <button
              onClick={handleCreate}
              disabled={selectedCardIds().length === 0 || !formData().assignee}
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              创建批次 ({selectedCardIds().length})
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
