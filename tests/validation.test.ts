import { describe, it, expect } from 'vitest';
import { 
  PrepaidCardAccountSchema,
  LossApplicationSchema,
  BalanceSnapshotSchema,
  validateMobile,
  validateIdCard,
  validateCardNumber,
} from '../src/utils/validation';

describe('validation', () => {
  describe('PrepaidCardAccountSchema', () => {
    it('should validate valid account', () => {
      const result = PrepaidCardAccountSchema.safeParse({
        name: 'Test Card',
        cardNumber: '6222021234567890',
        balance: 1000,
        frozenBalance: 0,
        openDate: '2024-01-01',
        expireDate: '2029-01-01',
        customerName: 'Test Customer',
        phone: '13800138000',
        idCard: '110101199001011001',
        storeId: 'ST001',
        assignee: 'Test User',
      });
      expect(result.success).toBe(true);
    });

    it('should invalidate invalid card number', () => {
      const result = PrepaidCardAccountSchema.safeParse({
        name: 'Test Card',
        cardNumber: '1234',
        balance: 1000,
        frozenBalance: 0,
        openDate: '2024-01-01',
        expireDate: '2029-01-01',
        customerName: 'Test Customer',
        phone: '13800138000',
        idCard: '110101199001011001',
        storeId: 'ST001',
        assignee: 'Test User',
      });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toBe('卡号格式不正确');
    });

    it('should invalidate negative balance', () => {
      const result = PrepaidCardAccountSchema.safeParse({
        name: 'Test Card',
        cardNumber: '6222021234567890',
        balance: -100,
        frozenBalance: 0,
        openDate: '2024-01-01',
        expireDate: '2029-01-01',
        customerName: 'Test Customer',
        phone: '13800138000',
        idCard: '110101199001011001',
        storeId: 'ST001',
        assignee: 'Test User',
      });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toBe('余额不能为负数');
    });
  });

  describe('LossApplicationSchema', () => {
    it('should validate valid application', () => {
      const result = LossApplicationSchema.safeParse({
        cardId: 'card-001',
        applyTime: '2024-01-01T00:00:00Z',
        lossType: 'lost',
        evidenceFiles: ['file1.jpg'],
        assignee: 'Test User',
      });
      expect(result.success).toBe(true);
    });

    it('should invalidate missing evidence files', () => {
      const result = LossApplicationSchema.safeParse({
        cardId: 'card-001',
        applyTime: '2024-01-01T00:00:00Z',
        lossType: 'lost',
        evidenceFiles: [],
        assignee: 'Test User',
      });
      expect(result.success).toBe(false);
      expect(result.error?.issues[0].message).toBe('至少需要上传一份证据文件');
    });
  });

  describe('BalanceSnapshotSchema', () => {
    it('should validate valid snapshot', () => {
      const result = BalanceSnapshotSchema.safeParse({
        cardId: 'card-001',
        snapshotBalance: 1000,
        snapshotTime: '2024-01-01T00:00:00Z',
        sourceType: 'system',
        assignee: 'Test User',
      });
      expect(result.success).toBe(true);
    });
  });

  describe('validateMobile', () => {
    it('should validate valid mobile', () => {
      expect(validateMobile('13800138000')).toBe(true);
      expect(validateMobile('13912345678')).toBe(true);
    });

    it('should invalidate invalid mobile', () => {
      expect(validateMobile('12345678901')).toBe(false);
      expect(validateMobile('1380013800')).toBe(false);
      expect(validateMobile('abc12345678')).toBe(false);
    });
  });

  describe('validateIdCard', () => {
    it('should validate valid id card', () => {
      expect(validateIdCard('110101199001011001')).toBe(true);
      expect(validateIdCard('11010119900101100X')).toBe(true);
    });

    it('should invalidate invalid id card', () => {
      expect(validateIdCard('11010119900101100')).toBe(false);
      expect(validateIdCard('1101011990010110012')).toBe(false);
    });
  });

  describe('validateCardNumber', () => {
    it('should validate valid card number', () => {
      expect(validateCardNumber('6222021234567890')).toBe(true);
      expect(validateCardNumber('4111111111111111')).toBe(true);
    });

    it('should invalidate invalid card number', () => {
      expect(validateCardNumber('1234')).toBe(false);
      expect(validateCardNumber('abc1234567890')).toBe(false);
    });
  });
});
