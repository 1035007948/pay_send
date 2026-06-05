import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { store, createPrepaidCardAccount, updatePrepaidCardAccount, deletePrepaidCardAccount, addRecentAction } from '../src/stores/mainStore';
import type { PrepaidCardAccount } from '../src/types';

describe('store', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create prepaid card account', () => {
    const initialCount = store.prepaidCardAccounts.length;
    
    const newAccount = createPrepaidCardAccount({
      name: 'Test Account',
      cardNumber: '6222021234567890',
      balance: 1000,
      frozenBalance: 0,
      openDate: '2024-01-01',
      expireDate: '2029-01-01',
      customerName: 'Test Customer',
      phone: '13800138000',
      idCard: '110101199001011001',
      storeId: 'ST001',
      storeName: 'Test Store',
      assignee: 'Test User',
      remark: 'Test remark',
      status: 'confirmed',
    });

    expect(store.prepaidCardAccounts.length).toBe(initialCount + 1);
    expect(newAccount.id).toBeDefined();
    expect(newAccount.code).toBeDefined();
    expect(newAccount.name).toBe('Test Account');
  });

  it('should update prepaid card account', () => {
    const account = createPrepaidCardAccount({
      name: 'Test Account',
      cardNumber: '6222021234567890',
      balance: 1000,
      frozenBalance: 0,
      openDate: '2024-01-01',
      expireDate: '2029-01-01',
      customerName: 'Test Customer',
      phone: '13800138000',
      idCard: '110101199001011001',
      storeId: 'ST001',
      storeName: 'Test Store',
      assignee: 'Test User',
      remark: 'Test remark',
      status: 'confirmed',
    });

    const updated = updatePrepaidCardAccount(account.id, { 
      name: 'Updated Account',
      balance: 2000,
    });

    expect(updated?.name).toBe('Updated Account');
    expect(updated?.balance).toBe(2000);
    expect(store.prepaidCardAccounts.find(a => a.id === account.id)?.name).toBe('Updated Account');
  });

  it('should delete prepaid card account', () => {
    const account = createPrepaidCardAccount({
      name: 'Test Account',
      cardNumber: '6222021234567890',
      balance: 1000,
      frozenBalance: 0,
      openDate: '2024-01-01',
      expireDate: '2029-01-01',
      customerName: 'Test Customer',
      phone: '13800138000',
      idCard: '110101199001011001',
      storeId: 'ST001',
      storeName: 'Test Store',
      assignee: 'Test User',
      remark: 'Test remark',
      status: 'confirmed',
    });

    const initialCount = store.prepaidCardAccounts.length;
    const success = deletePrepaidCardAccount(account.id);

    expect(success).toBe(true);
    expect(store.prepaidCardAccounts.length).toBe(initialCount - 1);
    expect(store.prepaidCardAccounts.find(a => a.id === account.id)).toBeUndefined();
  });

  it('should add recent action', () => {
    const initialCount = store.recentActions.length;
    
    addRecentAction({
      actionType: 'Test Action',
      targetType: 'test',
      targetId: 'test-001',
      targetName: 'Test Target',
    });

    expect(store.recentActions.length).toBe(initialCount + 1);
    expect(store.recentActions[0].actionType).toBe('Test Action');
    expect(store.recentActions[0].targetName).toBe('Test Target');
  });

  it('should limit recent actions to 50', () => {
    for (let i = 0; i < 60; i++) {
      addRecentAction({
        actionType: `Action ${i}`,
        targetType: 'test',
        targetId: `test-${i}`,
        targetName: `Target ${i}`,
      });
    }

    expect(store.recentActions.length).toBe(50);
  });
});
