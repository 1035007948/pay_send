import { createSignal, createEffect } from 'solid-js';
import { store } from '../stores/mainStore';
import { calculateMigrationCheck } from '../utils/ruleEngine';
import type { MigrationCheckResult } from '../types';

export function useMigrationCheck(cardId: string) {
  const [result, setResult] = createSignal<MigrationCheckResult | null>(null);
  
  createEffect(() => {
    const card = store.prepaidCardAccounts.find(c => c.id === cardId);
    const snapshots = store.balanceSnapshots.filter(s => s.cardId === cardId);
    const applications = store.lossApplications.filter(a => a.cardId === cardId);
    const records = store.consumptionRecords.filter(r => r.cardId === cardId);
    
    setResult(calculateMigrationCheck(card, snapshots, applications, records));
  });
  
  return { result };
}
