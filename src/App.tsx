import { useEffect, useState } from 'react';
import { AutomationsView } from './components/AutomationsView';
import { BottomNav } from './components/BottomNav';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';
import { TopBar } from './components/TopBar';
import { UsageHistoryView } from './components/UsageHistoryView';
import {
  INITIAL_APPLIANCES,
  INITIAL_AUTOMATIONS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SETTINGS,
} from './data/initialData';
import {
  Appliance,
  AutomationFlow,
  NotificationItem,
  TabId,
  UserSettings,
} from './types';

const STORAGE_KEY = 'ecosync_app_state_v1';

interface PersistedState {
  appliances: Appliance[];
  automations: AutomationFlow[];
  notifications: NotificationItem[];
  settings: UserSettings;
}

function loadPersistedState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        appliances: parsed.appliances?.length
          ? parsed.appliances
          : INITIAL_APPLIANCES,
        automations: parsed.automations?.length
          ? parsed.automations
          : INITIAL_AUTOMATIONS,
        notifications: parsed.notifications ?? INITIAL_NOTIFICATIONS,
        settings: { ...INITIAL_SETTINGS, ...(parsed.settings ?? {}) },
      };
    }
  } catch {
    // fallback to defaults
  }
  return {
    appliances: INITIAL_APPLIANCES,
    automations: INITIAL_AUTOMATIONS,
    notifications: INITIAL_NOTIFICATIONS,
    settings: INITIAL_SETTINGS,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [state, setState] = useState<PersistedState>(() => loadPersistedState());
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    const root = document.documentElement;
    if (state.settings.theme === 'dark') {
      root.classList.add('dark');
      root.classList.remove('light');
    } else {
      root.classList.add('light');
      root.classList.remove('dark');
    }
  }, [state.settings.theme]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const handleToggleAppliance = (id: string) => {
    setState((prev) => ({
      ...prev,
      appliances: prev.appliances.map((item) => {
        if (item.id !== id) return item;
        const nextOn = !item.isOn;
        return {
          ...item,
          isOn: nextOn,
          currentDraw: nextOn ? item.activeDraw : 0,
        };
      }),
    }));
  };

  const handleUpdateApplianceDraw = (id: string, draw: number) => {
    const rounded = Number(draw.toFixed(1));
    setState((prev) => ({
      ...prev,
      appliances: prev.appliances.map((item) => {
        if (item.id !== id) return item;
        return {
          ...item,
          activeDraw: rounded,
          currentDraw: item.isOn ? rounded : 0,
        };
      }),
    }));
  };

  const handleSchedulePeakWindow = (
    start: string,
    end: string,
    enableEv: boolean
  ) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        offPeakStart: start,
        offPeakEnd: end,
      },
      automations: prev.automations.map((flow) => {
        if (flow.id !== 'ev-scheduled-charging') return flow;
        return {
          ...flow,
          enabled: enableEv,
          description: `Charges during lowest tariff rates between ${start} and ${end}.`,
          statusTag: `Today, ${start}`,
          scheduleWindow: `${start} – ${end}`,
        };
      }),
    }));
  };

  const handleToggleAutomation = (id: string) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.map((flow) =>
        flow.id === id ? { ...flow, enabled: !flow.enabled } : flow
      ),
    }));
  };

  const handleCreateAutomation = (
    flow: Omit<AutomationFlow, 'id' | 'featured' | 'deviceIcons' | 'statusTag'>
  ) => {
    const newFlow: AutomationFlow = {
      ...flow,
      id: `custom-${Date.now()}`,
      featured: 'standard',
      deviceIcons: [flow.category === 'water' ? 'water_drop' : 'bolt'],
      statusTag: 'Active',
    };
    setState((prev) => ({
      ...prev,
      automations: [...prev.automations, newFlow],
    }));
    showToast(`Created automation "${flow.name}".`);
  };

  const handleDeleteAutomation = (id: string) => {
    setState((prev) => ({
      ...prev,
      automations: prev.automations.filter((f) => f.id !== id),
    }));
    showToast('Automation flow removed.');
  };

  const handleAutomateDishwasherTip = () => {
    const exists = state.automations.some(
      (a) => a.id === 'dishwasher-offpeak-shift'
    );
    if (exists) {
      setState((prev) => ({
        ...prev,
        automations: prev.automations.map((a) =>
          a.id === 'dishwasher-offpeak-shift' ? { ...a, enabled: true } : a
        ),
      }));
    } else {
      const tipFlow: AutomationFlow = {
        id: 'dishwasher-offpeak-shift',
        name: 'Off-Peak Dishwasher Shift',
        description:
          'Automatically delays Eco Dishwasher hot water cycle to 11:00 PM off-peak tariff.',
        category: 'water',
        icon: 'local_laundry_service',
        enabled: true,
        featured: 'standard',
        devicesCount: 1,
        deviceIcons: ['local_laundry_service'],
        impactLabel: '-$14.50/mo',
        dailySavingsUsd: 0.48,
        carbonOffsetKg: 0.9,
        statusTag: 'Scheduled 23:00',
        triggerSummary: 'Off-peak window 23:00',
        scheduleWindow: '23:00 – 01:30',
      };
      setState((prev) => ({
        ...prev,
        automations: [...prev.automations, tipFlow],
      }));
    }
    showToast('Off-Peak Dishwasher Shift automation enabled.');
  };

  const handleMarkAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  };

  const handleDismissNotification = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
  };

  const handleUpdateSettings = (patch: Partial<UserSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const handleResetAll = () => {
    const reset: PersistedState = {
      appliances: INITIAL_APPLIANCES,
      automations: INITIAL_AUTOMATIONS,
      notifications: INITIAL_NOTIFICATIONS,
      settings: INITIAL_SETTINGS,
    };
    setState(reset);
  };

  const handleNavigate = (tab: TabId) => {
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-background text-on-background font-body pb-24 transition-colors duration-200">
      <TopBar
        activeTab={activeTab}
        onNavigate={handleNavigate}
        notifications={state.notifications}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onDismissNotification={handleDismissNotification}
        userName={state.settings.userName}
      />

      <main>
        {activeTab === 'dashboard' && (
          <DashboardView
            appliances={state.appliances}
            onToggleAppliance={handleToggleAppliance}
            onUpdateApplianceDraw={handleUpdateApplianceDraw}
            automations={state.automations}
            onSchedulePeakWindow={handleSchedulePeakWindow}
            settings={state.settings}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'usage' && (
          <UsageHistoryView
            automations={state.automations}
            onAutomateDishwasherTip={handleAutomateDishwasherTip}
            onNavigate={handleNavigate}
            settings={state.settings}
          />
        )}

        {activeTab === 'automations' && (
          <AutomationsView
            automations={state.automations}
            onToggleAutomation={handleToggleAutomation}
            onCreateAutomation={handleCreateAutomation}
            onDeleteAutomation={handleDeleteAutomation}
            settings={state.settings}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={state.settings}
            onUpdateSettings={handleUpdateSettings}
            onResetAll={handleResetAll}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Non-intrusive Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-inverse-surface text-inverse-on-surface text-sm font-medium editorial-shadow flex items-center gap-2.5 max-w-[90vw]"
        >
          <span className="material-symbols-outlined text-primary-container text-lg">
            check_circle
          </span>
          <span className="truncate">{toastMessage}</span>
        </div>
      )}

      <BottomNav activeTab={activeTab} onNavigate={handleNavigate} />
    </div>
  );
}
