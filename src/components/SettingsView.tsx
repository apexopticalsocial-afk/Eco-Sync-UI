import React, { useState } from 'react';
import { USER_AVATAR_URL } from '../data/initialData';
import { UserSettings } from '../types';

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onResetAll: () => void;
  onShowToast: (message: string) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetAll,
  onShowToast,
}) => {
  const [avatarError, setAvatarError] = useState(false);

  return (
    <div className="max-w-5xl mx-auto px-6 py-8 space-y-10">
      {/* Header */}
      <section>
        <span className="inline-block px-3 py-1 rounded-md bg-secondary-fixed text-on-secondary-fixed font-label text-xs font-bold mb-4 tracking-wider">
          SYSTEM PREFERENCES
        </span>
        <h2 className="font-headline text-4xl md:text-5xl font-medium tracking-tighter text-on-surface">
          Settings
        </h2>
        <p className="text-on-surface-variant text-base mt-2 max-w-xl">
          Configure household budgets, utility tariff schedules, grid regional
          standards, and appearance.
        </p>
      </section>

      {/* Residence & Profile Card */}
      <section className="p-6 sm:p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/10 editorial-shadow flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-surface-container-highest overflow-hidden border border-outline-variant/20 shrink-0 flex items-center justify-center">
            {!avatarError ? (
              <img
                src={USER_AVATAR_URL}
                alt={settings.userName}
                referrerPolicy="no-referrer"
                onError={() => setAvatarError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="font-headline text-lg font-bold text-primary">
                CL
              </span>
            )}
          </div>
          <div>
            <input
              type="text"
              value={settings.userName}
              onChange={(e) => onUpdateSettings({ userName: e.target.value })}
              aria-label="Homeowner name"
              className="font-headline text-xl font-bold text-on-surface bg-transparent border-b border-transparent focus:border-primary focus:outline-none"
            />
            <p className="text-sm text-outline mt-0.5">
              {settings.homeName} · Smart Meter{' '}
              <span className="font-mono">{settings.meterId}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({
                theme: settings.theme === 'light' ? 'dark' : 'light',
              })
            }
            className="px-4 py-2.5 rounded-lg bg-surface-container text-on-surface font-medium text-sm flex items-center gap-2 hover:bg-surface-container-high transition-colors cursor-pointer whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-base">
              {settings.theme === 'dark' ? 'light_mode' : 'dark_mode'}
            </span>
            <span>
              {settings.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
            </span>
          </button>
        </div>
      </section>

      {/* Main Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Daily Resource Budgets */}
        <div className="p-6 sm:p-8 rounded-xl bg-surface-container-low space-y-6">
          <div>
            <h3 className="font-headline text-xl font-bold text-on-surface">
              Daily Resource Budgets
            </h3>
            <p className="text-xs text-outline mt-1">
              Calibrates the Luminous Engine outer & inner ring targets on your
              Dashboard.
            </p>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-on-surface">
                  Energy Daily Target
                </span>
                <span className="font-headline font-bold text-primary tabular-nums">
                  {settings.dailyEnergyBudgetKwh} kWh
                </span>
              </div>
              <input
                type="range"
                min={8}
                max={35}
                step={0.5}
                value={settings.dailyEnergyBudgetKwh}
                onChange={(e) =>
                  onUpdateSettings({
                    dailyEnergyBudgetKwh: parseFloat(e.target.value),
                  })
                }
                className="w-full accent-primary cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-on-surface">
                  Water Daily Target
                </span>
                <span className="font-headline font-bold text-secondary tabular-nums">
                  {settings.dailyWaterBudgetLiters} L
                </span>
              </div>
              <input
                type="range"
                min={150}
                max={800}
                step={10}
                value={settings.dailyWaterBudgetLiters}
                onChange={(e) =>
                  onUpdateSettings({
                    dailyWaterBudgetLiters: parseInt(e.target.value, 10),
                  })
                }
                className="w-full accent-secondary cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Tariff & Grid Standards */}
        <div className="p-6 sm:p-8 rounded-xl bg-surface-container-low space-y-5">
          <div>
            <h3 className="font-headline text-xl font-bold text-on-surface">
              Tariff & Grid Optimization
            </h3>
            <p className="text-xs text-outline mt-1">
              Controls off-peak scheduling and savings estimates.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1 text-sm">
              <span className="text-xs font-medium text-on-surface-variant">
                Off-Peak Start
              </span>
              <input
                type="time"
                value={settings.offPeakStart}
                onChange={(e) =>
                  onUpdateSettings({ offPeakStart: e.target.value })
                }
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/25 px-3 py-2 text-on-surface tabular-nums"
              />
            </label>
            <label className="space-y-1 text-sm">
              <span className="text-xs font-medium text-on-surface-variant">
                Off-Peak End
              </span>
              <input
                type="time"
                value={settings.offPeakEnd}
                onChange={(e) =>
                  onUpdateSettings({ offPeakEnd: e.target.value })
                }
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/25 px-3 py-2 text-on-surface tabular-nums"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <label className="space-y-1 text-sm">
              <span className="text-xs font-medium text-on-surface-variant">
                Currency
              </span>
              <select
                value={settings.currency}
                onChange={(e) =>
                  onUpdateSettings({
                    currency: e.target.value as 'USD' | 'EUR',
                  })
                }
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/25 px-3 py-2 text-on-surface"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
              </select>
            </label>

            <label className="space-y-1 text-sm">
              <span className="text-xs font-medium text-on-surface-variant">
                Grid Region
              </span>
              <select
                value={settings.gridStandard}
                onChange={(e) =>
                  onUpdateSettings({ gridStandard: e.target.value })
                }
                className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/25 px-3 py-2 text-on-surface"
              >
                <option value="Northern European Grid Standards">
                  Northern Europe
                </option>
                <option value="Central European ENTSO-E">
                  Central Europe
                </option>
                <option value="North American ISO Tariff">
                  North America ISO
                </option>
              </select>
            </label>
          </div>
        </div>

        {/* Alerts & Notifications */}
        <div className="md:col-span-2 p-6 sm:p-8 rounded-xl bg-surface-container-lowest border border-outline-variant/10 space-y-4">
          <h3 className="font-headline text-xl font-bold text-on-surface">
            Alerts & Diagnostics
          </h3>

          <div className="divide-y divide-outline-variant/15">
            {(
              [
                {
                  key: 'leakAlertsEnabled',
                  title: 'Water Leak Protection Alerts',
                  desc: 'Immediate push alert if continuous flow exceeds 45 minutes.',
                },
                {
                  key: 'peakTariffWarningsEnabled',
                  title: 'Peak Tariff Window Reminders',
                  desc: 'Notify 15 minutes before high-rate electricity intervals.',
                },
                {
                  key: 'weeklyDigestEnabled',
                  title: 'Weekly Efficiency Summary',
                  desc: 'Receive Monday morning comparison vs previous week.',
                },
              ] as const
            ).map((item) => (
              <div
                key={item.key}
                className="py-4 first:pt-2 last:pb-0 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="font-medium text-sm text-on-surface">
                    {item.title}
                  </p>
                  <p className="text-xs text-outline mt-0.5">{item.desc}</p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={settings[item.key]}
                    onChange={(e) =>
                      onUpdateSettings({ [item.key]: e.target.checked })
                    }
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-outline-variant/40 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary" />
                </label>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Reset Action */}
      <section className="flex items-center justify-between p-6 rounded-xl bg-surface-container-low">
        <div>
          <p className="font-headline font-bold text-base text-on-surface">
            Restore Default Configuration
          </p>
          <p className="text-xs text-outline mt-0.5">
            Resets appliances, custom automation flows, and budgets to initial
            values.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            onResetAll();
            onShowToast('EcoSync configuration restored to defaults.');
          }}
          className="px-4 py-2.5 rounded-lg bg-surface-container-highest text-on-surface font-semibold text-sm hover:bg-error-container hover:text-on-error-container transition-colors cursor-pointer whitespace-nowrap"
        >
          Reset Defaults
        </button>
      </section>
    </div>
  );
};
