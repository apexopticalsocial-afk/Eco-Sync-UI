import React from 'react';
import { TabId } from '../types';

interface BottomNavProps {
  activeTab: TabId;
  onNavigate: (tab: TabId) => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'usage', label: 'Usage', icon: 'bar_chart' },
  {
    id: 'automations',
    label: 'Automations',
    icon: 'settings_input_component',
  },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onNavigate,
}) => {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-surface/90 backdrop-blur-xl px-6 py-2.5 border-t border-outline-variant/10"
      aria-label="Bottom navigation"
    >
      <div className="max-w-md mx-auto flex items-center justify-between">
        {NAV_ITEMS.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center gap-1 px-3 py-1 rounded-xl transition-colors cursor-pointer min-w-[64px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isActive
                  ? 'text-primary'
                  : 'text-outline hover:text-on-surface'
              }`}
              aria-current={isActive ? 'page' : undefined}
            >
              <span
                className={`material-symbols-outlined ${
                  isActive ? 'material-symbols-filled' : ''
                }`}
              >
                {item.icon}
              </span>
              <span
                className={`text-[10px] uppercase tracking-widest whitespace-nowrap ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
