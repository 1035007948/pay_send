import { describe, it, expect } from 'vitest';
import { 
  calculateMigrationCheck, 
  calculateBalanceDifference, 
  calculateBalanceDifferenceRate, 
  checkBalanceConsistency,
  validateApplicationConsistency,
  getStatusTransitionOptions,
  isTransitionAllowed,
} from '../src/utils/ruleEngine';
import type { PrepaidCardAccount, BalanceSnapshot, LossApplication, ConsumptionRecord } from '../src/types';

describe('ruleEngine', () => {
  const mockCard: PrepaidCardAccount = {
    id: 'card-001',
    code: 'CARD001',
    name: 'Test Card',
    status: 'confirmed',
    assignee: 'Test User',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    remark: '',
    cardNumber: '622202******1001',
    balance: 1000,
    frozenBalance: 0,
    openDate: '2024-01-01',
    expireDate: '2029-01-01',
    customerName: 'Test Customer',
    phone: '13800138000',
    idCard: '110101********1001',
    storeId: 'ST001',
    storeName: 'Test Store',
  };

  const mockSnapshot: BalanceSnapshot = {
    id: 'snap-001',
    code: 'SNAP001',
    name: 'Test Snapshot',
    status: 'confirmed',
    assignee: 'Test User',
    createdAt: '2024-01-01T00:00:00Z',
    updatedAt: '2024-01-01T00:00:00Z',
    remark: '',
    cardId: 'card-001',
    cardNumber: '622202******1001',
    snapshotBalance: 1000,
    snapshotTime: '2024-01-01T00:00:00Z',
    sourceType: 'system',
  };

  it('calculateBalanceDifference should return correct difference', () => {
    const result = calculateBalanceDifference(mockCard, mockSnapshot);
    expect(result).toBe(0);

    const cardWithDiff = { ...mockCard, balance: 900 };
    const resultWithDiff = calculateBalanceDifference(cardWithDiff, mockSnapshot);
    expect(resultWithDiff).toBe(100);
  });

  it('calculateBalanceDifferenceRate should return correct rate', () => {
    const result = calculateBalanceDifferenceRate(mockCard, mockSnapshot);
    expect(result).toBe(0);

    const cardWithDiff = { ...mockCard, balance: 900 };
    const resultWithDiff = calculateBalanceDifferenceRate(cardWithDiff, mockSnapshot);
    expect(resultWithDiff).toBe(0.1);
  });

  it('checkBalanceConsistency should return correct result', () => {
    const result = checkBalanceConsistency(mockCard, mockSnapshot);
    expect(result.consistent).toBe(true);
    expect(result.difference).toBe(0);
    expect(result.rate).toBe(0);

    const cardWithDiff = { ...mockCard, balance: 900 };
    const resultWithDiff = checkBalanceConsistency(cardWithDiff, mockSnapshot);
    expect(resultWithDiff.consistent).toBe(false);
    expect(resultWithDiff.difference).toBe(100);
    expect(resultWithDiff.rate).toBe(0.1);
  });

  it('validateApplicationConsistency should return valid when all fields present', () => {
    const application: LossApplication = {
      id: 'loss-001',
      code: 'LOSS001',
      name: 'Test Application',
      status: 'pending_review',
      assignee: 'Test User',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      remark: '',
      cardId: 'card-001',
      cardNumber: '622202******1001',
      applyTime: '2024-01-01T00:00:00Z',
      lossType: 'lost',
      evidenceFiles: ['file1.jpg'],
    };

    const result = validateApplicationConsistency(mockCard, mockSnapshot, application);
    expect(result.valid).toBe(true);
    expect(result.missingFields).toHaveLength(0);
  });

  it('validateApplicationConsistency should return invalid when missing fields', () => {
    const application: LossApplication = {
      id: 'loss-001',
      code: 'LOSS001',
      name: 'Test Application',
      status: 'pending_review',
      assignee: '',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      remark: '',
      cardId: '',
      cardNumber: '',
      applyTime: '',
      lossType: 'lost',
      evidenceFiles: [],
    };

    const result = validateApplicationConsistency(undefined, undefined, application);
    expect(result.valid).toBe(false);
    expect(result.missingFields).toContain('预付卡账户不存在');
    expect(result.missingFields).toContain('缺少余额快照');
    expect(result.missingFields).toContain('卡片ID');
  });

  it('getStatusTransitionOptions should return correct options', () => {
    expect(getStatusTransitionOptions('draft')).toEqual(['pending_review']);
    expect(getStatusTransitionOptions('pending_review')).toEqual(['confirmed', 'pending_supplement', 'rejected']);
    expect(getStatusTransitionOptions('confirmed')).toEqual(['archived']);
    expect(getStatusTransitionOptions('archived')).toEqual([]);
  });

  it('isTransitionAllowed should return correct result', () => {
    expect(isTransitionAllowed('draft', 'pending_review')).toBe(true);
    expect(isTransitionAllowed('draft', 'confirmed')).toBe(false);
    expect(isTransitionAllowed('pending_review', 'confirmed')).toBe(true);
    expect(isTransitionAllowed('confirmed', 'draft')).toBe(false);
  });

  it('calculateMigrationCheck should return correct result', () => {
    const result = calculateMigrationCheck(mockCard, [mockSnapshot], [], []);
    expect(result.passed).toBe(true);
    expect(result.message).toBe('校验通过');
    expect(result.details).toHaveLength(5);
  });

  it('calculateMigrationCheck should fail when missing snapshot', () => {
    const result = calculateMigrationCheck(mockCard, [], [], []);
    expect(result.passed).toBe(false);
    expect(result.details.some(d => !d.passed && d.name === '余额快照')).toBe(true);
  });
});
