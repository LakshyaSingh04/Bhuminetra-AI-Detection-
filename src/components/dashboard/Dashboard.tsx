import React from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { EnhancedAlertBanner } from './EnhancedAlertBanner';
import { TimeSeriesChart } from './TimeSeriesChart';
import { HistogramChart } from './HistogramChart';
import { EnvironmentalChart } from './EnvironmentalChart';
import { FusionReportTable } from './FusionReportTable';
import { InputForm } from './InputForm';
import { CSVUpload } from './CSVUpload';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RefreshCw, Settings } from 'lucide-react';
import { ChartDataPoint, InputData } from '@/types/dashboard';
import { useToast } from '@/hooks/use-toast';

export const Dashboard = () => {
  const refreshInterval = 30;
  const { latestAlert, alertHistory, isLoading, error, refreshData } = useDashboardData(refreshInterval);
  const { toast } = useToast();

  const fosData: ChartDataPoint[] = alertHistory.map(alert => ({
    timestamp: new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    value: alert.adjusted_fos,
    status: alert.fos_status
  }));

  const displacementData: ChartDataPoint[] = alertHistory.map(alert => ({
    timestamp: new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    value: alert.adjusted_displacement,
    status: alert.displacement_status
  }));

  const handleManualInput = (data: InputData) => {
    toast({ title: "Data Submitted", description: "Manual data point processed successfully." });
    setTimeout(refreshData, 1000);
  };

  const handleCSVUpload = (data: InputData[]) => {
    toast({ title: "Batch Upload Complete", description: `${data.length} data points processed.` });
    setTimeout(refreshData, 1000);
  };

  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <p className="text-destructive mb-4">Error: {error}</p>
          <Button onClick={refreshData}><RefreshCw className="mr-2 h-4 w-4" />Retry</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">BhumiNetra Open-Pit Rockfall Monitoring Dashboard</h1>
              <p className="text-muted-foreground mt-1">Real-time fusion system monitoring</p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={refreshData} disabled={isLoading}>
                <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                {isLoading ? 'Loading...' : 'Refresh'}
              </Button>
              <Button variant="outline" size="icon"><Settings className="h-4 w-4" /></Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-6 space-y-6">
        <EnhancedAlertBanner alert={latestAlert} isLoading={isLoading} />

        <Tabs defaultValue="manual" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="manual">Manual Input</TabsTrigger>
            <TabsTrigger value="csv">CSV Upload</TabsTrigger>
          </TabsList>
          <TabsContent value="manual" className="mt-6">
            <InputForm onSubmit={handleManualInput} isLoading={isLoading} />
          </TabsContent>
          <TabsContent value="csv" className="mt-6">
            <CSVUpload onDataUpload={handleCSVUpload} isLoading={isLoading} />
          </TabsContent>
        </Tabs>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TimeSeriesChart title="Factor of Safety Trends" data={fosData} unit="" color="#8b5cf6" thresholds={{ warning: 1.5, critical: 1.0 }} />
          <TimeSeriesChart title="Displacement Rate" data={displacementData} unit="mm/day" color="#ef4444" thresholds={{ warning: 15, critical: 30 }} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <HistogramChart alerts={alertHistory} title="Seismic Events Distribution" />
          <EnvironmentalChart alerts={alertHistory} title="Environmental Factors vs Displacement" />
        </div>

        <FusionReportTable alerts={alertHistory} />
      </div>
    </div>
  );
};