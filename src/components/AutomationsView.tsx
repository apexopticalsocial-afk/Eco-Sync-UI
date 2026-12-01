import React, { useMemo, useState } from 'react';
import { EV_CHARGING_IMAGE_URL } from '../data/initialData';
import { AutomationFlow, ResourceType, UserSettings } from '../types';

interface AutomationsViewProps {
  automations: AutomationFlow[];
  onToggleAutomation: (id: string) => void;
  onCreateAutomation: (
    flow: Omit<
      AutomationFlow,
      'id' | 'featured' | 'deviceIcons' | 'statusTag'
    >
  ) => void;
  onDeleteAutomation: (id: string) => void;
  settings: UserSettings;
}

type FilterMode = 'all' | 'energy' | 'water' | 'active' | 'paused';

export const AutomationsView: React.FC<AutomationsViewProps> = ({
  automations,
  onToggleAutomation,
  onCreateAutomation,
  onDeleteAutomation,
  settings,
}) => {
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [createOpen, setCreateOpen] = useState(false);

  // New Flow modal state
  const [newName, setNewName] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newCategory, setNewCategory] = useState<ResourceType>('energy');
  const [newTrigger, setNewTrigger] = useState('Off-peak tariff window');
  const [newImpact, setNewImpact] = useState('-8% kWh');
  const [newDevices, setNewDevices] = useState(2);

  const currencySymbol = settings.currency === 'EUR' ? '€' : '$';

  const activeFlows = useMemo(
    () => automations.filter((a) => a.enabled),
    [automations]
  );

  const totalDailySavings = useMemo(
    () =>
      activeFlows.reduce((sum, f) => sum + f.dailySavingsUsd, 0),
    [activeFlows]
  );

  const totalCarbonOffset = useMemo(
    () => activeFlows.reduce((sum, f) => sum + f.carbonOffsetKg, 0),
    [activeFlows]
  );

  const efficiencyScore = useMemo(() => {
    const ratio = automations.length
      ? activeFlows.length / automations.length
      : 1;
    return Math.min(99, Math.round(70 + ratio * 24));
  }, [activeFlows.length, automations.length]);

  const filteredFlows = useMemo(() => {
    return automations.filter((flow) => {
      if (filterMode === 'energy') return flow.category === 'energy';
      if (filterMode === 'water') return flow.category === 'water';
      if (filterMode === 'active') return flow.enabled;
      if (filterMode === 'paused') return !flow.enabled;
      return true;
    });
  }, [automations, filterMode]);

  const primaryFlow = filteredFlows.find((f) => f.featured === 'primary');
  const sprinklerFlow = filteredFlows.find((f) => f.featured === 'sprinkler');
  const evFlow = filteredFlows.find((f) => f.featured === 'ev');
  const secondaryFlows = filteredFlows.filter(
    (f) => !f.featured || f.featured === 'standard'
  );

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    onCreateAutomation({
      name: newName.trim(),
      description:
        newDescription.trim() ||
        'Custom automated optimization rule managed by Luminous Engine.',
      category: newCategory,
      icon: newCategory === 'water' ? 'water_drop' : 'bolt',
      enabled: true,
      devicesCount: Math.max(1, newDevices),
      impactLabel: newImpact.trim() || '-5% Draw',
      dailySavingsUsd: 0.45,
      carbonOffsetKg: 1.1,
      triggerSummary: newTrigger.trim() || 'Scheduled trigger',
      scheduleWindow: `${settings.offPeakStart} – ${settings.offPeakEnd}`,
    });
    setNewName('');
    setNewDescription('');
    setCreateOpen(false);
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      {/* Editorial Header Section */}
      <section className="mb-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-block px-3 py-1 rounded-md bg-primary-fixed text-on-primary-fixed font-label text-xs font-bold mb-4 tracking-wider">
              {activeFlows.length > 0 ? 'OPTIMIZED' : 'STANDBY'}
            </span>
            <h2 className="font-headline text-5xl md:text-6xl font-medium tracking-tighter leading-none mb-6 text-on-surface">
              Automations
            </h2>
            <p className="text-on-surface-variant text-lg leading-relaxed font-light">
              The Luminous Engine is currently managing{' '}
              <span className="font-bold text-primary italic tabular-nums">
                {activeFlows.length} active{' '}
                {activeFlows.length === 1 ? 'flow' : 'flows'}
              </span>{' '}
              to reduce your carbon footprint while maximizing grid efficiency.
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setFilterOpen((o) => !o)}
              className={`px-6 py-3 rounded-lg font-medium flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                filterOpen || filterMode !== 'all'
                  ? 'bg-secondary-fixed text-on-secondary-fixed'
                  : 'bg-surface-container-highest text-on-surface hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-sm">
                filter_list
              </span>
              <span>
                {filterMode === 'all'
                  ? 'Filter'
                  : `Filter: ${filterMode.charAt(0).toUpperCase() + filterMode.slice(1)}`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="px-6 py-3 bg-primary text-on-primary rounded-lg font-medium flex items-center gap-2 transition-all hover:shadow-lg hover:shadow-primary-container/20 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-sm">add</span>
              <span>New Flow</span>
            </button>
          </div>
        </div>

        {/* Collapsible Filter Bar */}
        {filterOpen && (
          <div className="mt-6 flex flex-wrap items-center gap-2 p-2 rounded-xl bg-surface-container-low w-fit">
            {(
              [
                { id: 'all', label: 'All Flows' },
                { id: 'energy', label: 'Energy' },
                { id: 'water', label: 'Water' },
                { id: 'active', label: 'Active' },
                { id: 'paused', label: 'Paused' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFilterMode(opt.id)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  filterMode === opt.id
                    ? 'bg-surface-container-lowest text-primary shadow-sm'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Asymmetric Bento Grid for Automations */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Featured Card: Peak Hours Eco Mode */}
        {primaryFlow && (
          <div className="md:col-span-8 bg-surface-container-lowest rounded-xl p-8 editorial-shadow flex flex-col justify-between min-h-[320px] relative overflow-hidden group border border-outline-variant/10">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary-container/10 rounded-full blur-3xl -mr-20 -mt-20 group-hover:bg-primary-container/20 transition-all duration-700 pointer-events-none" />
            <div className="relative z-10 flex justify-between items-start gap-4">
              <div className="flex flex-col gap-1">
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined material-symbols-filled text-primary">
                    {primaryFlow.icon}
                  </span>
                </div>
                <h3 className="font-headline text-3xl font-bold tracking-tight text-on-surface">
                  {primaryFlow.name}
                </h3>
                <p className="text-on-surface-variant text-lg mt-2 max-w-md leading-relaxed">
                  {primaryFlow.description}
                </p>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  checked={primaryFlow.enabled}
                  onChange={() => onToggleAutomation(primaryFlow.id)}
                  className="sr-only peer"
                  type="checkbox"
                  aria-label={`Toggle ${primaryFlow.name}`}
                />
                <div className="w-14 h-8 bg-surface-container-high rounded-full peer peer-checked:after:translate-x-6 after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-outline-variant/40 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary" />
              </label>
            </div>

            <div className="relative z-10 mt-8 flex flex-wrap items-center gap-4">
              <div className="flex -space-x-2">
                {primaryFlow.deviceIcons.map((icon) => (
                  <div
                    key={icon}
                    className="w-8 h-8 rounded-full bg-surface-container-highest border-2 border-surface-container-lowest flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-xs text-on-surface">
                      {icon}
                    </span>
                  </div>
                ))}
              </div>
              <span className="text-sm font-label text-on-surface-variant">
                Influences {primaryFlow.devicesCount} devices
              </span>
              <div className="ml-auto flex items-center gap-1.5 text-primary font-bold font-headline text-xl tabular-nums">
                <span className="material-symbols-outlined text-sm">bolt</span>
                <span>{primaryFlow.impactLabel}</span>
              </div>
            </div>
          </div>
        )}

        {/* Side Card: Smart Sprinkler */}
        {sprinklerFlow && (
          <div
            className={`${
              primaryFlow ? 'md:col-span-4' : 'md:col-span-12'
            } bg-surface-container rounded-xl p-8 flex flex-col justify-between min-h-[320px] relative overflow-hidden group`}
          >
            <div className="absolute bottom-0 right-0 w-32 h-32 bg-secondary/10 rounded-full blur-2xl -mb-10 -mr-10 pointer-events-none" />
            <div className="flex justify-between items-start">
              <div className="w-12 h-12 rounded-lg bg-secondary/10 flex items-center justify-center">
                <span className="material-symbols-outlined material-symbols-filled text-secondary">
                  {sprinklerFlow.icon}
                </span>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  checked={sprinklerFlow.enabled}
                  onChange={() => onToggleAutomation(sprinklerFlow.id)}
                  className="sr-only peer"
                  type="checkbox"
                  aria-label={`Toggle ${sprinklerFlow.name}`}
                />
                <div className="w-14 h-8 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-6 after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-outline-variant/40 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-secondary" />
              </label>
            </div>

            <div className="mt-6">
              <h3 className="font-headline text-2xl font-bold tracking-tight mb-2 text-on-surface">
                {sprinklerFlow.name}
              </h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                {sprinklerFlow.description}
              </p>
            </div>

            <div className="pt-6 mt-6 border-t border-outline-variant/20 flex items-center justify-between">
              <div className="flex items-center gap-2 text-on-surface">
                <span className="material-symbols-outlined text-secondary text-sm">
                  cloud
                </span>
                <span className="text-xs font-medium">
                  {sprinklerFlow.impactLabel}
                </span>
              </div>
              <span className="text-xs font-bold text-secondary uppercase tracking-widest">
                {sprinklerFlow.enabled ? sprinklerFlow.statusTag : 'Paused'}
              </span>
            </div>
          </div>
        )}

        {/* Full Width Content / Stats */}
        <div className="md:col-span-12 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-6 bg-surface-container-low rounded-lg">
              <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                Daily Savings
              </p>
              <p className="font-headline text-3xl font-medium text-on-surface tabular-nums">
                {currencySymbol}
                {totalDailySavings.toFixed(2)}
              </p>
            </div>
            <div className="p-6 bg-surface-container-low rounded-lg">
              <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                Carbon Offset
              </p>
              <p className="font-headline text-3xl font-medium text-on-surface tabular-nums">
                {totalCarbonOffset.toFixed(1)}kg
              </p>
            </div>
            <div className="p-6 bg-surface-container-low rounded-lg">
              <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                Efficiency Score
              </p>
              <p className="font-headline text-3xl font-medium text-primary tabular-nums">
                {efficiencyScore}/100
              </p>
            </div>
            <div className="p-6 bg-surface-container-low rounded-lg">
              <p className="font-label text-xs uppercase tracking-widest text-on-surface-variant mb-2">
                Grid Health
              </p>
              <p className="font-headline text-3xl font-medium text-on-surface">
                Stable
              </p>
            </div>
          </div>
        </div>

        {/* EV Card: Bottom Wide */}
        {evFlow && (
          <div className="md:col-span-12 bg-inverse-surface rounded-xl p-8 editorial-shadow relative overflow-hidden">
            <img
              src={EV_CHARGING_IMAGE_URL}
              alt="Electric vehicle charging port at night"
              referrerPolicy="no-referrer"
              className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
            />
            <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-center justify-between">
              <div className="flex items-center gap-6">
                <div className="w-16 h-16 rounded-full bg-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-on-primary text-3xl">
                    {evFlow.icon}
                  </span>
                </div>
                <div>
                  <h3 className="font-headline text-2xl sm:text-3xl font-bold text-inverse-on-surface tracking-tight">
                    {evFlow.name}
                  </h3>
                  <p className="text-surface-variant text-base sm:text-lg max-w-md mt-1">
                    {evFlow.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between md:justify-end gap-10 w-full md:w-auto">
                <div className="text-left md:text-right">
                  <p className="text-surface-variant/80 text-xs uppercase tracking-widest mb-1">
                    Next Active Cycle
                  </p>
                  <p className="text-inverse-on-surface font-headline text-xl tabular-nums">
                    {evFlow.enabled ? evFlow.statusTag : 'Paused'}
                  </p>
                </div>

                <label className="relative inline-flex items-center cursor-pointer scale-110 shrink-0">
                  <input
                    checked={evFlow.enabled}
                    onChange={() => onToggleAutomation(evFlow.id)}
                    className="sr-only peer"
                    type="checkbox"
                    aria-label={`Toggle ${evFlow.name}`}
                  />
                  <div className="w-14 h-8 bg-surface-variant/20 rounded-full peer peer-checked:after:translate-x-6 after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-outline-variant/40 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-primary-container" />
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Secondary & Custom Flows */}
        {secondaryFlows.length > 0 && (
          <div className="md:col-span-12 space-y-4 pt-2">
            <h3 className="font-headline text-xl font-bold text-on-surface">
              Connected Engine Flows
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {secondaryFlows.map((flow) => {
                const isWater = flow.category === 'water';
                return (
                  <div
                    key={flow.id}
                    className="p-6 rounded-xl bg-surface-container-low flex flex-col justify-between gap-4 border border-outline-variant/10"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                            isWater
                              ? 'bg-secondary/10 text-secondary'
                              : 'bg-primary/10 text-primary'
                          }`}
                        >
                          <span className="material-symbols-outlined">
                            {flow.icon}
                          </span>
                        </div>
                        <div>
                          <h4 className="font-headline font-bold text-base text-on-surface">
                            {flow.name}
                          </h4>
                          <p className="text-xs text-outline">
                            {flow.triggerSummary}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {flow.id.startsWith('custom-') ||
                        flow.id === 'dishwasher-offpeak-shift' ? (
                          <button
                            type="button"
                            onClick={() => onDeleteAutomation(flow.id)}
                            className="p-1.5 rounded-lg text-outline hover:text-error hover:bg-error-container/30 transition-colors cursor-pointer"
                            aria-label={`Delete ${flow.name}`}
                          >
                            <span className="material-symbols-outlined text-base">
                              delete
                            </span>
                          </button>
                        ) : null}
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            checked={flow.enabled}
                            onChange={() => onToggleAutomation(flow.id)}
                            className="sr-only peer"
                            type="checkbox"
                            aria-label={`Toggle ${flow.name}`}
                          />
                          <div
                            className={`w-11 h-6 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-outline-variant/40 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                              isWater
                                ? 'peer-checked:bg-secondary'
                                : 'peer-checked:bg-primary'
                            }`}
                          />
                        </label>
                      </div>
                    </div>

                    <p className="text-sm text-on-surface-variant leading-relaxed">
                      {flow.description}
                    </p>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-outline-variant/15">
                      <span className="text-outline">
                        {flow.devicesCount}{' '}
                        {flow.devicesCount === 1 ? 'device' : 'devices'} ·{' '}
                        {flow.scheduleWindow || 'Continuous'}
                      </span>
                      <span
                        className={`font-headline font-bold tabular-nums ${
                          isWater ? 'text-secondary' : 'text-primary'
                        }`}
                      >
                        {flow.impactLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {filteredFlows.length === 0 && (
          <div className="md:col-span-12 p-12 rounded-2xl bg-surface-container-low text-center space-y-3">
            <p className="font-headline text-xl font-bold text-on-surface">
              No flows match this filter
            </p>
            <p className="text-sm text-outline">
              Reset your filter or create a new Luminous Engine automation flow.
            </p>
            <button
              type="button"
              onClick={() => setFilterMode('all')}
              className="px-5 py-2 rounded-lg bg-primary text-on-primary text-sm font-semibold cursor-pointer"
            >
              Show All Flows
            </button>
          </div>
        )}
      </div>

      {/* Footer Visual Section */}
      <section className="mt-16 flex flex-col items-center">
        <div className="w-full h-px bg-gradient-to-r from-transparent via-outline-variant/30 to-transparent mb-8" />
        <p className="font-label text-sm text-on-surface-variant flex items-center gap-2 text-center">
          <span className="material-symbols-outlined text-primary text-base">
            verified
          </span>
          <span>
            System algorithms are optimized for {settings.gridStandard}
          </span>
        </p>
      </section>

      {/* New Flow Modal */}
      {createOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setCreateOpen(false)}
        >
          <form
            onSubmit={handleCreateSubmit}
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant/20 editorial-shadow p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-headline text-xl font-bold text-on-surface">
                  Create New Automation Flow
                </h3>
                <p className="text-xs text-outline mt-1">
                  Configure a smart rule for the Luminous Engine.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-2 rounded-full hover:bg-surface-container text-outline cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-on-surface-variant">
                Flow Name
              </span>
              <input
                type="text"
                required
                placeholder="e.g., Nighttime Thermal Pre-Cool"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-sm text-on-surface"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-semibold text-on-surface-variant">
                Description
              </span>
              <textarea
                rows={2}
                placeholder="Describe what devices adjust and when..."
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-sm text-on-surface"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Resource Category
                </span>
                <select
                  value={newCategory}
                  onChange={(e) =>
                    setNewCategory(e.target.value as ResourceType)
                  }
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-sm text-on-surface"
                >
                  <option value="energy">Energy (kWh)</option>
                  <option value="water">Water (Liters)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Target Devices
                </span>
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={newDevices}
                  onChange={(e) =>
                    setNewDevices(parseInt(e.target.value, 10) || 1)
                  }
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-sm text-on-surface tabular-nums"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Trigger Condition
                </span>
                <input
                  type="text"
                  value={newTrigger}
                  onChange={(e) => setNewTrigger(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-sm text-on-surface"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Expected Impact
                </span>
                <input
                  type="text"
                  value={newImpact}
                  onChange={(e) => setNewImpact(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-sm text-on-surface"
                />
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-on-primary hover:opacity-90 cursor-pointer"
              >
                Create Flow
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
