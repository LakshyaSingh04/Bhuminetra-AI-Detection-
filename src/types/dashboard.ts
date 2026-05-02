export type AlertLevel = 'GREEN' | 'YELLOW' | 'RED';

export interface InputData {
  fos: number;
  seismic_events: number; // STA/LTA
  displacement: number; // mm/day
  blast_intensity: number;
  rock_type: string;
  rainfall: number; // mm/day
  soil_moisture: number; // %
  temperature: number; // °C
  timestamp?: string;
}

export interface Alert {
  id: string;
  timestamp: string;
  // Original inputs
  fos_value: number;
  seismic_count: number;
  displacement: number;
  blast_intensity: number;
  rock_type: string;
  rainfall: number;
  soil_moisture: number;
  temperature: number;
  // Adjusted/calculated values
  adjusted_fos: number;
  fos_status: AlertLevel;
  seismic_status: AlertLevel;
  adjusted_displacement: number;
  displacement_status: AlertLevel;
  final_alert: AlertLevel;
}

export interface LatestAlert extends Alert {}

export interface ChartDataPoint {
  timestamp: string;
  value: number;
  status?: AlertLevel;
  [key: string]: any; // For additional data fields
}

export interface EnvironmentalData {
  timestamp: string;
  rainfall: number;
  soil_moisture: number;
  temperature: number;
  displacement: number;
}

export interface DashboardConfig {
  refreshInterval: number; // in seconds
}