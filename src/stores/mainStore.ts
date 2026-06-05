import { createStore } from 'solid-js/store';
import type {
  PrepaidCardAccount,
  BalanceSnapshot,
  LossApplication,
  MigrationBatch,
  ConsumptionRecord,
  CardReplacementRecord,
  VerificationMaterial,
  StatusFlowRecord,
  RuleConfig,
  AbnormalEvent,
  FilterState,
  RecentAction,
  StatusType,
} from '../types';
import { mockService } from '../services/mockService';
import { seedData } from '../fixtures/seedData';

const STORAGE_KEYS = {
  PREPAID_CARD_ACCOUNT: 'prepaid_card_accounts',
  BALANCE_SNAPSHOT: 'balance_snapshots',
  LOSS_APPLICATION: 'loss_applications',
  MIGRATION_BATCH: 'migration_batches',
  CONSUMPTION_RECORD: 'consumption_records',
  CARD_REPLACEMENT: 'card_replacements',
  VERIFICATION_MATERIAL: 'verification_materials',
  STATUS_FLOW: 'status_flow_records',
  RULE_CONFIG: 'rule_configs',
  ABNORMAL_EVENT: 'abnormal_events',
  RECENT_ACTIONS: 'recent_actions',
};

function initSeedData() {
  if (!localStorage.getItem(STORAGE_KEYS.PREPAID_CARD_ACCOUNT)) {
    localStorage.setItem(STORAGE_KEYS.PREPAID_CARD_ACCOUNT, JSON.stringify(seedData.prepaidCardAccounts));
    localStorage.setItem(STORAGE_KEYS.BALANCE_SNAPSHOT, JSON.stringify(seedData.balanceSnapshots));
    localStorage.setItem(STORAGE_KEYS.LOSS_APPLICATION, JSON.stringify(seedData.lossApplications));
    localStorage.setItem(STORAGE_KEYS.MIGRATION_BATCH, JSON.stringify(seedData.migrationBatches));
    localStorage.setItem(STORAGE_KEYS.CONSUMPTION_RECORD, JSON.stringify(seedData.consumptionRecords));
    localStorage.setItem(STORAGE_KEYS.CARD_REPLACEMENT, JSON.stringify(seedData.cardReplacementRecords));
    localStorage.setItem(STORAGE_KEYS.VERIFICATION_MATERIAL, JSON.stringify(seedData.verificationMaterials));
    localStorage.setItem(STORAGE_KEYS.STATUS_FLOW, JSON.stringify(seedData.statusFlowRecords));
    localStorage.setItem(STORAGE_KEYS.RULE_CONFIG, JSON.stringify(seedData.ruleConfigs));
    localStorage.setItem(STORAGE_KEYS.ABNORMAL_EVENT, JSON.stringify(seedData.abnormalEvents));
  }
}

initSeedData();

const initialFilter: FilterState = {
  keywords: '',
  status: 'all',
  assignee: 'all',
  startTime: '',
  endTime: '',
  relatedBatchId: 'all',
  storeId: 'all',
};

export const [store, setStore] = createStore({
  prepaidCardAccounts: mockService.prepaidCardAccount.getAll(),
  balanceSnapshots: mockService.balanceSnapshot.getAll(),
  lossApplications: mockService.lossApplication.getAll(),
  migrationBatches: mockService.migrationBatch.getAll(),
  consumptionRecords: mockService.consumptionRecord.getAll(),
  cardReplacementRecords: mockService.cardReplacementRecord.getAll(),
  verificationMaterials: mockService.verificationMaterial.getAll(),
  statusFlowRecords: mockService.statusFlowRecord.getAll(),
  ruleConfigs: mockService.ruleConfig.getAll(),
  abnormalEvents: mockService.abnormalEvent.getAll(),
  
  filter: initialFilter,
  selectedIds: [] as string[],
  recentActions: JSON.parse(localStorage.getItem(STORAGE_KEYS.RECENT_ACTIONS) || '[]') as RecentAction[],
  
  activeDrawer: null as string | null,
  drawerData: null as Record<string, unknown> | null,
  
  commandPaletteOpen: false,
});

export function addRecentAction(action: Omit<RecentAction, 'id' | 'actionTime'>) {
  const newAction: RecentAction = {
    ...action,
    id: `${Date.now()}`,
    actionTime: new Date().toISOString(),
  };
  
  setStore('recentActions', prev => {
    const updated = [newAction, ...prev].slice(0, 50);
    localStorage.setItem(STORAGE_KEYS.RECENT_ACTIONS, JSON.stringify(updated));
    return updated;
  });
}

export function resetFilter() {
  setStore('filter', initialFilter);
}

export function updateFilter(filter: Partial<FilterState>) {
  setStore('filter', prev => ({ ...prev, ...filter }));
}

export function toggleSelect(id: string) {
  setStore('selectedIds', prev => {
    const index = prev.indexOf(id);
    if (index === -1) {
      return [...prev, id];
    }
    return prev.filter(i => i !== id);
  });
}

export function selectAll(ids: string[]) {
  setStore('selectedIds', ids);
}

export function clearSelection() {
  setStore('selectedIds', []);
}

export function openDrawer(drawer: string, data: Record<string, unknown>) {
  setStore('activeDrawer', drawer);
  setStore('drawerData', data);
}

export function closeDrawer() {
  setStore('activeDrawer', null);
  setStore('drawerData', null);
}

export function toggleCommandPalette() {
  setStore('commandPaletteOpen', prev => !prev);
}

export function updatePrepaidCardAccount(id: string, data: Partial<PrepaidCardAccount>) {
  const updated = mockService.prepaidCardAccount.update(id, data);
  if (updated) {
    setStore('prepaidCardAccounts', prev => 
      prev.map(item => item.id === id ? updated! : item)
    );
    addRecentAction({
      actionType: '更新预付卡账户',
      targetType: 'prepaidCardAccount',
      targetId: id,
      targetName: updated.name,
    });
  }
  return updated;
}

export function createPrepaidCardAccount(data: Omit<PrepaidCardAccount, 'id' | 'code' | 'createdAt' | 'updatedAt'>) {
  const created = mockService.prepaidCardAccount.create(data);
  setStore('prepaidCardAccounts', prev => [...prev, created]);
  addRecentAction({
    actionType: '创建预付卡账户',
    targetType: 'prepaidCardAccount',
    targetId: created.id,
    targetName: created.name,
  });
  return created;
}

export function deletePrepaidCardAccount(id: string) {
  const success = mockService.prepaidCardAccount.delete(id);
  if (success) {
    setStore('prepaidCardAccounts', prev => prev.filter(item => item.id !== id));
    addRecentAction({
      actionType: '删除预付卡账户',
      targetType: 'prepaidCardAccount',
      targetId: id,
      targetName: '预付卡账户',
    });
  }
  return success;
}

export function updateLossApplication(id: string, data: Partial<LossApplication>) {
  const updated = mockService.lossApplication.update(id, data);
  if (updated) {
    setStore('lossApplications', prev => 
      prev.map(item => item.id === id ? updated! : item)
    );
    addRecentAction({
      actionType: '更新挂失申请',
      targetType: 'lossApplication',
      targetId: id,
      targetName: updated.name,
    });
  }
}

export function createLossApplication(data: Omit<LossApplication, 'id' | 'code' | 'createdAt' | 'updatedAt'>) {
  const created = mockService.lossApplication.create(data);
  setStore('lossApplications', prev => [...prev, created]);
  addRecentAction({
    actionType: '创建挂失申请',
    targetType: 'lossApplication',
    targetId: created.id,
    targetName: created.name,
  });
  return created;
}

export function updateMigrationBatch(id: string, data: Partial<MigrationBatch>) {
  const updated = mockService.migrationBatch.update(id, data);
  if (updated) {
    setStore('migrationBatches', prev => 
      prev.map(item => item.id === id ? updated! : item)
    );
    addRecentAction({
      actionType: '更新迁移批次',
      targetType: 'migrationBatch',
      targetId: id,
      targetName: updated.name,
    });
  }
}

export function createMigrationBatch(data: Omit<MigrationBatch, 'id' | 'code' | 'createdAt' | 'updatedAt'>) {
  const created = mockService.migrationBatch.create(data);
  setStore('migrationBatches', prev => [...prev, created]);
  addRecentAction({
    actionType: '创建迁移批次',
    targetType: 'migrationBatch',
    targetId: created.id,
    targetName: created.name,
  });
  return created;
}

export function updateBalanceSnapshot(id: string, data: Partial<BalanceSnapshot>) {
  const updated = mockService.balanceSnapshot.update(id, data);
  if (updated) {
    setStore('balanceSnapshots', prev => 
      prev.map(item => item.id === id ? updated! : item)
    );
    addRecentAction({
      actionType: '更新余额快照',
      targetType: 'balanceSnapshot',
      targetId: id,
      targetName: updated.name,
    });
  }
}

export function createBalanceSnapshot(data: Omit<BalanceSnapshot, 'id' | 'code' | 'createdAt' | 'updatedAt'>) {
  const created = mockService.balanceSnapshot.create(data);
  setStore('balanceSnapshots', prev => [...prev, created]);
  addRecentAction({
    actionType: '创建余额快照',
    targetType: 'balanceSnapshot',
    targetId: created.id,
    targetName: created.name,
  });
  return created;
}

export function updateAbnormalEvent(id: string, data: Partial<AbnormalEvent>) {
  const updated = mockService.abnormalEvent.update(id, data);
  if (updated) {
    setStore('abnormalEvents', prev => 
      prev.map(item => item.id === id ? updated! : item)
    );
    addRecentAction({
      actionType: '更新异常事件',
      targetType: 'abnormalEvent',
      targetId: id,
      targetName: updated.name,
    });
  }
}

export function updateVerificationMaterial(id: string, data: Partial<VerificationMaterial>) {
  const updated = mockService.verificationMaterial.update(id, data);
  if (updated) {
    setStore('verificationMaterials', prev => 
      prev.map(item => item.id === id ? updated! : item)
    );
    addRecentAction({
      actionType: '更新核验材料',
      targetType: 'verificationMaterial',
      targetId: id,
      targetName: updated.name,
    });
  }
}

export function createVerificationMaterial(data: Omit<VerificationMaterial, 'id' | 'code' | 'createdAt' | 'updatedAt'>) {
  const created = mockService.verificationMaterial.create(data);
  setStore('verificationMaterials', prev => [...prev, created]);
  addRecentAction({
    actionType: '创建核验材料',
    targetType: 'verificationMaterial',
    targetId: created.id,
    targetName: created.name,
  });
  return created;
}

export function addStatusFlowRecord(data: Omit<StatusFlowRecord, 'id'>) {
  const created = mockService.statusFlowRecord.create(data);
  setStore('statusFlowRecords', prev => [...prev, created]);
  return created;
}

export function updateStatus(entityType: string, id: string, newStatus: StatusType, remark: string, operator: string = '当前用户') {
  const entityMap: Record<string, { getAll: () => unknown[], update: (id: string, data: unknown) => unknown }> = {
    prepaidCardAccount: mockService.prepaidCardAccount,
    lossApplication: mockService.lossApplication,
    migrationBatch: mockService.migrationBatch,
    balanceSnapshot: mockService.balanceSnapshot,
    abnormalEvent: mockService.abnormalEvent,
    verificationMaterial: mockService.verificationMaterial,
  };
  
  const service = entityMap[entityType];
  if (!service) return;
  
  const entity = service.getAll().find((e: { id: string }) => e.id === id);
  if (!entity) return;
  
  const prevStatus = (entity as { status: StatusType }).status;
  
  service.update(id, { status: newStatus, remark });
  
  addStatusFlowRecord({
    targetId: id,
    targetType: entityType as StatusFlowRecord['targetType'],
    fromStatus: prevStatus,
    toStatus: newStatus,
    operator,
    operateTime: new Date().toISOString(),
    remark,
  });
  
  addRecentAction({
    actionType: `状态变更: ${prevStatus} -> ${newStatus}`,
    targetType: entityType,
    targetId: id,
    targetName: (entity as { name: string }).name,
  });
}

export function clearAllData() {
  mockService.clearAllData();
  localStorage.removeItem(STORAGE_KEYS.RECENT_ACTIONS);
  setStore({
    prepaidCardAccounts: [],
    balanceSnapshots: [],
    lossApplications: [],
    migrationBatches: [],
    consumptionRecords: [],
    cardReplacementRecords: [],
    verificationMaterials: [],
    statusFlowRecords: [],
    ruleConfigs: [],
    abnormalEvents: [],
    recentActions: [],
  });
}

export function reinitializeSeedData() {
  clearAllData();
  initSeedData();
  setStore({
    prepaidCardAccounts: mockService.prepaidCardAccount.getAll(),
    balanceSnapshots: mockService.balanceSnapshot.getAll(),
    lossApplications: mockService.lossApplication.getAll(),
    migrationBatches: mockService.migrationBatch.getAll(),
    consumptionRecords: mockService.consumptionRecord.getAll(),
    cardReplacementRecords: mockService.cardReplacementRecord.getAll(),
    verificationMaterials: mockService.verificationMaterial.getAll(),
    statusFlowRecords: mockService.statusFlowRecord.getAll(),
    ruleConfigs: mockService.ruleConfig.getAll(),
    abnormalEvents: mockService.abnormalEvent.getAll(),
  });
}
