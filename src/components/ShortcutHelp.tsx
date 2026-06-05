import { createSignal } from 'solid-js';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';

export function ShortcutHelp() {
  const [isOpen, setIsOpen] = createSignal(false);
  const { shortcuts } = useKeyboardShortcuts();

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        class="px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
      >
        快捷键帮助
      </button>

      {isOpen() && (
        <div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <div 
            class="fixed inset-0 bg-black/50"
            onClick={() => setIsOpen(false)}
          ></div>

          <div class="relative bg-white w-full max-w-md rounded-lg shadow-xl p-6">
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-semibold text-gray-900">快捷键帮助</h3>
              <button
                onClick={() => setIsOpen(false)}
                class="p-2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div class="space-y-2">
              {shortcuts.map((shortcut, index) => (
                <div key={index} class="flex items-center justify-between py-2 border-b border-gray-100">
                  <span class="text-sm text-gray-700">{shortcut.description}</span>
                  <div class="flex items-center gap-1">
                    {shortcut.ctrl && (
                      <kbd class="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded">
                        Ctrl
                      </kbd>
                    )}
                    {shortcut.shift && (
                      <kbd class="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded">
                        Shift
                      </kbd>
                    )}
                    <kbd class="px-2 py-1 text-xs font-medium text-gray-600 bg-gray-100 rounded">
                      {shortcut.key.toUpperCase()}
                    </kbd>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
