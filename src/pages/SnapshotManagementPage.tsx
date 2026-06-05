import { createSignal } from 'solid-js';
import { store, createBalanceSnapshot, updateBalanceSnapshot } from '../stores/mainStore';
import { AdvancedFilterBar } from '../components/AdvancedFilterBar';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateTime, formatCurrency } from '../utils/format';
import { useFilteredAccounts } from '../hooks/useFilteredData';
import type { StatusType } from '../types';

export function SnapshotManagementPage() {
  const [showCreateForm, setShowCreateForm] = createSignal(false);
  const [editingId, setEditingId] = createSignal<string | null>(null);
  
  const [formData, setFormData] = createSignal({
    cardId: '',
    snapshotBalance: 0,
    snapshotTime: new Date().toISOString(),
    sourceType: 'manual' as const,
    assignee: '',
    remark: '',
  });

  const cards = useFilteredAccounts();

  const editingSnapshot = () => 
    store.balanceSnapshots.find(s => s.id === editingId());

  const handleCreate = () => {
    if (formData().cardId && formData().assignee) {
      const card = store.prepaidCardAccounts.find(c => c.id === formData().cardId);
      createBalanceSnapshot({
        cardId: formData().cardId,
        cardNumber: card?.cardNumber || '',
        snapshotBalance: formData().snapshotBalance || card?.balance || 0,
        snapshotTime: formData().snapshotTime,
        sourceType: formData().sourceType,
        assignee: formData().assignee,
        remark: formData().remark,
        name: `余额快照-${new Date().toLocaleDateString()}`,
        status: 'confirmed' as StatusType,
      });
      setShowCreateForm(false);
      setFormData({
        cardId: '',
        snapshotBalance: 0,
        snapshotTime: new Date().toISOString(),
        sourceType: 'manual',
        assignee: '',
        remark: '',
      });
    }
  };

  const handleEdit = (id: string) => {
    const snapshot = store.balanceSnapshots.find(s => s.id === id);
    if (snapshot) {
      setFormData({
        cardId: snapshot.cardId,
        snapshotBalance: snapshot.snapshotBalance,
        snapshotTime: snapshot.snapshotTime,
        sourceType: snapshot.sourceType,
        assignee: snapshot.assignee,
        remark: snapshot.remark,
      });
      setEditingId(id);
    }
  };

  const handleUpdate = () => {
    if (editingId()) {
      updateBalanceSnapshot(editingId()!, {
        snapshotBalance: formData().snapshotBalance,
        snapshotTime: formData().snapshotTime,
        sourceType: formData().sourceType,
        assignee: formData().assignee,
        remark: formData().remark,
      });
      setEditingId(null);
    }
  };

  const handleCardChange = (cardId: string) => {
    const card = store.prepaidCardAccounts.find(c => c.id === cardId);
    setFormData(prev => ({
      ...prev,
      cardId,
      snapshotBalance: card?.balance || 0,
    }));
  };

  return (
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <AdvancedFilterBar />
        <button
          onClick={() => setShowCreateForm(true)}
          class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
        >
          创建快照
        </button>
      </div>

      {showCreateForm && (
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-4">创建余额快照</h3>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">预付卡账户</label>
              <select
                value={formData().cardId}
                onChange={(e) => handleCardChange(e.target.value)}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">请选择...</option>
                {cards().map(card => (
                  <option key={card.id} value={card.id}>
                    {card.name} ({formatCurrency(card.balance)})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">快照余额</label>
              <input
                type="number"
                value={formData().snapshotBalance}
                onInput={(e) => setFormData(prev => ({ ...prev, snapshotBalance: Number(e.target.value) }))}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">快照时间</label>
              <input
                type="datetime-local"
                value={formData().snapshotTime.slice(0, 16)}
                onInput={(e) => setFormData(prev => ({ ...prev, snapshotTime: `${e.target.value}Z` }))}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label class="block text-xs font-medium text-gray-500 mb-1">来源类型</label>
              <select
                value={formData().sourceType}
                onChange={(e) => setFormData(prev => ({ ...prev, sourceType: e.target.value as 'system' | 'manual' | 'auto' }))}
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="system">系统自动</option>
                <option value="manual">手工录入</option>
                <option value="auto">定时任务</option>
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
          <div class="flex justify-end gap-2 mt-4">
            <button
              onClick={() => { setShowCreateForm(false); setEditingId(null); }}
              class="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
            >
              取消
            </button>
            <button
              onClick={editingId() ? handleUpdate : handleCreate}
              class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700"
            >
              {editingId() ? '保存修改' : '创建快照'}
            </button>
          </div>
        </div>
      )}

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">编号</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">卡片</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">快照余额</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">快照时间</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">来源类型</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">状态</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">负责人</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">备注</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            {store.balanceSnapshots.map(snapshot => {
              const card = store.prepaidCardAccounts.find(c => c.id === snapshot.cardId);
              return (
                <tr key={snapshot.id} class="hover:bg-gray-50">
                  <td class="px-4 py-3 text-gray-900">{snapshot.code}</td>
                  <td class="px-4 py-3 text-gray-900">{card?.name || snapshot.cardNumber}</td>
                  <td class="px-4 py-3 text-gray-900">{formatCurrency(snapshot.snapshotBalance)}</td>
                  <td class="px-4 py-3 text-gray-500">{formatDateTime(snapshot.snapshotTime)}</td>
                  <td class="px-4 py-3 text-gray-900">{snapshot.sourceType}</td>
                  <td class="px-4 py-3">
                    <StatusBadge status={snapshot.status} />
                  </td>
                  <td class="px-4 py-3 text-gray-900">{snapshot.assignee}</td>
                  <td class="px-4 py-3 text-gray-500">{snapshot.remark}</td>
                  <td class="px-4 py-3">
                    <button
                      onClick={() => handleEdit(snapshot.id)}
                      class="text-xs text-blue-600 hover:text-blue-800 mr-2"
                    >
                      编辑
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
