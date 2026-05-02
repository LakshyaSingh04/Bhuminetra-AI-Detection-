import { useState, useEffect, useCallback } from 'react';
import { Alert, LatestAlert, AlertLevel } from '@/types/dashboard';

// Mock data generator
const generateMockAlert = (id: string, hoursAgo: number = 0): Alert => {
  const timestamp = new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString();
  
  const fos_value = Math.random() * 2 + 0.5; // 0.5 to 2.5
  const seismic_count = Math.floor(Math.random() * 20);
  const displacement = Math.random() * 50; // 0 to 50 mm/day
  const blast_intensity = Math.random() * 10; // 0 to 10
  const rock_types = ['Granite', 'Limestone', 'Sandstone', 'Shale', 'Basalt'];
  const rock_type = rock_types[Math.floor(Math.random() * rock_types.length)];
  const rainfall = Math.random() * 20; // 0 to 20 mm/day
  const soil_moisture = Math.random() * 50 + 10; // 10 to 60%
  const temperature = Math.random() * 30 + 5; // 5 to 35°C
  
  // Calculate adjusted values
  const blast_adjustment = blast_intensity > 5 ? 0.1 : 0;
  const rainfall_adjustment = rainfall > 10 ? 0.15 : 0;
  const adjusted_fos = Math.max(0.3, fos_value - blast_adjustment - rainfall_adjustment);
  const adjusted_displacement = displacement * (1 + rainfall_adjustment + blast_adjustment);
  
  // Determine status based on thresholds
  const fos_status: AlertLevel = adjusted_fos < 1.0 ? 'RED' : adjusted_fos < 1.5 ? 'YELLOW' : 'GREEN';
  const seismic_status: AlertLevel = seismic_count > 15 ? 'RED' : seismic_count > 10 ? 'YELLOW' : 'GREEN';
  const displacement_status: AlertLevel = adjusted_displacement > 30 ? 'RED' : adjusted_displacement > 15 ? 'YELLOW' : 'GREEN';
  
  // Final alert is the worst of the three
  const statusPriority = { 'GREEN': 0, 'YELLOW': 1, 'RED': 2 };
  const worstStatus = [fos_status, seismic_status, displacement_status]
    .reduce((worst, current) => statusPriority[current] > statusPriority[worst] ? current : worst);
  
  return {
    id,
    timestamp,
    fos_value: Math.round(fos_value * 100) / 100,
    seismic_count,
    displacement: Math.round(displacement * 10) / 10,
    blast_intensity: Math.round(blast_intensity * 10) / 10,
    rock_type,
    rainfall: Math.round(rainfall * 10) / 10,
    soil_moisture: Math.round(soil_moisture * 10) / 10,
    temperature: Math.round(temperature * 10) / 10,
    adjusted_fos: Math.round(adjusted_fos * 100) / 100,
    fos_status,
    seismic_status,
    adjusted_displacement: Math.round(adjusted_displacement * 10) / 10,
    displacement_status,
    final_alert: worstStatus
  };
};

// Generate mock historical data
const generateMockHistory = (count: number = 48): Alert[] => {
  return Array.from({ length: count }, (_, i) => 
    generateMockAlert(`alert-${i}`, i * 0.5) // Every 30 minutes
  ).reverse();
};

export const useDashboardData = (refreshInterval: number = 10) => {
  const [latestAlert, setLatestAlert] = useState<LatestAlert | null>(null);
  const [alertHistory, setAlertHistory] = useState<Alert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLatestAlert = useCallback(async (): Promise<LatestAlert> => {
    // In production, replace with actual API call
    // const response = await fetch('/api/alerts/latest');
    // return response.json();
    
    // Mock implementation
    return generateMockAlert(`latest-${Date.now()}`);
  }, []);

  const fetchAlertHistory = useCallback(async (): Promise<Alert[]> => {
    // In production, replace with actual API call
    // const response = await fetch('/api/alerts/history');
    // return response.json();
    
    // Mock implementation
    return generateMockHistory();
  }, []);

  const refreshData = useCallback(async () => {
    try {
      setError(null);
      const [latest, history] = await Promise.all([
        fetchLatestAlert(),
        fetchAlertHistory()
      ]);
      
      setLatestAlert(latest);
      setAlertHistory(history);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
      console.error('Error fetching dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [fetchLatestAlert, fetchAlertHistory]);

  // Initial data load
  useEffect(() => {
    refreshData();
  }, [refreshData]);

  // Auto-refresh
  useEffect(() => {
    const interval = setInterval(refreshData, refreshInterval * 1000);
    return () => clearInterval(interval);
  }, [refreshData, refreshInterval]);

  return {
    latestAlert,
    alertHistory,
    isLoading,
    error,
    refreshData
  };
};