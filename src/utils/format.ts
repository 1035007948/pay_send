export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
}

export function formatDateTime(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('zh-CN', {
    style: 'currency',
    currency: 'CNY',
    minimumFractionDigits: 2,
  }).format(amount);
}

export function formatPercent(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function truncateText(text: string, maxLength: number = 20): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function maskPhone(phone: string): string {
  if (!phone) return '';
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

export function maskCardNumber(cardNumber: string): string {
  if (!cardNumber) return '';
  const len = cardNumber.length;
  if (len <= 8) return cardNumber;
  return cardNumber.slice(0, 6) + '*'.repeat(len - 10) + cardNumber.slice(-4);
}

export function maskIdCard(idCard: string): string {
  if (!idCard) return '';
  return idCard.replace(/(\d{6})\d{8}(\d{4})/, '$1********$2');
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    draft: '草稿',
    pending_review: '待复核',
    pending_supplement: '待补充',
    confirmed: '已确认',
    archived: '已归档',
    rejected: '已驳回',
  };
  return labels[status] || status;
}

export function getPriorityLabel(priority: string): string {
  const labels: Record<string, string> = {
    low: '低',
    medium: '中',
    high: '高',
    critical: '紧急',
  };
  return labels[priority] || priority;
}

export function getLossTypeLabel(lossType: string): string {
  const labels: Record<string, string> = {
    lost: '丢失',
    stolen: '被盗',
    damaged: '损坏',
  };
  return labels[lossType] || lossType;
}

export function getTransactionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    consume: '消费',
    refund: '退款',
    recharge: '充值',
  };
  return labels[type] || type;
}

export function getMaterialTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    id_card_front: '身份证正面',
    id_card_back: '身份证反面',
    loss_report: '挂失声明',
    other: '其他材料',
  };
  return labels[type] || type;
}

export function getEventTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    balance_mismatch: '余额不一致',
    duplicate_application: '重复申请',
    expired_card: '卡片过期',
    frozen_card: '卡片冻结',
  };
  return labels[type] || type;
}

export function getBatchTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    balance_migration: '余额迁移',
    card_replacement: '补卡迁移',
  };
  return labels[type] || type;
}
