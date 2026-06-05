import { createSignal, createMemo } from 'solid-js';
import { store, openDrawer } from '../stores/mainStore';
import { DiffViewer } from '../components/DiffViewer';
import { formatCurrency, formatDateTime } from '../utils/format';
import { calculateMigrationCheck, checkBalanceConsistency } from '../utils/ruleEngine';
import type { MigrationCheckResult } from '../types';

export function MigrationCheckPage() {
  const [selectedCardId, setSelectedCardId] = createSignal<string | null>(null);

  const cardsWithFrozenBalance = createMemo(() => 
    store.prepaidCardAccounts.filter(card => card.frozenBalance > 0)
  );

  const selectedCard = createMemo(() => 
    store.prepaidCardAccounts.find(c => c.id === selectedCardId())
  );

  const snapshots = createMemo(() => 
    selectedCardId() ? store.balanceSnapshots.filter(s => s.cardId === selectedCardId()) : []
  );

  const applications = createMemo(() => 
    selectedCardId() ? store.lossApplications.filter(a => a.cardId === selectedCardId()) : []
  );

  const records = createMemo(() => 
    selectedCardId() ? store.consumptionRecords.filter(r => r.cardId === selectedCardId()) : []
  );

  const latestSnapshot = createMemo(() => 
    snapshots().sort((a, b) => new Date(b.snapshotTime).getTime() - new Date(a.snapshotTime))[0]
  );

  const checkResult = createMemo<MigrationCheckResult | null>(() => {
    if (!selectedCard()) return null;
    return calculateMigrationCheck(selectedCard(), snapshots(), applications(), records());
  });

  const balanceConsistency = createMemo(() => {
    if (!selectedCard() || !latestSnapshot()) return null;
    return checkBalanceConsistency(selectedCard()!, latestSnapshot()!);
  });

  const handleRunMigration = () => {
    if (checkResult()?.passed && selectedCardId()) {
      alert('迁移校验通过，可以执行迁移');
    } else {
      alert('迁移校验未通过，请检查异常项');
    }
  };

  return (
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-1">
        <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
          <h3 class="text-sm font-medium text-gray-700 mb-4">待迁移卡片</h3>
          <div class="space-y-2">
            {cardsWithFrozenBalance().map(card => (
              <button
                key={card.id}
                onClick={() => setSelectedCardId(card.id)}
                class={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selectedCardId() === card.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <p class="text-sm font-medium text-gray-900">{card.name}</p>
                <p class="text-xs text-gray-500">余额: {formatCurrency(card.balance)}</p>
                <p class="text-xs text-gray-500">冻结: {formatCurrency(card.frozenBalance)}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div class="lg:col-span-2 space-y-6">
        {selectedCard() ? (
          <>
            <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div class="flex items-center justify-between mb-4">
                <h3 class="text-sm font-medium text-gray-700">迁移规则校验</h3>
                <span class={`text-xs font-medium px-2 py-1 rounded-full ${
                  checkResult()?.passed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}>
                  {checkResult()?.passed ? '校验通过' : '校验失败'}
                </span>
              </div>

              <div class="space-y-3">
                {checkResult()?.details.map((detail, index) => (
                  <div 
                    key={index}
                    class={`flex items-center justify-between p-3 rounded-lg ${
                      detail.passed ? 'bg-green-50' : 'bg-red-50'
                    }`}
                  >
                    <div class="flex items-center gap-2">
                      <span>{detail.passed ? '✓' : '✗'}</span>
                      <span class="text-sm text-gray-700">{detail.name}</span>
                    </div>
                    <span class={`text-xs ${detail.passed ? 'text-green-600' : 'text-red-600'}`}>
                      {detail.message}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {latestSnapshot() && (
              <DiffViewer
                expected={{
                  balance: latestSnapshot()!.snapshotBalance,
                  snapshotTime: latestSnapshot()!.snapshotTime,
                }}
                actual={{
                  balance: selectedCard()!.balance,
                  snapshotTime: selectedCard()!.updatedAt,
                }}
              />
            )}

            {balanceConsistency() && (
              <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
                <h3 class="text-sm font-medium text-gray-700 mb-3">余额一致性检查</h3>
                <div class="grid grid-cols-3 gap-4">
                  <div class="text-center">
                    <p class="text-xs text-gray-500">差异金额</p>
                    <p class={`text-lg font-bold ${
                      balanceConsistency()!.consistent ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {formatCurrency(balanceConsistency()!.difference)}
                    </p>
                  </div>
                  <div class="text-center">
                    <p class="text-xs text-gray-500">差异率</p>
                    <p class={`text-lg font-bold ${
                      balanceConsistency()!.consistent ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {(balanceConsistency()!.rate * 100).toFixed(2)}%
                    </p>
                  </div>
                  <div class="text-center">
                    <p class="text-xs text-gray-500">状态</p>
                    <p class={`text-lg font-bold ${
                      balanceConsistency()!.consistent ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {balanceConsistency()!.consistent ? '一致' : '不一致'}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div class="flex justify-end gap-3">
              <button
                onClick={() => openDrawer('snapshot-detail', latestSnapshot() || {})}
                class="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                查看快照详情
              </button>
              <button
                onClick={handleRunMigration}
                disabled={!checkResult()?.passed}
                class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                执行迁移
              </button>
            </div>
          </>
        ) : (
          <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-8 h-96 flex items-center justify-center text-gray-400">
            <div class="text-center">
              <p class="text-4xl mb-4">🔍</p>
              <p>请从左侧选择一张待迁移的卡片</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
