import React, { useMemo, useState } from 'react';
import { MONTHLY_USAGE_DATA, WEEKLY_USAGE_DATA } from '../data/initialData';
import { AutomationFlow, TabId, UserSettings } from '../types';

interface UsageHistoryViewProps {
  automations: AutomationFlow[];
  onAutomateDishwasherTip: () => void;
  onNavigate: (tab: TabId) => void;
  settings: UserSettings;
}

interface ConsumerItem {
  id: string;
  name: string;
  icon: string;
  type: 'energy' | 'water';
  value: string;
  unit: string;
  deltaLabel: string;
  deltaTone: 'error' | 'primary' | 'neutral';
  percent: number;
  tip: string;
}

const TOP_CONSUMERS: ConsumerItem[] = [
  {
    id: 'hvac-consumer',
    name: 'HVAC System',
    icon: 'hvac',
    type: 'energy',
    value: '84.2',
    unit: 'kWh',
    deltaLabel: '+4% vs LW',
    deltaTone: 'error',
    percent: 75,
    tip: 'Evening heating setback of 1.5°C during peak hours can trim ~6.4 kWh/week.',
  },
  {
    id: 'dishwasher-consumer',
    name: 'Dishwasher',
    icon: 'local_laundry_service',
    type: 'water',
    value: '156',
    unit: 'Liters',
    deltaLabel: '-12% vs LW',
    deltaTone: 'primary',
    percent: 45,
    tip: 'Eco 50°C mode reduced water consumption by 21 Liters compared to last week.',
  },
  {
    id: 'ev-consumer',
    name: 'EV Charger',
    icon: 'ev_station',
    type: 'energy',
    value: '52.0',
    unit: 'kWh',
    deltaLabel: 'Stable',
    deltaTone: 'neutral',
    percent: 60,
    tip: '94% of your EV charging occurred during off-peak grid windows.',
  },
];

export const UsageHistoryView: React.FC<UsageHistoryViewProps> = ({
  automations,
  onAutomateDishwasherTip,
  onNavigate,
  settings,
}) => {
  const [range, setRange] = useState<'7d' | '30d'>('7d');
  const [selectedIndex, setSelectedIndex] = useState<number>(3); // THU highlighted by default
  const [showEnergy, setShowEnergy] = useState(true);
  const [showWater, setShowWater] = useState(true);
  const [savingsModalOpen, setSavingsModalOpen] = useState(false);
  const [selectedConsumer, setSelectedConsumer] = useState<ConsumerItem | null>(
    null
  );

  const currencySymbol = settings.currency === 'EUR' ? '€' : '$';
  const dataset = range === '7d' ? WEEKLY_USAGE_DATA : MONTHLY_USAGE_DATA;
  const safeIndex = Math.min(selectedIndex, dataset.length - 1);
  const selectedPoint = dataset[safeIndex];

  const maxEnergy = useMemo(
    () => Math.max(...dataset.map((d) => d.energyKwh), 1),
    [dataset]
  );
  const maxWater = useMemo(
    () => Math.max(...dataset.map((d) => d.waterLiters), 1),
    [dataset]
  );

  const dishwasherAutomated = automations.some(
    (a) => a.id === 'dishwasher-offpeak-shift' && a.enabled
  );

  const handleToggleMetric = (metric: 'energy' | 'water') => {
    if (metric === 'energy') {
      if (showEnergy && !showWater) return; // keep at least one visible
      setShowEnergy((v) => !v);
    } else {
      if (showWater && !showEnergy) return;
      setShowWater((v) => !v);
    }
  };

  return (
    <div className="px-6 py-8 max-w-5xl mx-auto space-y-10">
      {/* Hero Section: Dynamic Summary */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-8 p-8 rounded-xl bg-surface-container-low flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <span className="font-label text-xs font-semibold tracking-widest text-primary uppercase bg-primary-fixed/40 px-3 py-1 rounded-md">
              {range === '7d' ? 'Weekly Insight' : 'Monthly Insight'}
            </span>
            <h2 className="font-headline text-3xl sm:text-4xl mt-4 font-bold leading-tight text-on-surface text-balance">
              Your efficiency rose by{' '}
              <span className="text-primary">
                {range === '7d' ? '12%' : '18%'}
              </span>{' '}
              since {range === '7d' ? 'last Monday' : 'last month'}.
            </h2>
          </div>

          <div className="mt-8 flex flex-wrap gap-8 relative z-10">
            <div>
              <p className="font-label text-sm text-on-surface-variant">
                Avg. Daily Energy
              </p>
              <p className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                {range === '7d' ? '14.2 kWh' : '13.6 kWh'}
              </p>
            </div>
            <div>
              <p className="font-label text-sm text-on-surface-variant">
                Avg. Daily Water
              </p>
              <p className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                {range === '7d' ? '420 L' : '388 L'}
              </p>
            </div>
          </div>

          {/* Abstract Gradient Decor */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary-container/20 to-transparent rounded-full -mr-20 -mt-20 blur-3xl pointer-events-none" />
        </div>

        <button
          type="button"
          onClick={() => setSavingsModalOpen(true)}
          className="md:col-span-4 p-8 rounded-xl bg-primary text-on-primary flex flex-col justify-between shadow-xl shadow-primary/10 text-left cursor-pointer hover:opacity-95 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div className="flex justify-between items-start w-full">
            <span className="material-symbols-outlined material-symbols-filled text-4xl">
              bolt
            </span>
            <span className="material-symbols-outlined opacity-70">
              arrow_outward
            </span>
          </div>
          <div>
            <p className="font-headline text-4xl font-bold tabular-nums">
              -{currencySymbol}
              {range === '7d' ? '42.00' : '168.40'}
            </p>
            <p className="font-label text-sm opacity-85 mt-1">
              Estimated Savings this {range === '7d' ? 'month' : 'quarter'}
            </p>
          </div>
        </button>
      </section>

      {/* Usage Trends: The "Pulse" Chart Area */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h3 className="font-headline text-2xl font-bold text-on-surface">
              Usage Trends
            </h3>
            <p className="font-label text-sm text-on-surface-variant">
              {range === '7d' ? '7-Day' : '4-Week'} Resource Comparison
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-surface-container">
              <button
                type="button"
                onClick={() => {
                  setRange('7d');
                  setSelectedIndex(3);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  range === '7d'
                    ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                7 Days
              </button>
              <button
                type="button"
                onClick={() => {
                  setRange('30d');
                  setSelectedIndex(2);
                }}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  range === '30d'
                    ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                30 Days
              </button>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => handleToggleMetric('energy')}
                className={`flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-md transition-opacity cursor-pointer whitespace-nowrap ${
                  showEnergy ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-primary inline-block" />
                <span>Energy (kWh)</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleMetric('water')}
                className={`flex items-center gap-2 text-xs font-medium px-2.5 py-1 rounded-md transition-opacity cursor-pointer whitespace-nowrap ${
                  showWater ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-secondary inline-block" />
                <span>Water (L)</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8 rounded-xl bg-surface-container-lowest border border-outline-variant/10 shadow-sm h-80 flex flex-col justify-between">
          {/* Active bar readout strip */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-outline-variant/10 text-xs">
            <span className="font-headline font-bold text-sm text-on-surface">
              {selectedPoint.fullDay}
            </span>
            <div className="flex items-center gap-4 tabular-nums">
              {showEnergy && (
                <span className="text-primary font-semibold">
                  {selectedPoint.energyKwh} kWh
                </span>
              )}
              {showWater && (
                <span className="text-secondary font-semibold">
                  {selectedPoint.waterLiters} L
                </span>
              )}
              <span className="text-on-surface-variant">
                {currencySymbol}
                {selectedPoint.costUsd.toFixed(2)} est.
              </span>
              <span className="text-outline hidden sm:inline">
                {selectedPoint.peakRatio}% peak
              </span>
            </div>
          </div>

          {/* Bars */}
          <div className="flex-1 flex items-end gap-2 md:gap-4 px-2 pt-6">
            {dataset.map((point, idx) => {
              const isSelected = idx === safeIndex;
              const energyPct = Math.max(
                14,
                Math.round((point.energyKwh / maxEnergy) * 90)
              );
              const waterPct = Math.max(
                14,
                Math.round((point.waterLiters / maxWater) * 90)
              );

              return (
                <button
                  key={point.day}
                  type="button"
                  onClick={() => setSelectedIndex(idx)}
                  className="flex-1 flex flex-col items-center gap-2 h-full justify-end group cursor-pointer focus-visible:outline-none"
                  aria-label={`Inspect ${point.fullDay}: ${point.energyKwh} kWh, ${point.waterLiters} liters`}
                >
                  <div className="w-full flex justify-center items-end gap-1.5 h-full">
                    {showEnergy && (
                      <div
                        className={`w-3 md:w-5 rounded-t-full transition-all duration-300 ${
                          isSelected
                            ? 'bg-primary'
                            : 'bg-primary/25 group-hover:bg-primary/70'
                        }`}
                        style={{ height: `${energyPct}%` }}
                      />
                    )}
                    {showWater && (
                      <div
                        className={`w-3 md:w-5 rounded-t-full transition-all duration-300 ${
                          isSelected
                            ? 'bg-secondary'
                            : 'bg-secondary/25 group-hover:bg-secondary/70'
                        }`}
                        style={{ height: `${waterPct}%` }}
                      />
                    )}
                  </div>
                  <span
                    className={`text-[10px] font-bold tracking-wider ${
                      isSelected ? 'text-on-surface' : 'text-on-surface-variant'
                    }`}
                  >
                    {point.day}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Top Consumers: Bento Grid Style */}
      <section className="space-y-6">
        <h3 className="font-headline text-2xl font-bold text-on-surface">
          Top Consumers
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TOP_CONSUMERS.map((consumer) => (
            <button
              key={consumer.id}
              type="button"
              onClick={() => setSelectedConsumer(consumer)}
              className="bg-surface-container p-6 rounded-xl flex flex-col justify-between hover:bg-surface-container-high transition-all text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <div className="flex justify-between items-start w-full">
                <div className="w-12 h-12 rounded-lg bg-surface-container-highest flex items-center justify-center">
                  <span
                    className={`material-symbols-outlined ${
                      consumer.type === 'water'
                        ? 'text-secondary'
                        : 'text-primary'
                    }`}
                  >
                    {consumer.icon}
                  </span>
                </div>
                <span
                  className={`text-xs font-bold tabular-nums ${
                    consumer.deltaTone === 'error'
                      ? 'text-error'
                      : consumer.deltaTone === 'primary'
                        ? 'text-primary'
                        : 'text-on-surface-variant'
                  }`}
                >
                  {consumer.deltaLabel}
                </span>
              </div>

              <div className="mt-8 w-full">
                <h4 className="font-headline text-lg font-bold text-on-surface">
                  {consumer.name}
                </h4>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                    {consumer.value}
                  </span>
                  <span className="text-sm font-label text-on-surface-variant">
                    {consumer.unit}
                  </span>
                </div>
                <div className="w-full bg-surface-container-highest h-1.5 rounded-full mt-4 overflow-hidden">
                  <div
                    className={`h-full ${
                      consumer.type === 'water' ? 'bg-secondary' : 'bg-primary'
                    }`}
                    style={{ width: `${consumer.percent}%` }}
                  />
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Anomaly Detection / Advice Section */}
      <section className="bg-secondary-fixed text-on-secondary-fixed p-6 rounded-xl flex flex-col md:flex-row gap-6 items-center">
        <div className="shrink-0 w-16 h-16 bg-on-secondary-fixed/10 rounded-full flex items-center justify-center">
          <span className="material-symbols-outlined material-symbols-filled text-3xl">
            lightbulb
          </span>
        </div>
        <div className="flex-1 text-center md:text-left">
          <h4 className="font-headline text-xl font-bold">
            Smart Optimization Tip
          </h4>
          <p className="mt-1 opacity-85 text-sm leading-relaxed">
            Your hot water usage peaks between 7 AM and 8 AM. Shifting your
            dishwasher cycle to 11 PM could save you {currencySymbol}14.50/month
            on off-peak rates.
          </p>
        </div>
        {dishwasherAutomated ? (
          <button
            type="button"
            onClick={() => onNavigate('automations')}
            className="bg-primary text-on-primary px-6 py-3 rounded-lg font-bold whitespace-nowrap hover:opacity-90 transition-opacity cursor-pointer"
          >
            Automated · View Flow
          </button>
        ) : (
          <button
            type="button"
            onClick={onAutomateDishwasherTip}
            className="bg-on-secondary-fixed text-secondary-fixed px-6 py-3 rounded-lg font-bold whitespace-nowrap hover:opacity-90 transition-opacity cursor-pointer"
          >
            Automate Now
          </button>
        )}
      </section>

      {/* Consumer Insight Modal */}
      {selectedConsumer && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedConsumer(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant/20 editorial-shadow p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-surface-container flex items-center justify-center">
                  <span
                    className={`material-symbols-outlined ${
                      selectedConsumer.type === 'water'
                        ? 'text-secondary'
                        : 'text-primary'
                    }`}
                  >
                    {selectedConsumer.icon}
                  </span>
                </div>
                <div>
                  <h4 className="font-headline text-xl font-bold text-on-surface">
                    {selectedConsumer.name}
                  </h4>
                  <p className="text-xs text-outline">
                    7-Day Usage · {selectedConsumer.deltaLabel}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedConsumer(null)}
                className="p-2 rounded-full hover:bg-surface-container text-outline cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-surface-container-low flex items-baseline justify-between">
              <span className="text-sm text-on-surface-variant">
                Weekly Consumption
              </span>
              <span className="font-headline text-2xl font-bold text-on-surface tabular-nums">
                {selectedConsumer.value} {selectedConsumer.unit}
              </span>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed">
              {selectedConsumer.tip}
            </p>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => {
                  setSelectedConsumer(null);
                  onNavigate('automations');
                }}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold bg-primary text-on-primary hover:opacity-90 cursor-pointer"
              >
                Manage Automations
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Savings Breakdown Modal */}
      {savingsModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSavingsModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant/20 editorial-shadow p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h4 className="font-headline text-xl font-bold text-on-surface">
                  Monthly Savings Breakdown
                </h4>
                <p className="text-xs text-outline mt-1">
                  Attributed to active Luminous Engine flows
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSavingsModalOpen(false)}
                className="p-2 rounded-full hover:bg-surface-container text-outline cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="space-y-3 text-sm">
              {[
                { label: 'Off-Peak EV Charging', amount: 18.4 },
                { label: 'Peak Hours Eco Mode', amount: 14.2 },
                { label: 'Rain-Skip Irrigation', amount: 5.8 },
                { label: 'Standby Sweep & Thermal', amount: 3.6 },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between p-3 rounded-xl bg-surface-container-low"
                >
                  <span className="text-on-surface font-medium">
                    {row.label}
                  </span>
                  <span className="font-headline font-bold text-primary tabular-nums">
                    -{currencySymbol}
                    {row.amount.toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setSavingsModalOpen(false)}
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-on-primary cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
