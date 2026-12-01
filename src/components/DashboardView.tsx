import React, { useMemo, useState } from 'react';
import { Appliance, AutomationFlow, UserSettings } from '../types';

interface DashboardViewProps {
  appliances: Appliance[];
  onToggleAppliance: (id: string) => void;
  onUpdateApplianceDraw: (id: string, draw: number) => void;
  automations: AutomationFlow[];
  onSchedulePeakWindow: (start: string, end: string, enableEv: boolean) => void;
  settings: UserSettings;
  onShowToast: (message: string) => void;
}

const CIRCUMFERENCE = 2 * Math.PI * 45; // 282.74

export const DashboardView: React.FC<DashboardViewProps> = ({
  appliances,
  onToggleAppliance,
  onUpdateApplianceDraw,
  automations,
  onSchedulePeakWindow,
  settings,
  onShowToast,
}) => {
  const [showAllAppliances, setShowAllAppliances] = useState(false);
  const [dialMode, setDialMode] = useState<'daily' | 'live'>('daily');
  const [selectedApplianceId, setSelectedApplianceId] = useState<string | null>(
    null
  );
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [scheduleStart, setScheduleStart] = useState(settings.offPeakStart);
  const [scheduleEnd, setScheduleEnd] = useState(settings.offPeakEnd);
  const [evAutoChecked, setEvAutoChecked] = useState(true);
  const [leakStatus, setLeakStatus] = useState<'secure' | 'checking'>('secure');
  const [lastCheckTime, setLastCheckTime] = useState('Today, 02:10 AM');

  const activeSystems = useMemo(
    () => appliances.filter((a) => a.isOn),
    [appliances]
  );

  const liveEnergyKw = useMemo(
    () =>
      appliances
        .filter((a) => a.isOn && a.resourceType === 'energy')
        .reduce((acc, a) => acc + a.currentDraw, 0),
    [appliances]
  );

  const liveWaterLm = useMemo(
    () =>
      appliances
        .filter((a) => a.isOn && a.resourceType === 'water')
        .reduce((acc, a) => acc + a.currentDraw, 0),
    [appliances]
  );

  // Base 12.4 kWh and 240L matching the reference baseline, shifting organically with live appliance state
  const todayEnergyKwh = useMemo(() => {
    const baselineDiff =
      appliances.reduce((sum, a) => {
        if (a.resourceType !== 'energy') return sum;
        return sum + (a.isOn ? a.currentDraw * 0.15 : -0.35);
      }, 0) - 0.875;
    return Math.max(2.4, Number((12.4 + baselineDiff).toFixed(1)));
  }, [appliances]);

  const todayWaterLiters = useMemo(() => {
    const sprinklerOn = appliances.find(
      (a) => a.id === 'smart-sprinkler'
    )?.isOn;
    const dishwasherOn = appliances.find((a) => a.id === 'dishwasher')?.isOn;
    return 240 + (sprinklerOn ? 28 : 0) + (dishwasherOn ? 18 : 0);
  }, [appliances]);

  const energyRatio = Math.min(
    0.95,
    Math.max(0.15, todayEnergyKwh / settings.dailyEnergyBudgetKwh)
  );
  const waterRatio = Math.min(
    0.95,
    Math.max(0.15, todayWaterLiters / settings.dailyWaterBudgetLiters)
  );

  const energyDashOffset = CIRCUMFERENCE * (1 - energyRatio);
  const waterDashOffset = CIRCUMFERENCE * (1 - waterRatio);

  const enabledAutomationsCount = automations.filter((a) => a.enabled).length;
  const efficiencyPercent = Math.min(
    98,
    Math.max(72, 82 + enabledAutomationsCount - (liveEnergyKw > 10 ? 4 : 0))
  );

  const resourceHealth =
    liveEnergyKw > 11 ? 'High Draw' : efficiencyPercent >= 85 ? 'Optimal' : 'Balanced';

  const selectedAppliance = useMemo(
    () => appliances.find((a) => a.id === selectedApplianceId) ?? null,
    [appliances, selectedApplianceId]
  );

  const handleRunLeakCheck = () => {
    if (leakStatus === 'checking') return;
    setLeakStatus('checking');
    setTimeout(() => {
      setLeakStatus('secure');
      const now = new Date();
      setLastCheckTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
      onShowToast('Main water line pressure verified: 0 leaks detected.');
    }, 900);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    onSchedulePeakWindow(scheduleStart, scheduleEnd, evAutoChecked);
    setScheduleModalOpen(false);
    onShowToast(
      `Peak saving window updated (${scheduleStart} – ${scheduleEnd}).`
    );
  };

  const visibleAppliances = showAllAppliances
    ? appliances
    : appliances.slice(0, 4);

  return (
    <div className="max-w-5xl mx-auto px-6 pt-8 space-y-12">
      {/* Centerpiece: Luminous Engine Dial */}
      <section className="flex flex-col items-center">
        <button
          type="button"
          onClick={() =>
            setDialMode((m) => (m === 'daily' ? 'live' : 'daily'))
          }
          className="relative w-72 h-72 md:w-80 md:h-80 flex items-center justify-center rounded-full cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          aria-label="Toggle between daily totals and live power draw"
        >
          {/* Shadow Glow */}
          <div className="absolute inset-0 rounded-full bg-primary/5 blur-3xl group-hover:bg-primary/10 transition-colors" />

          {/* Outer Ring: Energy (primary) */}
          <svg
            className="absolute w-full h-full -rotate-90 transform"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <circle
              className="text-surface-container"
              cx="50"
              cy="50"
              fill="transparent"
              r="45"
              stroke="currentColor"
              strokeWidth="6"
            />
            <circle
              className="text-primary-container transition-[stroke-dashoffset] duration-500 ease-out"
              cx="50"
              cy="50"
              fill="transparent"
              r="45"
              stroke="currentColor"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={energyDashOffset}
              strokeLinecap="round"
              strokeWidth="6"
            />
          </svg>

          {/* Inner Ring: Water (secondary) */}
          <svg
            className="absolute w-3/4 h-3/4 -rotate-90 transform"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <circle
              className="text-surface-container-high"
              cx="50"
              cy="50"
              fill="transparent"
              r="45"
              stroke="currentColor"
              strokeWidth="8"
            />
            <circle
              className="text-secondary transition-[stroke-dashoffset] duration-500 ease-out"
              cx="50"
              cy="50"
              fill="transparent"
              r="45"
              stroke="currentColor"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={waterDashOffset}
              strokeLinecap="round"
              strokeWidth="8"
            />
          </svg>

          {/* Central Content */}
          <div className="z-10 text-center px-4">
            <div className="font-headline text-5xl md:text-6xl font-bold text-on-surface tabular-nums">
              {dialMode === 'daily'
                ? todayEnergyKwh.toFixed(1)
                : liveEnergyKw.toFixed(1)}
            </div>
            <div className="text-xs font-medium text-outline uppercase tracking-widest mt-1">
              {dialMode === 'daily' ? 'kWh Today' : 'kW Live Draw'}
            </div>
            <div className="mt-4 flex items-center justify-center gap-1.5 text-secondary font-semibold tabular-nums">
              <span className="material-symbols-outlined text-base">
                water_drop
              </span>
              <span className="font-headline text-xl">
                {dialMode === 'daily'
                  ? `${todayWaterLiters}L`
                  : `${liveWaterLm.toFixed(0)} L/m`}
              </span>
            </div>
          </div>
        </button>

        {/* Subtle interaction hint */}
        <p className="text-[11px] text-outline mt-2">
          Tap dial to switch daily total & live load · Budget{' '}
          <span className="tabular-nums font-medium">
            {settings.dailyEnergyBudgetKwh} kWh /{' '}
            {settings.dailyWaterBudgetLiters}L
          </span>
        </p>

        {/* Stats Metadata Asymmetry */}
        <div className="grid grid-cols-2 gap-8 mt-8 w-full max-w-md">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline">
              Energy Efficiency
            </span>
            <div className="flex items-baseline gap-1">
              <span className="font-headline text-2xl font-bold text-primary tabular-nums">
                {efficiencyPercent}%
              </span>
              <span className="material-symbols-outlined text-primary text-sm">
                trending_up
              </span>
            </div>
          </div>
          <div className="space-y-1 text-right">
            <span className="text-xs font-bold uppercase tracking-tighter text-outline">
              Resource Health
            </span>
            <div className="flex items-baseline justify-end gap-1">
              <span className="font-headline text-2xl font-bold text-on-surface">
                {resourceHealth}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Active Appliances Section */}
      <section className="space-y-6">
        <div className="flex items-end justify-between px-2">
          <div>
            <h2 className="font-headline text-2xl font-bold tracking-tight text-on-surface">
              Active Appliances
            </h2>
            <p className="text-sm text-outline tabular-nums">
              {activeSystems.length}{' '}
              {activeSystems.length === 1 ? 'system' : 'systems'} drawing power
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAllAppliances((prev) => !prev)}
            className="text-primary font-semibold text-sm hover:underline cursor-pointer whitespace-nowrap shrink-0"
          >
            {showAllAppliances ? 'Collapse' : 'View All'}
          </button>
        </div>

        {/* Horizontal Scroll Cards or Expanded Grid */}
        <div
          className={
            showAllAppliances
              ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'
              : 'flex gap-6 overflow-x-auto no-scrollbar pb-6 snap-x'
          }
        >
          {visibleAppliances.map((appliance) => {
            const isWater = appliance.resourceType === 'water';
            const fillPct = appliance.isOn
              ? Math.min(
                  100,
                  Math.round(
                    (appliance.currentDraw / appliance.maxCapacity) * 100
                  )
                )
              : 0;

            return (
              <div
                key={appliance.id}
                onClick={() => setSelectedApplianceId(appliance.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedApplianceId(appliance.id);
                  }
                }}
                className={`${
                  showAllAppliances ? 'w-full' : 'snap-start shrink-0 w-64'
                } p-6 rounded-xl bg-surface-container-low shadow-sm transition-all hover:bg-surface-container-high cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
              >
                <div className="flex justify-between items-start mb-8">
                  <div
                    className={`p-3 rounded-lg ${
                      isWater
                        ? 'bg-secondary-container/10 text-secondary'
                        : 'bg-primary-container/20 text-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined">
                      {appliance.icon}
                    </span>
                  </div>
                  <label
                    className="relative inline-flex items-center cursor-pointer"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      checked={appliance.isOn}
                      onChange={() => onToggleAppliance(appliance.id)}
                      className="sr-only peer"
                      type="checkbox"
                      aria-label={`Toggle ${appliance.name}`}
                    />
                    <div
                      className={`w-11 h-6 bg-surface-container-highest rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-outline-variant/40 after:border after:rounded-full after:h-5 after:w-5 after:transition-all ${
                        isWater
                          ? 'peer-checked:bg-secondary'
                          : 'peer-checked:bg-primary'
                      }`}
                    />
                  </label>
                </div>

                <h3 className="font-headline text-lg font-bold text-on-surface truncate">
                  {appliance.name}
                </h3>

                <div className="mt-2 space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="text-outline">
                      {isWater ? 'Water Flow' : 'Current Draw'}
                    </span>
                    <span className="font-headline font-bold text-on-surface tabular-nums">
                      {appliance.isOn ? appliance.currentDraw : 0}{' '}
                      {appliance.unit}
                    </span>
                  </div>
                  <div className="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${
                        isWater ? 'bg-secondary' : 'bg-primary'
                      }`}
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bento Grid Insights */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 p-8 rounded-2xl bg-surface-container-lowest border border-outline-variant/10 shadow-sm relative overflow-hidden group">
          <div className="relative z-10">
            <h4 className="font-headline text-xl font-bold text-on-surface">
              Peak Saving Window
            </h4>
            <p className="text-sm text-outline mt-2 max-w-xs leading-relaxed">
              Lower rates available between {settings.offPeakStart} and{' '}
              {settings.offPeakEnd}. Schedule your EV charge now.
            </p>
            <button
              type="button"
              onClick={() => setScheduleModalOpen(true)}
              className="mt-6 px-6 py-2.5 bg-primary text-on-primary font-semibold rounded-lg hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
            >
              Schedule Now
            </button>
          </div>
          <div className="absolute right-0 bottom-0 opacity-10 group-hover:scale-110 transition-transform pointer-events-none">
            <span className="material-symbols-outlined text-[160px] translate-x-12 translate-y-12">
              bolt
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleRunLeakCheck}
          className="p-8 rounded-2xl bg-secondary text-on-secondary flex flex-col justify-between text-left cursor-pointer hover:opacity-95 transition-opacity focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="material-symbols-outlined text-3xl">
                water_drop
              </span>
              <span className="text-[11px] font-medium opacity-80">
                {leakStatus === 'checking' ? 'Running check…' : 'Tap to test'}
              </span>
            </div>
            <h4 className="font-headline text-lg font-bold mt-4">
              Water Leak Alert
            </h4>
          </div>
          <p className="text-sm opacity-90 mt-2 leading-relaxed">
            {leakStatus === 'checking'
              ? 'Scanning main line ultrasonic valve pressure…'
              : `No abnormal flow detected in the main line today. Checked ${lastCheckTime}.`}
          </p>
          <div className="mt-6 font-headline text-2xl font-bold">
            {leakStatus === 'checking' ? 'Scanning' : 'Secure'}
          </div>
        </button>
      </section>

      {/* Appliance Detail Modal */}
      {selectedAppliance && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedApplianceId(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant/20 editorial-shadow p-6 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                    selectedAppliance.resourceType === 'water'
                      ? 'bg-secondary/10 text-secondary'
                      : 'bg-primary/10 text-primary'
                  }`}
                >
                  <span className="material-symbols-outlined">
                    {selectedAppliance.icon}
                  </span>
                </div>
                <div>
                  <h3 className="font-headline text-xl font-bold text-on-surface">
                    {selectedAppliance.name}
                  </h3>
                  <p className="text-xs text-outline">
                    {selectedAppliance.room}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedApplianceId(null)}
                className="p-2 rounded-full hover:bg-surface-container text-outline cursor-pointer"
                aria-label="Close appliance details"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-surface-container-low">
                <p className="text-xs text-outline">Today Total</p>
                <p className="font-headline text-2xl font-bold text-on-surface tabular-nums mt-1">
                  {selectedAppliance.todayTotal} {selectedAppliance.todayUnit}
                </p>
              </div>
              <div className="p-4 rounded-xl bg-surface-container-low">
                <p className="text-xs text-outline">
                  {selectedAppliance.targetSettingLabel}
                </p>
                <p className="font-headline text-2xl font-bold text-on-surface tabular-nums mt-1">
                  {selectedAppliance.targetSettingValue}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-on-surface">
                  Power Output Limit
                </span>
                <span className="font-headline font-bold tabular-nums text-primary">
                  {selectedAppliance.isOn ? selectedAppliance.currentDraw : 0}{' '}
                  / {selectedAppliance.maxCapacity} {selectedAppliance.unit}
                </span>
              </div>
              <input
                type="range"
                min={0.5}
                max={selectedAppliance.maxCapacity}
                step={selectedAppliance.resourceType === 'water' ? 1 : 0.1}
                value={selectedAppliance.activeDraw}
                onChange={(e) =>
                  onUpdateApplianceDraw(
                    selectedAppliance.id,
                    parseFloat(e.target.value)
                  )
                }
                className="w-full accent-primary cursor-pointer"
              />
              <p className="text-xs text-outline">
                Schedule: {selectedAppliance.scheduleSummary}
              </p>
            </div>

            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={() => onToggleAppliance(selectedAppliance.id)}
                className={`flex-1 py-2.5 px-4 rounded-lg font-semibold text-sm cursor-pointer transition-colors ${
                  selectedAppliance.isOn
                    ? 'bg-surface-container-high text-on-surface hover:bg-surface-container-highest'
                    : 'bg-primary text-on-primary hover:opacity-90'
                }`}
              >
                {selectedAppliance.isOn ? 'Turn Off' : 'Turn On'}
              </button>
              <button
                type="button"
                onClick={() => setSelectedApplianceId(null)}
                className="py-2.5 px-4 rounded-lg font-semibold text-sm bg-surface-container text-on-surface hover:bg-surface-container-high cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Peak Saving Window Scheduler Modal */}
      {scheduleModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-on-surface/40 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setScheduleModalOpen(false)}
        >
          <form
            onSubmit={handleSaveSchedule}
            className="w-full max-w-md rounded-2xl bg-surface-container-lowest border border-outline-variant/20 editorial-shadow p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-headline text-xl font-bold text-on-surface">
                  Schedule Peak Saving Window
                </h3>
                <p className="text-xs text-outline mt-1">
                  Shift high-draw charging to lowest tariff hours.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="p-2 rounded-full hover:bg-surface-container text-outline cursor-pointer"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <label className="space-y-1.5 text-sm">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Window Start
                </span>
                <input
                  type="time"
                  value={scheduleStart}
                  onChange={(e) => setScheduleStart(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-on-surface tabular-nums"
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="text-xs font-semibold text-on-surface-variant">
                  Window End
                </span>
                <input
                  type="time"
                  value={scheduleEnd}
                  onChange={(e) => setScheduleEnd(e.target.value)}
                  className="w-full rounded-lg bg-surface-container-low border border-outline-variant/30 px-3 py-2 text-on-surface tabular-nums"
                />
              </label>
            </div>

            <label className="flex items-center justify-between p-4 rounded-xl bg-surface-container-low cursor-pointer">
              <div>
                <p className="text-sm font-semibold text-on-surface">
                  Auto-Queue EV Charger
                </p>
                <p className="text-xs text-outline">
                  Est. rate ${settings.offPeakRatePerKwh.toFixed(2)}/kWh vs $
                  {settings.peakRatePerKwh.toFixed(2)}/kWh peak
                </p>
              </div>
              <input
                type="checkbox"
                checked={evAutoChecked}
                onChange={(e) => setEvAutoChecked(e.target.checked)}
                className="w-5 h-5 accent-primary rounded"
              />
            </label>

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setScheduleModalOpen(false)}
                className="px-4 py-2.5 rounded-lg text-sm font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg text-sm font-semibold bg-primary text-on-primary hover:opacity-90 cursor-pointer"
              >
                Save Schedule
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
