import { createSignal } from 'solid-js';
import { store } from '../stores/mainStore';
import { formatDateTime } from '../utils/format';

export function RuleBuilder() {
  const [selectedRule, setSelectedRule] = createSignal<string | null>(null);

  const rules = store.ruleConfigs;

  const selectedRuleData = () => rules.find(r => r.id === selectedRule());

  return (
    <div class="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
      <div class="flex items-center justify-between mb-4">
        <h3 class="text-sm font-medium text-gray-700">规则配置</h3>
        <button class="text-xs font-medium text-blue-600 hover:text-blue-800">
          添加规则
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="md:col-span-1">
          <div class="space-y-2">
            {rules.map(rule => (
              <button
                key={rule.id}
                onClick={() => setSelectedRule(rule.id)}
                class={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selectedRule() === rule.id 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'border-gray-200 hover:bg-gray-50'
                }`}
              >
                <p class="text-sm font-medium text-gray-900">{rule.name}</p>
                <p class="text-xs text-gray-500">{rule.ruleType}</p>
              </button>
            ))}
          </div>
        </div>

        <div class="md:col-span-2">
          {selectedRuleData() ? (
            <div class="space-y-4">
              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">规则名称</label>
                <input
                  type="text"
                  value={selectedRuleData()!.name}
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">规则类型</label>
                <select class="w-full px-3 py-2 border border-gray-300 rounded-lg">
                  <option value="migration_check">迁移校验</option>
                  <option value="balance_diff">余额差异</option>
                  <option value="verification">核验规则</option>
                </select>
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">条件表达式</label>
                <textarea
                  value={selectedRuleData()!.condition}
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">阈值</label>
                <input
                  type="number"
                  value={selectedRuleData()!.threshold}
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label class="block text-xs font-medium text-gray-500 mb-1">触发动作</label>
                <input
                  type="text"
                  value={selectedRuleData()!.action}
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div class="flex items-center justify-between">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedRuleData()!.enabled}
                    class="w-4 h-4 text-blue-600 border-gray-300 rounded"
                  />
                  <span class="text-sm text-gray-700">启用规则</span>
                </label>

                <div class="flex gap-2">
                  <button class="px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200">
                    取消
                  </button>
                  <button class="px-3 py-1.5 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700">
                    保存
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div class="flex flex-col items-center justify-center h-40 text-gray-400">
              <p>请选择一个规则</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
