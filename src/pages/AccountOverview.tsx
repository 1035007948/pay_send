import { store, toggleSelect, openDrawer } from '../stores/mainStore';
import { AdvancedFilterBar } from '../components/AdvancedFilterBar';
import { BatchActionToolbar } from '../components/BatchActionToolbar';
import { StatusBadge } from '../components/StatusBadge';
import { formatDateTime, formatCurrency, maskCardNumber } from '../utils/format';
import { useFilteredAccounts } from '../hooks/useFilteredData';
import type { StatusType } from '../types';

export function AccountOverview() {
  const accounts = useFilteredAccounts();

  const handleBatchUpdate = (ids: string[], status: StatusType) => {
    ids.forEach(id => {
      const account = store.prepaidCardAccounts.find(a => a.id === id);
      if (account) {
        // 更新状态逻辑
        console.log(`Updating account ${id} to ${status}`);
      }
    });
  };

  const handleBatchDelete = (ids: string[]) => {
    if (confirm(`确定要删除选中的 ${ids.length} 条记录吗？`)) {
      ids.forEach(id => {
        console.log(`Deleting account ${id}`);
      });
    }
  };

  return (
    <div class="space-y-4">
      <AdvancedFilterBar />
      
      <BatchActionToolbar 
        allIds={accounts().map(a => a.id)}
        onBatchUpdate={handleBatchUpdate}
        onBatchDelete={handleBatchDelete}
      />

      <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
        <table class="w-full text-sm">
          <thead class="bg-gray-50">
            <tr>
              <th class="w-10 px-4 py-3">
                <input
                  type="checkbox"
                  checked={store.selectedIds.length === accounts().length && accounts().length > 0}
                  onChange={(e) => {
                    if (e.target.checked) {
                      store.selectedIds = accounts().map(a => a.id);
                    } else {
                      store.selectedIds = [];
                    }
                  }}
                  class="w-4 h-4 text-blue-600 border-gray-300 rounded"
                />
              </th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">编号</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">卡号</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">客户</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">余额</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">冻结余额</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">门店</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">状态</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">负责人</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">创建时间</th>
              <th class="px-4 py-3 text-left text-xs font-medium text-gray-500">操作</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            {accounts().map(account => (
              <tr key={account.id} class="hover:bg-gray-50">
                <td class="px-4 py-3">
                  <input
                    type="checkbox"
                    checked={store.selectedIds.includes(account.id)}
                    onChange={() => toggleSelect(account.id)}
                    class="w-4 h-4 text-blue-600 border-gray-300 rounded"
                  />
                </td>
                <td class="px-4 py-3 text-gray-900">{account.code}</td>
                <td class="px-4 py-3 text-gray-900">{maskCardNumber(account.cardNumber)}</td>
                <td class="px-4 py-3 text-gray-900">{account.customerName}</td>
                <td class="px-4 py-3 text-gray-900">{formatCurrency(account.balance)}</td>
                <td class="px-4 py-3 text-gray-900">{formatCurrency(account.frozenBalance)}</td>
                <td class="px-4 py-3 text-gray-900">{account.storeName}</td>
                <td class="px-4 py-3">
                  <StatusBadge status={account.status} />
                </td>
                <td class="px-4 py-3 text-gray-900">{account.assignee}</td>
                <td class="px-4 py-3 text-gray-500">{formatDateTime(account.createdAt)}</td>
                <td class="px-4 py-3">
                  <button
                    onClick={() => openDrawer('account-detail', account)}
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
  );
}
