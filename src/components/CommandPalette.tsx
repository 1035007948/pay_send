import { createSignal, createEffect } from 'solid-js';
import { store, toggleCommandPalette, reinitializeSeedData, closeDrawer } from '../stores/mainStore';
import { exportAllToJson, exportAllToCsv } from '../utils/export';

interface CommandItem {
  id: string;
  label: string;
  description: string;
  shortcut?: string;
  action: () => void;
}

const commands: CommandItem[] = [
  { id: 'export-json', label: '导出 JSON', description: '导出所有数据为 JSON 格式', shortcut: 'Ctrl+E', action: () => { exportAllToJson(); toggleCommandPalette(); } },
  { id: 'export-csv', label: '导出 CSV', description: '导出所有数据为 CSV 格式', action: () => { exportAllToCsv(); toggleCommandPalette(); } },
  { id: 'reset-data', label: '重置本地数据', description: '恢复到初始状态', shortcut: 'Ctrl+Shift+R', action: () => { reinitializeSeedData(); toggleCommandPalette(); } },
  { id: 'close-drawer', label: '关闭抽屉', description: '关闭当前打开的详情抽屉', action: () => { closeDrawer(); toggleCommandPalette(); } },
];

export function CommandPalette() {
  const [search, setSearch] = createSignal('');
  const [selectedIndex, setSelectedIndex] = createSignal(0);

  const filteredCommands = () => {
    if (!search()) return commands;
    const kw = search().toLowerCase();
    return commands.filter(cmd => 
      cmd.label.toLowerCase().includes(kw) || 
      cmd.description.toLowerCase().includes(kw)
    );
  };

  const recentActions = () => {
    return store.recentActions.slice(0, 5);
  };

  createEffect(() => {
    if (store.commandPaletteOpen) {
      setSearch('');
      setSelectedIndex(0);
    }
  });

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      toggleCommandPalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(i => Math.min(i + 1, filteredCommands().length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(i => Math.max(i - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands()[selectedIndex()]) {
        filteredCommands()[selectedIndex()].action();
      }
    }
  };

  if (!store.commandPaletteOpen) return null;

  return (
    <div class="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
      <div 
        class="fixed inset-0 bg-black/50"
        onClick={toggleCommandPalette}
      ></div>

      <div 
        class="relative w-full max-w-lg bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden"
        onKeyDown={handleKeyDown}
        tabindex={0}
        autofocus
      >
        <div class="flex items-center px-4 py-3 border-b border-gray-200">
          <span class="text-gray-400 mr-2">⚡</span>
          <input
            type="text"
            placeholder="输入命令或搜索..."
            value={search()}
            onInput={(e) => { setSearch(e.currentTarget.value); setSelectedIndex(0); }}
            class="flex-1 bg-transparent outline-none text-gray-900"
          />
        </div>

        <div class="max-h-[400px] overflow-y-auto">
          {search() === '' && recentActions().length > 0 && (
            <div class="px-3 py-2">
              <p class="text-xs font-medium text-gray-400 px-2">最近操作</p>
              {recentActions().map((action, index) => (
                <button
                  key={action.id}
                  class={`w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 ${index === selectedIndex() && filteredCommands().length === 0 ? 'bg-blue-50' : ''}`}
                  onClick={() => { toggleCommandPalette(); }}
                >
                  <p class="text-sm text-gray-700">{action.actionType}</p>
                  <p class="text-xs text-gray-400">{action.targetName}</p>
                </button>
              ))}
            </div>
          )}

          <div class="px-3 py-2">
            <p class="text-xs font-medium text-gray-400 px-2">命令</p>
            {filteredCommands().length > 0 ? (
              filteredCommands().map((cmd, index) => (
                <button
                  key={cmd.id}
                  class={`w-full text-left px-3 py-2 rounded-lg hover:bg-gray-50 flex items-center justify-between ${index === selectedIndex() ? 'bg-blue-50' : ''}`}
                  onClick={cmd.action}
                >
                  <div>
                    <p class="text-sm text-gray-700">{cmd.label}</p>
                    <p class="text-xs text-gray-400">{cmd.description}</p>
                  </div>
                  {cmd.shortcut && (
                    <span class="text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded">
                      {cmd.shortcut}
                    </span>
                  )}
                </button>
              ))
            ) : (
              <p class="text-sm text-gray-400 px-2">未找到匹配的命令</p>
            )}
          </div>
        </div>

        <div class="px-4 py-2 border-t border-gray-200 bg-gray-50 flex items-center justify-between text-xs text-gray-400">
          <span>上下键导航</span>
          <span>Enter 执行</span>
          <span>Esc 关闭</span>
        </div>
      </div>
    </div>
  );
}
