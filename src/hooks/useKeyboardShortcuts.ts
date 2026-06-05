import { onMount, onCleanup } from 'solid-js';
import { toggleCommandPalette, reinitializeSeedData } from '../stores/mainStore';
import { exportAllToJson } from '../utils/export';

interface ShortcutConfig {
  key: string;
  ctrl?: boolean;
  shift?: boolean;
  action: () => void;
  description: string;
}

const shortcuts: ShortcutConfig[] = [
  { key: 'k', ctrl: true, action: toggleCommandPalette, description: '打开命令面板' },
  { key: 's', ctrl: true, action: () => console.log('保存'), description: '保存当前草稿' },
  { key: 'r', ctrl: true, shift: true, action: reinitializeSeedData, description: '重置本地数据' },
  { key: 'e', ctrl: true, action: exportAllToJson, description: '导出 JSON' },
  { key: 'i', ctrl: true, action: () => console.log('导入'), description: '导入数据' },
];

export function useKeyboardShortcuts() {
  const handleKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
      return;
    }
    
    for (const shortcut of shortcuts) {
      const ctrlPressed = event.ctrlKey || event.metaKey;
      const shiftPressed = event.shiftKey;
      
      if (
        shortcut.key.toLowerCase() === event.key.toLowerCase() &&
        ctrlPressed === !!shortcut.ctrl &&
        shiftPressed === !!shortcut.shift
      ) {
        event.preventDefault();
        shortcut.action();
        break;
      }
    }
  };
  
  onMount(() => {
    window.addEventListener('keydown', handleKeyDown);
  });
  
  onCleanup(() => {
    window.removeEventListener('keydown', handleKeyDown);
  });
  
  return { shortcuts };
}
