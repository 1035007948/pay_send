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
  MigrationCheckResult,
  EntityType,
} from '../types';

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
};

function getStorage<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

function setStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

function generateCode(prefix: string): string {
  return `${prefix}${Date.now().toString().slice(-8)}${Math.random().toString(36).substr(2, 4).toUpperCase()}`;
}

export const mockService = {
  prepaidCardAccount: {
    getAll: (): PrepaidCardAccount[] => getStorage(STORAGE_KEYS.PREPAID_CARD_ACCOUNT),
    getById: (id: string): PrepaidCardAccount | undefined => 
      getStorage<PrepaidCardAccount>(STORAGE_KEYS.PREPAID_CARD_ACCOUNT).find(item => item.id === id),
    create: (data: Omit<PrepaidCardAccount, 'id' | 'code' | 'createdAt' | 'updatedAt'>): PrepaidCardAccount => {
      const now = new Date().toISOString();
      const item: PrepaidCardAccount = {
        ...data,
        id: generateId(),
        code: generateCode('CARD'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<PrepaidCardAccount>(STORAGE_KEYS.PREPAID_CARD_ACCOUNT);
      items.push(item);
      setStorage(STORAGE_KEYS.PREPAID_CARD_ACCOUNT, items);
      return item;
    },
    update: (id: string, data: Partial<PrepaidCardAccount>): PrepaidCardAccount | undefined => {
      const items = getStorage<PrepaidCardAccount>(STORAGE_KEYS.PREPAID_CARD_ACCOUNT);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.PREPAID_CARD_ACCOUNT, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<PrepaidCardAccount>(STORAGE_KEYS.PREPAID_CARD_ACCOUNT);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.PREPAID_CARD_ACCOUNT, filtered);
        return true;
      }
      return false;
    },
    filter: (filter: FilterState): PrepaidCardAccount[] => {
      let items = getStorage<PrepaidCardAccount>(STORAGE_KEYS.PREPAID_CARD_ACCOUNT);
      if (filter.keywords) {
        const kw = filter.keywords.toLowerCase();
        items = items.filter(item => 
          item.code.toLowerCase().includes(kw) || 
          item.name.toLowerCase().includes(kw) ||
          item.cardNumber.includes(kw)
        );
      }
      if (filter.status !== 'all') {
        items = items.filter(item => item.status === filter.status);
      }
      if (filter.assignee !== 'all') {
        items = items.filter(item => item.assignee === filter.assignee);
      }
      if (filter.storeId !== 'all') {
        items = items.filter(item => item.storeId === filter.storeId);
      }
      if (filter.startTime) {
        items = items.filter(item => item.createdAt >= filter.startTime);
      }
      if (filter.endTime) {
        items = items.filter(item => item.createdAt <= filter.endTime);
      }
      return items;
    },
  },

  balanceSnapshot: {
    getAll: (): BalanceSnapshot[] => getStorage(STORAGE_KEYS.BALANCE_SNAPSHOT),
    getById: (id: string): BalanceSnapshot | undefined => 
      getStorage<BalanceSnapshot>(STORAGE_KEYS.BALANCE_SNAPSHOT).find(item => item.id === id),
    getByCardId: (cardId: string): BalanceSnapshot[] => 
      getStorage<BalanceSnapshot>(STORAGE_KEYS.BALANCE_SNAPSHOT).filter(item => item.cardId === cardId),
    create: (data: Omit<BalanceSnapshot, 'id' | 'code' | 'createdAt' | 'updatedAt'>): BalanceSnapshot => {
      const now = new Date().toISOString();
      const item: BalanceSnapshot = {
        ...data,
        id: generateId(),
        code: generateCode('SNAP'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<BalanceSnapshot>(STORAGE_KEYS.BALANCE_SNAPSHOT);
      items.push(item);
      setStorage(STORAGE_KEYS.BALANCE_SNAPSHOT, items);
      return item;
    },
    update: (id: string, data: Partial<BalanceSnapshot>): BalanceSnapshot | undefined => {
      const items = getStorage<BalanceSnapshot>(STORAGE_KEYS.BALANCE_SNAPSHOT);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.BALANCE_SNAPSHOT, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<BalanceSnapshot>(STORAGE_KEYS.BALANCE_SNAPSHOT);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.BALANCE_SNAPSHOT, filtered);
        return true;
      }
      return false;
    },
  },

  lossApplication: {
    getAll: (): LossApplication[] => getStorage(STORAGE_KEYS.LOSS_APPLICATION),
    getById: (id: string): LossApplication | undefined => 
      getStorage<LossApplication>(STORAGE_KEYS.LOSS_APPLICATION).find(item => item.id === id),
    getByCardId: (cardId: string): LossApplication[] => 
      getStorage<LossApplication>(STORAGE_KEYS.LOSS_APPLICATION).filter(item => item.cardId === cardId),
    create: (data: Omit<LossApplication, 'id' | 'code' | 'createdAt' | 'updatedAt'>): LossApplication => {
      const now = new Date().toISOString();
      const item: LossApplication = {
        ...data,
        id: generateId(),
        code: generateCode('LOSS'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<LossApplication>(STORAGE_KEYS.LOSS_APPLICATION);
      items.push(item);
      setStorage(STORAGE_KEYS.LOSS_APPLICATION, items);
      return item;
    },
    update: (id: string, data: Partial<LossApplication>): LossApplication | undefined => {
      const items = getStorage<LossApplication>(STORAGE_KEYS.LOSS_APPLICATION);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.LOSS_APPLICATION, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<LossApplication>(STORAGE_KEYS.LOSS_APPLICATION);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.LOSS_APPLICATION, filtered);
        return true;
      }
      return false;
    },
  },

  migrationBatch: {
    getAll: (): MigrationBatch[] => getStorage(STORAGE_KEYS.MIGRATION_BATCH),
    getById: (id: string): MigrationBatch | undefined => 
      getStorage<MigrationBatch>(STORAGE_KEYS.MIGRATION_BATCH).find(item => item.id === id),
    create: (data: Omit<MigrationBatch, 'id' | 'code' | 'createdAt' | 'updatedAt'>): MigrationBatch => {
      const now = new Date().toISOString();
      const item: MigrationBatch = {
        ...data,
        id: generateId(),
        code: generateCode('BATCH'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<MigrationBatch>(STORAGE_KEYS.MIGRATION_BATCH);
      items.push(item);
      setStorage(STORAGE_KEYS.MIGRATION_BATCH, items);
      return item;
    },
    update: (id: string, data: Partial<MigrationBatch>): MigrationBatch | undefined => {
      const items = getStorage<MigrationBatch>(STORAGE_KEYS.MIGRATION_BATCH);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.MIGRATION_BATCH, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<MigrationBatch>(STORAGE_KEYS.MIGRATION_BATCH);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.MIGRATION_BATCH, filtered);
        return true;
      }
      return false;
    },
  },

  consumptionRecord: {
    getAll: (): ConsumptionRecord[] => getStorage(STORAGE_KEYS.CONSUMPTION_RECORD),
    getById: (id: string): ConsumptionRecord | undefined => 
      getStorage<ConsumptionRecord>(STORAGE_KEYS.CONSUMPTION_RECORD).find(item => item.id === id),
    getByCardId: (cardId: string): ConsumptionRecord[] => 
      getStorage<ConsumptionRecord>(STORAGE_KEYS.CONSUMPTION_RECORD).filter(item => item.cardId === cardId),
    create: (data: Omit<ConsumptionRecord, 'id' | 'code' | 'createdAt' | 'updatedAt'>): ConsumptionRecord => {
      const now = new Date().toISOString();
      const item: ConsumptionRecord = {
        ...data,
        id: generateId(),
        code: generateCode('CONS'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<ConsumptionRecord>(STORAGE_KEYS.CONSUMPTION_RECORD);
      items.push(item);
      setStorage(STORAGE_KEYS.CONSUMPTION_RECORD, items);
      return item;
    },
    update: (id: string, data: Partial<ConsumptionRecord>): ConsumptionRecord | undefined => {
      const items = getStorage<ConsumptionRecord>(STORAGE_KEYS.CONSUMPTION_RECORD);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.CONSUMPTION_RECORD, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<ConsumptionRecord>(STORAGE_KEYS.CONSUMPTION_RECORD);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.CONSUMPTION_RECORD, filtered);
        return true;
      }
      return false;
    },
  },

  cardReplacementRecord: {
    getAll: (): CardReplacementRecord[] => getStorage(STORAGE_KEYS.CARD_REPLACEMENT),
    getById: (id: string): CardReplacementRecord | undefined => 
      getStorage<CardReplacementRecord>(STORAGE_KEYS.CARD_REPLACEMENT).find(item => item.id === id),
    create: (data: Omit<CardReplacementRecord, 'id' | 'code' | 'createdAt' | 'updatedAt'>): CardReplacementRecord => {
      const now = new Date().toISOString();
      const item: CardReplacementRecord = {
        ...data,
        id: generateId(),
        code: generateCode('REPL'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<CardReplacementRecord>(STORAGE_KEYS.CARD_REPLACEMENT);
      items.push(item);
      setStorage(STORAGE_KEYS.CARD_REPLACEMENT, items);
      return item;
    },
    update: (id: string, data: Partial<CardReplacementRecord>): CardReplacementRecord | undefined => {
      const items = getStorage<CardReplacementRecord>(STORAGE_KEYS.CARD_REPLACEMENT);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.CARD_REPLACEMENT, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<CardReplacementRecord>(STORAGE_KEYS.CARD_REPLACEMENT);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.CARD_REPLACEMENT, filtered);
        return true;
      }
      return false;
    },
  },

  verificationMaterial: {
    getAll: (): VerificationMaterial[] => getStorage(STORAGE_KEYS.VERIFICATION_MATERIAL),
    getById: (id: string): VerificationMaterial | undefined => 
      getStorage<VerificationMaterial>(STORAGE_KEYS.VERIFICATION_MATERIAL).find(item => item.id === id),
    getByApplicationId: (applicationId: string): VerificationMaterial[] => 
      getStorage<VerificationMaterial>(STORAGE_KEYS.VERIFICATION_MATERIAL).filter(item => item.applicationId === applicationId),
    create: (data: Omit<VerificationMaterial, 'id' | 'code' | 'createdAt' | 'updatedAt'>): VerificationMaterial => {
      const now = new Date().toISOString();
      const item: VerificationMaterial = {
        ...data,
        id: generateId(),
        code: generateCode('VERI'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<VerificationMaterial>(STORAGE_KEYS.VERIFICATION_MATERIAL);
      items.push(item);
      setStorage(STORAGE_KEYS.VERIFICATION_MATERIAL, items);
      return item;
    },
    update: (id: string, data: Partial<VerificationMaterial>): VerificationMaterial | undefined => {
      const items = getStorage<VerificationMaterial>(STORAGE_KEYS.VERIFICATION_MATERIAL);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.VERIFICATION_MATERIAL, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<VerificationMaterial>(STORAGE_KEYS.VERIFICATION_MATERIAL);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.VERIFICATION_MATERIAL, filtered);
        return true;
      }
      return false;
    },
  },

  statusFlowRecord: {
    getAll: (): StatusFlowRecord[] => getStorage(STORAGE_KEYS.STATUS_FLOW),
    getById: (id: string): StatusFlowRecord | undefined => 
      getStorage<StatusFlowRecord>(STORAGE_KEYS.STATUS_FLOW).find(item => item.id === id),
    getByTargetId: (targetId: string): StatusFlowRecord[] => 
      getStorage<StatusFlowRecord>(STORAGE_KEYS.STATUS_FLOW).filter(item => item.targetId === targetId),
    create: (data: Omit<StatusFlowRecord, 'id'>): StatusFlowRecord => {
      const item: StatusFlowRecord = {
        ...data,
        id: generateId(),
      };
      const items = getStorage<StatusFlowRecord>(STORAGE_KEYS.STATUS_FLOW);
      items.push(item);
      setStorage(STORAGE_KEYS.STATUS_FLOW, items);
      return item;
    },
  },

  ruleConfig: {
    getAll: (): RuleConfig[] => getStorage(STORAGE_KEYS.RULE_CONFIG),
    getById: (id: string): RuleConfig | undefined => 
      getStorage<RuleConfig>(STORAGE_KEYS.RULE_CONFIG).find(item => item.id === id),
    create: (data: Omit<RuleConfig, 'id' | 'code' | 'createdAt' | 'updatedAt'>): RuleConfig => {
      const now = new Date().toISOString();
      const item: RuleConfig = {
        ...data,
        id: generateId(),
        code: generateCode('RULE'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<RuleConfig>(STORAGE_KEYS.RULE_CONFIG);
      items.push(item);
      setStorage(STORAGE_KEYS.RULE_CONFIG, items);
      return item;
    },
    update: (id: string, data: Partial<RuleConfig>): RuleConfig | undefined => {
      const items = getStorage<RuleConfig>(STORAGE_KEYS.RULE_CONFIG);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.RULE_CONFIG, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<RuleConfig>(STORAGE_KEYS.RULE_CONFIG);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.RULE_CONFIG, filtered);
        return true;
      }
      return false;
    },
  },

  abnormalEvent: {
    getAll: (): AbnormalEvent[] => getStorage(STORAGE_KEYS.ABNORMAL_EVENT),
    getById: (id: string): AbnormalEvent | undefined => 
      getStorage<AbnormalEvent>(STORAGE_KEYS.ABNORMAL_EVENT).find(item => item.id === id),
    create: (data: Omit<AbnormalEvent, 'id' | 'code' | 'createdAt' | 'updatedAt'>): AbnormalEvent => {
      const now = new Date().toISOString();
      const item: AbnormalEvent = {
        ...data,
        id: generateId(),
        code: generateCode('ABNO'),
        createdAt: now,
        updatedAt: now,
      };
      const items = getStorage<AbnormalEvent>(STORAGE_KEYS.ABNORMAL_EVENT);
      items.push(item);
      setStorage(STORAGE_KEYS.ABNORMAL_EVENT, items);
      return item;
    },
    update: (id: string, data: Partial<AbnormalEvent>): AbnormalEvent | undefined => {
      const items = getStorage<AbnormalEvent>(STORAGE_KEYS.ABNORMAL_EVENT);
      const index = items.findIndex(item => item.id === id);
      if (index !== -1) {
        items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
        setStorage(STORAGE_KEYS.ABNORMAL_EVENT, items);
        return items[index];
      }
      return undefined;
    },
    delete: (id: string): boolean => {
      const items = getStorage<AbnormalEvent>(STORAGE_KEYS.ABNORMAL_EVENT);
      const filtered = items.filter(item => item.id !== id);
      if (filtered.length !== items.length) {
        setStorage(STORAGE_KEYS.ABNORMAL_EVENT, filtered);
        return true;
      }
      return false;
    },
  },

  calculateMigrationCheck: (cardId: string): MigrationCheckResult => {
    const card = mockService.prepaidCardAccount.getById(cardId);
    const snapshots = mockService.balanceSnapshot.getByCardId(cardId);
    const applications = mockService.lossApplication.getByCardId(cardId);
    const records = mockService.consumptionRecord.getByCardId(cardId);
    
    const details: MigrationCheckResult['details'] = [];
    
    if (!card) {
      details.push({ name: '预付卡账户', passed: false, message: '账户不存在' });
    } else {
      details.push({ name: '预付卡账户', passed: true, message: '账户有效' });
    }
    
    const latestSnapshot = snapshots.sort((a, b) => new Date(b.snapshotTime).getTime() - new Date(a.snapshotTime))[0];
    if (!latestSnapshot) {
      details.push({ name: '余额快照', passed: false, message: '缺少余额快照' });
    } else {
      details.push({ name: '余额快照', passed: true, message: `最新快照: ${latestSnapshot.snapshotTime}` });
    }
    
    if (applications.length > 3) {
      details.push({ name: '重复申请检查', passed: false, message: `重复申请次数: ${applications.length}，超过阈值3次` });
    } else {
      details.push({ name: '重复申请检查', passed: true, message: `申请次数: ${applications.length}，未超限` });
    }
    
    const frozenCard = card && card.frozenBalance > 0;
    if (frozenCard && !latestSnapshot?.frozenTime) {
      details.push({ name: '冻结时间校验', passed: false, message: '卡片已冻结但快照未记录冻结时间' });
    } else if (frozenCard) {
      details.push({ name: '冻结时间校验', passed: true, message: `冻结时间: ${latestSnapshot?.frozenTime}` });
    } else {
      details.push({ name: '冻结时间校验', passed: true, message: '卡片未冻结' });
    }
    
    const recentConsumptions = records.filter(r => {
      const time = new Date(r.transactionTime);
      return time > new Date(Date.now() - 24 * 60 * 60 * 1000);
    });
    if (recentConsumptions.length > 0) {
      details.push({ name: '近期消费检查', passed: false, message: `24小时内有${recentConsumptions.length}笔消费记录` });
    } else {
      details.push({ name: '近期消费检查', passed: true, message: '24小时内无消费记录' });
    }
    
    const passed = details.every(d => d.passed);
    
    return {
      passed,
      message: passed ? '校验通过' : '校验未通过，请检查异常项',
      details,
    };
  },

  exportToJson: (entityType: EntityType): string => {
    const data = mockService[entityType]?.getAll?.() || [];
    return JSON.stringify(data, null, 2);
  },

  exportToCsv: (entityType: EntityType): string => {
    const data = mockService[entityType]?.getAll?.() || [];
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const rows = data.map(item => headers.map(h => `"${String(item[h as keyof typeof item] || '')}"`).join(','));
    
    return [headers.join(','), ...rows].join('\n');
  },

  clearAllData: (): void => {
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
  },

  getAggregatedStats: () => {
    const batches = mockService.migrationBatch.getAll();
    const events = mockService.abnormalEvent.getAll();
    const applications = mockService.lossApplication.getAll();
    
    const totalBatches = batches.length;
    const successBatches = batches.filter(b => b.status === 'confirmed').length;
    const successRate = totalBatches > 0 ? (successBatches / totalBatches) * 100 : 0;
    
    const totalAmount = batches.reduce((sum, b) => sum + b.totalAmount, 0);
    
    const unresolvedEvents = events.filter(e => !e.resolvedAt).length;
    const criticalEvents = events.filter(e => e.priority === 'critical' && !e.resolvedAt).length;
    
    const pendingApplications = applications.filter(a => a.status === 'pending_review').length;
    
    return {
      totalBatches,
      successRate: successRate.toFixed(1),
      totalAmount,
      unresolvedEvents,
      criticalEvents,
      pendingApplications,
    };
  },
};
