import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, Cell } from 'recharts';
import { Alert, AlertLevel } from '@/types/dashboard';

interface HistogramChartProps {
  alerts: Alert[];
  title: string;
  description?: string;
}

const getStatusColor = (status: AlertLevel) => {
  switch (status) {
    case 'GREEN': return '#10b981';
    case 'YELLOW': return '#f59e0b';
    case 'RED': return '#ef4444';
    default: return '#6b7280';
  }
};

export const HistogramChart: React.FC<HistogramChartProps> = ({ 
  alerts, 
  title, 
  description = "Daily seismic events distribution over the monitoring period"
}) => {
  // Group alerts by date and count seismic events
  const dailyData = alerts.reduce((acc, alert) => {
    const date = new Date(alert.timestamp).toLocaleDateString();
    if (!acc[date]) {
      acc[date] = {
        date,
        totalEvents: 0,
        greenCount: 0,
        yellowCount: 0,
        redCount: 0,
        alerts: []
      };
    }
    acc[date].totalEvents += alert.seismic_count;
    acc[date].alerts.push(alert);
    
    // Count status occurrences
    if (alert.seismic_status === 'GREEN') acc[date].greenCount++;
    else if (alert.seismic_status === 'YELLOW') acc[date].yellowCount++;
    else if (alert.seismic_status === 'RED') acc[date].redCount++;
    
    return acc;
  }, {} as Record<string, any>);

  const chartData = Object.values(dailyData)
    .sort((a: any, b: any) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-14) // Show last 14 days
    .map((item: any) => ({
      date: item.date,
      events: item.totalEvents,
      avgEvents: Math.round(item.totalEvents / item.alerts.length),
      status: item.redCount > 0 ? 'RED' : item.yellowCount > 0 ? 'YELLOW' : 'GREEN',
      greenCount: item.greenCount,
      yellowCount: item.yellowCount,
      redCount: item.redCount
    }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg p-3 shadow-md">
          <p className="font-medium">{label}</p>
          <p className="text-sm">
            <span className="font-medium">Total Events:</span> {data.events}
          </p>
          <p className="text-sm">
            <span className="font-medium">Avg per Reading:</span> {data.avgEvents}
          </p>
          <div className="text-xs mt-1 space-y-1">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-green-500 rounded"></div>
              <span>Safe readings: {data.greenCount}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-yellow-500 rounded"></div>
              <span>Warning readings: {data.yellowCount}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded"></div>
              <span>Critical readings: {data.redCount}</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              tick={{ fontSize: 12 }}
              label={{ value: 'Seismic Events', angle: -90, position: 'insideLeft' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Bar dataKey="events" radius={[2, 2, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={getStatusColor(entry.status as AlertLevel)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
        
        <div className="flex justify-center mt-4 space-x-6 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-green-500 rounded"></div>
            <span>Safe (GREEN)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-yellow-500 rounded"></div>
            <span>Warning (YELLOW)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-red-500 rounded"></div>
            <span>Critical (RED)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};