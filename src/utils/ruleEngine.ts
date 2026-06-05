import type { 
  PrepaidCardAccount, 
  BalanceSnapshot, 
  LossApplication, 
  ConsumptionRecord,
  MigrationCheckResult,
} from '../types';

export function calculateMigrationCheck(
  card: PrepaidCardAccount | undefined,
  snapshots: BalanceSnapshot[],
  applications: LossApplication[],
  records: ConsumptionRecord[]
): MigrationCheckResult {
  const details: MigrationCheckResult['details'] = [];
  
  if (!card) {
    details.push({ name: '预付卡账户', passed: false, message: '账户不存在' });
  } else {
    details.push({ name: '预付卡账户', passed: true, message: '账户有效' });
  }
  
  const latestSnapshot = snapshots.sort((a, b) => 
    new Date(b.snapshotTime).getTime() - new Date(a.snapshotTime)
  )[0];
  
  if (!latestSnapshot) {
    details.push({ name: '余额快照', passed: false, message: '缺少余额快照' });
  } else {
    details.push({ name: '余额快照', passed: true, message: `最新快照: ${formatDateTime(latestSnapshot.snapshotTime)}` });
  }
  
  const recentApplications = applications.filter(app => {
    const applyTime = new Date(app.applyTime);
    return applyTime > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  });
  
  if (recentApplications.length > 3) {
    details.push({ 
      name: '重复申请检查', 
      passed: false, 
      message: `30天内申请次数: ${recentApplications.length}次，超过阈值3次` 
    });
  } else {
    details.push({ 
      name: '重复申请检查', 
      passed: true, 
      message: `30天内申请次数: ${recentApplications.length}次，未超限` 
    });
  }
  
  const frozenCard = card && card.frozenBalance > 0;
  if (frozenCard && !latestSnapshot?.frozenTime) {
    details.push({ name: '冻结时间校验', passed: false, message: '卡片已冻结但快照未记录冻结时间' });
  } else if (frozenCard) {
    details.push({ name: '冻结时间校验', passed: true, message: `冻结时间: ${formatDateTime(latestSnapshot!.frozenTime!)}` });
  } else {
    details.push({ name: '冻结时间校验', passed: true, message: '卡片未冻结' });
  }
  
  const recentConsumptions = records.filter(r => {
    const time = new Date(r.transactionTime);
    return time > new Date(Date.now() - 24 * 60 * 60 * 1000);
  });
  
  if (recentConsumptions.length > 0) {
    details.push({ 
      name: '近期消费检查', 
      passed: false, 
      message: `24小时内有${recentConsumptions.length}笔消费记录` 
    });
  } else {
    details.push({ name: '近期消费检查', passed: true, message: '24小时内无消费记录' });
  }
  
  const passed = details.every(d => d.passed);
  
  return {
    passed,
    message: passed ? '校验通过' : '校验未通过，请检查异常项',
    details,
  };
}

export function calculateBalanceDifference(
  card: PrepaidCardAccount,
  snapshot: BalanceSnapshot
): number {
  return Math.abs(card.balance - snapshot.snapshotBalance);
}

export function calculateBalanceDifferenceRate(
  card: PrepaidCardAccount,
  snapshot: BalanceSnapshot
): number {
  if (snapshot.snapshotBalance === 0) return 0;
  return Math.abs(card.balance - snapshot.snapshotBalance) / snapshot.snapshotBalance;
}

export function checkBalanceConsistency(
  card: PrepaidCardAccount,
  snapshot: BalanceSnapshot,
  threshold: number = 0.01
): { consistent: boolean; difference: number; rate: number } {
  const difference = calculateBalanceDifference(card, snapshot);
  const rate = calculateBalanceDifferenceRate(card, snapshot);
  
  return {
    consistent: rate <= threshold,
    difference,
    rate,
  };
}

export function validateApplicationConsistency(
  card: PrepaidCardAccount | undefined,
  snapshot: BalanceSnapshot | undefined,
  application: LossApplication
): { valid: boolean; missingFields: string[] } {
  const missingFields: string[] = [];
  
  if (!card) {
    missingFields.push('预付卡账户不存在');
  }
  
  if (!snapshot) {
    missingFields.push('缺少余额快照');
  }
  
  if (!application.cardId) {
    missingFields.push('卡片ID');
  }
  
  if (!application.applyTime) {
    missingFields.push('申请时间');
  }
  
  if (!application.lossType) {
    missingFields.push('挂失类型');
  }
  
  if (!application.evidenceFiles || application.evidenceFiles.length === 0) {
    missingFields.push('证据文件');
  }
  
  if (!application.assignee) {
    missingFields.push('负责人');
  }
  
  return {
    valid: missingFields.length === 0,
    missingFields,
  };
}

export function calculateSlaRemainingSeconds(deadline: string): number {
  const now = Date.now();
  const deadlineTime = new Date(deadline).getTime();
  return Math.max(0, Math.floor((deadlineTime - now) / 1000));
}

export function formatSlaTime(seconds: number): string {
  const days = Math.floor(seconds / (24 * 60 * 60));
  const hours = Math.floor((seconds % (24 * 60 * 60)) / (60 * 60));
  const minutes = Math.floor((seconds % (60 * 60)) / 60);
  const secs = seconds % 60;
  
  if (days > 0) {
    return `${days}天 ${hours}时 ${minutes}分`;
  } else if (hours > 0) {
    return `${hours}时 ${minutes}分 ${secs}秒`;
  } else if (minutes > 0) {
    return `${minutes}分 ${secs}秒`;
  } else {
    return `${secs}秒`;
  }
}

function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getStatusTransitionOptions(currentStatus: string): string[] {
  const transitions: Record<string, string[]> = {
    draft: ['pending_review'],
    pending_review: ['confirmed', 'pending_supplement', 'rejected'],
    pending_supplement: ['pending_review', 'rejected'],
    confirmed: ['archived'],
    archived: [],
    rejected: ['draft'],
  };
  
  return transitions[currentStatus] || [];
}

export function isTransitionAllowed(currentStatus: string, targetStatus: string): boolean {
  const allowed = getStatusTransitionOptions(currentStatus);
  return allowed.includes(targetStatus);
}
