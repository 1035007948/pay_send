import { z } from 'zod';

export const PrepaidCardAccountSchema = z.object({
  name: z.string().min(1, '名称不能为空'),
  cardNumber: z.string().regex(/^\d{16,19}$/, '卡号格式不正确'),
  balance: z.number().min(0, '余额不能为负数'),
  frozenBalance: z.number().min(0, '冻结余额不能为负数'),
  openDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '开卡日期格式不正确'),
  expireDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, '到期日期格式不正确'),
  customerName: z.string().min(1, '客户姓名不能为空'),
  phone: z.string().regex(/^1[3-9]\d{9}$/, '手机号格式不正确').optional(),
  idCard: z.string().regex(/^\d{17}[\dXx]$/, '身份证号格式不正确').optional(),
  storeId: z.string().min(1, '门店不能为空'),
  assignee: z.string().min(1, '负责人不能为空'),
});

export const LossApplicationSchema = z.object({
  cardId: z.string().min(1, '预付卡账户不能为空'),
  applyTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z?$/, '申请时间格式不正确'),
  lossType: z.enum(['lost', 'stolen', 'damaged']),
  evidenceFiles: z.array(z.string()).min(1, '至少需要上传一份证据文件'),
  assignee: z.string().min(1, '负责人不能为空'),
});

export const BalanceSnapshotSchema = z.object({
  cardId: z.string().min(1, '预付卡账户不能为空'),
  snapshotBalance: z.number().min(0, '快照余额不能为负数'),
  snapshotTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z?$/, '快照时间格式不正确'),
  sourceType: z.enum(['system', 'manual', 'auto']),
  assignee: z.string().min(1, '负责人不能为空'),
});

export const MigrationBatchSchema = z.object({
  batchType: z.enum(['balance_migration', 'card_replacement']),
  totalAmount: z.number().min(0, '总金额不能为负数'),
  startTime: z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z?$/, '开始时间格式不正确'),
  records: z.array(z.string()).min(1, '至少需要包含一条记录'),
  assignee: z.string().min(1, '负责人不能为空'),
});

export const VerificationMaterialSchema = z.object({
  applicationId: z.string().min(1, '关联申请不能为空'),
  materialType: z.enum(['id_card_front', 'id_card_back', 'loss_report', 'other']),
  fileUrl: z.string().min(1, '文件路径不能为空'),
  assignee: z.string().min(1, '负责人不能为空'),
});

export function validatePrepaidCardAccount(data: Record<string, unknown>) {
  return PrepaidCardAccountSchema.safeParse(data);
}

export function validateLossApplication(data: Record<string, unknown>) {
  return LossApplicationSchema.safeParse(data);
}

export function validateBalanceSnapshot(data: Record<string, unknown>) {
  return BalanceSnapshotSchema.safeParse(data);
}

export function validateMigrationBatch(data: Record<string, unknown>) {
  return MigrationBatchSchema.safeParse(data);
}

export function validateVerificationMaterial(data: Record<string, unknown>) {
  return VerificationMaterialSchema.safeParse(data);
}

export function validateMobile(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone);
}

export function validateIdCard(idCard: string): boolean {
  return /^\d{17}[\dXx]$/.test(idCard);
}

export function validateCardNumber(cardNumber: string): boolean {
  return /^\d{16,19}$/.test(cardNumber);
}

export function validateDate(dateStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(dateStr);
}

export function validateDateTime(dateTimeStr: string): boolean {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z?$/.test(dateTimeStr);
}
