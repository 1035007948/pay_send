import { createSignal, onMount } from 'solid-js';
import { Dashboard } from './pages/Dashboard';
import { AccountOverview } from './pages/AccountOverview';
import { LossApplicationPage } from './pages/LossApplicationPage';
import { MigrationCheckPage } from './pages/MigrationCheckPage';
import { AbnormalQueuePage } from './pages/AbnormalQueuePage';
import { SnapshotManagementPage } from './pages/SnapshotManagementPage';
import { MigrationBatchPage } from './pages/MigrationBatchPage';
import { CommandPalette } from './components/CommandPalette';
import { DetailDrawer } from './components/DetailDrawer';
import { ShortcutHelp } from './components/ShortcutHelp';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { reinitializeSeedData } from './stores/mainStore';

type PageType = 'dashboard' | 'accounts' | 'applications' | 'migration' | 'abnormal' | 'snapshots' | 'batches';

function App() {
  const [currentPage, setCurrentPage] = createSignal<PageType>('dashboard');

  useKeyboardShortcuts();

  onMount(() => {
    const initialized = localStorage.getItem('app_initialized');
    if (!initialized) {
      reinitializeSeedData();
      localStorage.setItem('app_initialized', 'true');
    }
  });

  const navItems = [
    { id: 'dashboard' as PageType, label: '工作台', icon: '🏠' },
    { id: 'accounts' as PageType, label: '账户管理', icon: '💳' },
    { id: 'applications' as PageType, label: '挂失申请', icon: '📝' },
    { id: 'migration' as PageType, label: '迁移校验', icon: '🔄' },
    { id: 'abnormal' as PageType, label: '异常队列', icon: '⚠️' },
    { id: 'snapshots' as PageType, label: '快照管理', icon: '📸' },
    { id: 'batches' as PageType, label: '批次管理', icon: '📦' },
  ];

  const renderPage = () => {
    switch (currentPage()) {
      case 'dashboard': return <Dashboard />;
      case 'accounts': return <AccountOverview />;
      case 'applications': return <LossApplicationPage />;
      case 'migration': return <MigrationCheckPage />;
      case 'abnormal': return <AbnormalQueuePage />;
      case 'snapshots': return <SnapshotManagementPage />;
      case 'batches': return <MigrationBatchPage />;
      default: return <Dashboard />;
    }
  };

  return (
    <div class="min-h-screen bg-gray-100">
      <header class="bg-white shadow-sm border-b border-gray-200">
        <div class="max-w-7xl mx-auto px-4 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <span class="text-2xl">💳</span>
              <div>
                <h1 class="text-lg font-bold text-gray-900">预付卡余额迁移与挂失处理工作台</h1>
                <p class="text-xs text-gray-500">交互复核系统</p>
              </div>
            </div>
            <div class="flex items-center gap-3">
              <ShortcutHelp />
              <button
                onClick={() => window.dispatchEvent(new KeyboardEvent('keydown', { ctrlKey: true, key: 'k' }))}
                class="px-3 py-1.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-lg hover:bg-gray-200"
              >
                命令面板 (Ctrl+K)
              </button>
            </div>
          </div>
        </div>
      </header>

      <div class="flex">
        <nav class="w-64 bg-white border-r border-gray-200 min-h-[calc(100vh-73px)]">
          <div class="p-4 space-y-1">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => setCurrentPage(item.id)}
                class={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  currentPage() === item.id 
                    ? 'bg-blue-50 text-blue-600 font-medium' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span class="text-lg">{item.icon}</span>
                <span class="text-sm">{item.label}</span>
              </button>
            ))}
          </div>
        </nav>

        <main class="flex-1 p-6">
          {renderPage()}
        </main>
      </div>

      <CommandPalette />
      <DetailDrawer />
    </div>
  );
}

export default App;
