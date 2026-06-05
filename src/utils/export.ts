import type { EntityType } from '../types';
import { mockService } from '../services/mockService';

export function exportToJson(entityType: EntityType): void {
  const data = mockService.exportToJson(entityType);
  downloadFile(data, `${entityType}_${Date.now()}.json`, 'application/json');
}

export function exportToCsv(entityType: EntityType): void {
  const data = mockService.exportToCsv(entityType);
  downloadFile(data, `${entityType}_${Date.now()}.csv`, 'text/csv;charset=utf-8');
}

export function exportAllToJson(): void {
  const entities: EntityType[] = [
    'prepaidCardAccount',
    'balanceSnapshot',
    'lossApplication',
    'migrationBatch',
    'consumptionRecord',
    'cardReplacementRecord',
    'verificationMaterial',
    'statusFlowRecord',
    'ruleConfig',
    'abnormalEvent',
  ];
  
  const allData = entities.reduce((acc, type) => {
    acc[type] = mockService[type]?.getAll?.() || [];
    return acc;
  }, {} as Record<string, unknown>);
  
  downloadFile(JSON.stringify(allData, null, 2), `all_data_${Date.now()}.json`, 'application/json');
}

export function exportAllToCsv(): void {
  const entities: EntityType[] = [
    'prepaidCardAccount',
    'balanceSnapshot',
    'lossApplication',
    'migrationBatch',
    'consumptionRecord',
    'cardReplacementRecord',
    'verificationMaterial',
    'statusFlowRecord',
    'ruleConfig',
    'abnormalEvent',
  ];
  
  let csvContent = '';
  entities.forEach(type => {
    const data = mockService[type]?.getAll?.() || [];
    if (data.length > 0) {
      csvContent += `\n=== ${type} ===\n`;
      const headers = Object.keys(data[0]);
      csvContent += headers.join(',') + '\n';
      data.forEach(item => {
        csvContent += headers.map(h => `"${String(item[h as keyof typeof item] || '')}"`).join(',') + '\n';
      });
    }
  });
  
  downloadFile(csvContent, `all_data_${Date.now()}.csv`, 'text/csv;charset=utf-8');
}

function downloadFile(content: string, filename: string, contentType: string): void {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function parseCsv(content: string): Record<string, string>[] {
  const lines = content.split('\n').filter(line => line.trim());
  if (lines.length < 2) return [];
  
  const headers = lines[0].split(',').map(h => h.trim().replace(/["']/g, ''));
  const rows = lines.slice(1).map(line => {
    const values = parseCsvLine(line);
    return headers.reduce((acc, header, index) => {
      acc[header] = values[index] || '';
      return acc;
    }, {} as Record<string, string>);
  });
  
  return rows;
}

function parseCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      values.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  
  values.push(current);
  return values.map(v => v.trim().replace(/^["']|["']$/g, ''));
}

export function parseJson(content: string): unknown {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
}
