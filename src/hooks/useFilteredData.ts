import { createMemo } from 'solid-js';
import { store } from '../stores/mainStore';
import type { PrepaidCardAccount, LossApplication, MigrationBatch, AbnormalEvent } from '../types';

export function useFilteredAccounts(): PrepaidCardAccount[] {
  return createMemo(() => {
    const { filter } = store;
    let accounts = [...store.prepaidCardAccounts];
    
    if (filter.keywords) {
      const kw = filter.keywords.toLowerCase();
      accounts = accounts.filter(account => 
        account.code.toLowerCase().includes(kw) || 
        account.name.toLowerCase().includes(kw) ||
        account.cardNumber.includes(kw) ||
        account.customerName.toLowerCase().includes(kw)
      );
    }
    
    if (filter.status !== 'all') {
      accounts = accounts.filter(account => account.status === filter.status);
    }
    
    if (filter.assignee !== 'all') {
      accounts = accounts.filter(account => account.assignee === filter.assignee);
    }
    
    if (filter.storeId !== 'all') {
      accounts = accounts.filter(account => account.storeId === filter.storeId);
    }
    
    if (filter.startTime) {
      accounts = accounts.filter(account => account.createdAt >= filter.startTime);
    }
    
    if (filter.endTime) {
      accounts = accounts.filter(account => account.createdAt <= filter.endTime);
    }
    
    return accounts;
  });
}

export function useFilteredApplications(): LossApplication[] {
  return createMemo(() => {
    const { filter } = store;
    let applications = [...store.lossApplications];
    
    if (filter.keywords) {
      const kw = filter.keywords.toLowerCase();
      applications = applications.filter(app => 
        app.code.toLowerCase().includes(kw) || 
        app.name.toLowerCase().includes(kw) ||
        app.cardNumber.includes(kw)
      );
    }
    
    if (filter.status !== 'all') {
      applications = applications.filter(app => app.status === filter.status);
    }
    
    if (filter.assignee !== 'all') {
      applications = applications.filter(app => app.assignee === filter.assignee);
    }
    
    return applications;
  });
}

export function useFilteredBatches(): MigrationBatch[] {
  return createMemo(() => {
    const { filter } = store;
    let batches = [...store.migrationBatches];
    
    if (filter.keywords) {
      const kw = filter.keywords.toLowerCase();
      batches = batches.filter(batch => 
        batch.code.toLowerCase().includes(kw) || 
        batch.name.toLowerCase().includes(kw)
      );
    }
    
    if (filter.status !== 'all') {
      batches = batches.filter(batch => batch.status === filter.status);
    }
    
    if (filter.assignee !== 'all') {
      batches = batches.filter(batch => batch.assignee === filter.assignee);
    }
    
    return batches;
  });
}

export function useFilteredAbnormalEvents(): AbnormalEvent[] {
  return createMemo(() => {
    const { filter } = store;
    let events = [...store.abnormalEvents];
    
    if (filter.keywords) {
      const kw = filter.keywords.toLowerCase();
      events = events.filter(event => 
        event.code.toLowerCase().includes(kw) || 
        event.name.toLowerCase().includes(kw)
      );
    }
    
    if (filter.status !== 'all') {
      events = events.filter(event => event.status === filter.status);
    }
    
    if (filter.assignee !== 'all') {
      events = events.filter(event => event.assignee === filter.assignee);
    }
    
    return events;
  });
}
