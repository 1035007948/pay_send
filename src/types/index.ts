export type StatusType = 'draft' | 'pending_review' | 'pending_supplement' | 'confirmed' | 'archived' | 'rejected';

export type PriorityType = 'low' | 'medium' | 'high' | 'critical';

export interface BaseEntity {
  id: string;
  code: string;
  name: string;
  status: StatusType;
  assignee: string;
  createdAt: string;
  updatedAt: string;
  remark: string;
  relatedBatchId?: string;
}

export interface PrepaidCardAccount extends BaseEntity {
  cardNumber: string;
  balance: number;
  frozenBalance: number;
  openDate: string;
  expireDate: string;
  customerName: string;
  phone: string;
  idCard: string;
  storeId: string;
  storeName: string;
}

export interface BalanceSnapshot extends BaseEntity {
  cardId: string;
  cardNumber: string;
  snapshotBalance: number;
  snapshotTime: string;
  frozenTime?: string;
  sourceType: 'system' | 'manual' | 'auto';
}

export interface LossApplication extends BaseEntity {
  cardId: string;
  cardNumber: string;
  applyTime: string;
  lossType: 'lost' | 'stolen' | 'damaged';
  evidenceFiles: string[];
  rejectReason?: string;
}

export interface MigrationBatch extends BaseEntity {
  batchType: 'balance_migration' | 'card_replacement';
  totalAmount: number;
  successCount: number;
  failCount: number;
  startTime: string;
  endTime?: string;
  records: string[];
}

export interface ConsumptionRecord extends BaseEntity {
  cardId: string;
  cardNumber: string;
  transactionTime: string;
  amount: number;
  storeId: string;
  storeName: string;
  transactionType: 'consume' | 'refund' | 'recharge';
  orderNumber: string;
}

export interface CardReplacementRecord extends BaseEntity {
  originalCardId: string;
  newCardId: string;
  originalCardNumber: string;
  newCardNumber: string;
  replaceTime: string;
  operator: string;
}

export interface VerificationMaterial extends BaseEntity {
  applicationId: string;
  materialType: 'id_card_front' | 'id_card_back' | 'loss_report' | 'other';
  fileUrl: string;
  verifiedBy?: string;
  verifiedAt?: string;
}

export interface StatusFlowRecord {
  id: string;
  targetId: string;
  targetType: 'account' | 'application' | 'batch' | 'snapshot';
  fromStatus: StatusType;
  toStatus: StatusType;
  operator: string;
  operateTime: string;
  remark: string;
}

export interface RuleConfig extends BaseEntity {
  ruleType: 'migration_check' | 'balance_diff' | 'verification';
  condition: string;
  threshold: number;
  action: string;
  enabled: boolean;
}

export interface AbnormalEvent extends BaseEntity {
  eventType: 'balance_mismatch' | 'duplicate_application' | 'expired_card' | 'frozen_card';
  triggerField: string;
  threshold: number;
  actualValue: number;
  handler?: string;
  deadline?: string;
  resolvedAt?: string;
  priority: PriorityType;
}

export interface FilterState {
  keywords: string;
  status: StatusType | 'all';
  assignee: string | 'all';
  startTime: string;
  endTime: string;
  relatedBatchId: string | 'all';
  storeId: string | 'all';
}

export interface RecentAction {
  id: string;
  actionType: string;
  targetType: string;
  targetId: string;
  targetName: string;
  actionTime: string;
}

export interface SlaInfo {
  deadline: string;
  remainingSeconds: number;
  status: 'normal' | 'warning' | 'critical';
}

export type EntityType = 
  | 'prepaidCardAccount' 
  | 'balanceSnapshot' 
  | 'lossApplication' 
  | 'migrationBatch' 
  | 'consumptionRecord' 
  | 'cardReplacementRecord' 
  | 'verificationMaterial' 
  | 'statusFlowRecord' 
  | 'ruleConfig' 
  | 'abnormalEvent';

export interface MigrationCheckResult {
  passed: boolean;
  message: string;
  details: {
    name: string;
    passed: boolean;
    message: string;
  }[];
}

export interface ImportPreviewItem {
  rowIndex: number;
  data: Record<string, string>;
  valid: boolean;
  errors: string[];
}

export interface FieldMapping {
  sourceField: string;
  targetField: string;
}
