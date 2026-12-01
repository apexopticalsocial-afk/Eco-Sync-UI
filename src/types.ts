export type TabId = 'dashboard' | 'usage' | 'automations' | 'settings';

export type ResourceType = 'energy' | 'water';

export interface Appliance {
  id: string;
  name: string;
  room: string;
  resourceType: ResourceType;
  icon: string;
  isOn: boolean;
  currentDraw: number; // kW for energy, L/m for water
  activeDraw: number; // default draw when turned on
  maxCapacity: number; // max kW or L/m for progress bar
  unit: 'kW' | 'L/m';
  todayTotal: number;
  todayUnit: 'kWh' | 'L';
  targetSettingLabel: string;
  targetSettingValue: string;
  scheduleSummary: string;
}

export interface AutomationFlow {
  id: string;
  name: string;
  description: string;
  category: ResourceType;
  icon: string;
  enabled: boolean;
  featured?: 'primary' | 'sprinkler' | 'ev' | 'standard';
  devicesCount: number;
  deviceIcons: string[];
  impactLabel: string;
  dailySavingsUsd: number;
  carbonOffsetKg: number;
  statusTag: string;
  triggerSummary: string;
  scheduleWindow?: string;
}

export interface DailyUsagePoint {
  day: string;
  fullDay: string;
  energyKwh: number;
  waterLiters: number;
  costUsd: number;
  peakRatio: number; // % during peak hours
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'energy' | 'water' | 'automation';
  read: boolean;
}

export interface UserSettings {
  userName: string;
  homeName: string;
  meterId: string;
  theme: 'light' | 'dark';
  currency: 'USD' | 'EUR';
  tempUnit: 'C' | 'F';
  dailyEnergyBudgetKwh: number;
  dailyWaterBudgetLiters: number;
  offPeakStart: string;
  offPeakEnd: string;
  peakRatePerKwh: number;
  offPeakRatePerKwh: number;
  gridStandard: string;
  leakAlertsEnabled: boolean;
  peakTariffWarningsEnabled: boolean;
  weeklyDigestEnabled: boolean;
}
