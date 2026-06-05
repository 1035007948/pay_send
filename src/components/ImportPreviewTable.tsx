import { createSignal } from 'solid-js';
import type { ImportPreviewItem, FieldMapping } from '../types';

interface ImportPreviewTableProps {
  items: ImportPreviewItem[];
  sourceFields: string[];
  onFieldMappingChange: (mappings: FieldMapping[]) => void;
  onConfirm: () => void;
  onCancel: () => void;
}

const targetFields = [
  'code', 'name', 'cardNumber', 'balance', 'frozenBalance', 
  'customerName', 'phone', 'idCard', 'storeId', 'storeName',
  'openDate', 'expireDate', 'assignee', 'remark'
];

export function ImportPreviewTable(props: ImportPreviewTableProps) {
  const [mappings, setMappings] = createSignal<FieldMapping[]>(
    props.sourceFields.map(source => ({
      sourceField: source,
      targetField: '',
    }))
  );

  const handleMappingChange = (sourceField: string, targetField: string) => {
    const newMappings = mappings().map(m => 
      m.sourceField === sourceField ? { ...m, targetField } : m
    );
    setMappings(newMappings);
    props.onFieldMappingChange(newMappings);
  };

  const validCount = () => props.items.filter(item => item.valid).length;
  const invalidCount = () => props.items.length - validCount();

  return (
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
      <div class="bg-gray-50 px-4 py-3 border-b border-gray-200 flex items-center justify-between">
        <h3 class="text-sm font-medium text-gray-700">导入预览</h3>
        <div class="flex items-center gap-4 text-xs text-gray-500">
          <span>总数: {props.items.length}</span>
          <span class="text-green-600">有效: {validCount()}</span>
          <span class="text-red-600">无效: {invalidCount()}</span>
        </div>
      </div>

      <div class="p-4 border-b border-gray-200">
        <div class="flex flex-wrap gap-2">
          {props.sourceFields.map(sourceField => (
            <div key={sourceField} class="flex items-center gap-2">
              <span class="text-xs text-gray-500">{sourceField}</span>
              <span class="text-gray-400">→</span>
              <select
                value={mappings().find(m => m.sourceField === sourceField)?.targetField || ''}
                onChange={(e) => handleMappingChange(sourceField, e.target.value)}
                class="px-2 py-1 text-xs border border-gray-300 rounded"
              >
                <option value="">请选择...</option>
                {targetFields.map(field => (
                  <option key={field} value={field}>{field}</option>
                ))}
              </select>
            </div>
          ))}
        </div>
      </div>

      <div class="max-h-[400px] overflow-y-auto">
        <table class="w-full text-sm">
          <thead class="bg-gray-50 sticky top-0">
            <tr>
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">行号</th>
              {props.sourceFields.map(field => (
                <th key={field} class="px-4 py-2 text-left text-xs font-medium text-gray-500">
                  {field}
                </th>
              ))}
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">状态</th>
              <th class="px-4 py-2 text-left text-xs font-medium text-gray-500">错误</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-200">
            {props.items.map(item => (
              <tr key={item.rowIndex} class={item.valid ? '' : 'bg-red-50'}>
                <td class="px-4 py-2 text-gray-500">{item.rowIndex + 1}</td>
                {props.sourceFields.map(field => (
                  <td key={field} class="px-4 py-2 text-gray-900">
                    {item.data[field]}
                  </td>
                ))}
                <td class="px-4 py-2">
                  {item.valid ? (
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                      有效
                    </span>
                  ) : (
                    <span class="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                      无效
                    </span>
                  )}
                </td>
                <td class="px-4 py-2">
                  {item.errors.length > 0 && (
                    <ul class="list-disc list-inside text-xs text-red-600">
                      {item.errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div class="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-end gap-2">
        <button
          onClick={props.onCancel}
          class="px-4 py-2 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
        >
          取消
        </button>
        <button
          onClick={props.onConfirm}
          disabled={invalidCount() > 0}
          class="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          确认导入 ({validCount()})
        </button>
      </div>
    </div>
  );
}
