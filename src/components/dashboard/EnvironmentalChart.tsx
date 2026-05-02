import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Alert, EnvironmentalData } from '@/types/dashboard';

interface EnvironmentalChartProps {
  alerts: Alert[];
  title: string;
  description?: string;
}

export const EnvironmentalChart: React.FC<EnvironmentalChartProps> = ({ 
  alerts, 
  title, 
  description = "Environmental factors and their correlation with displacement rates"
}) => {
  // Transform alert data to environmental data format
  const environmentalData: EnvironmentalData[] = alerts
    .slice(-24) // Last 24 readings
    .map(alert => ({
      timestamp: new Date(alert.timestamp).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit',
        month: 'short',
        day: 'numeric' 
      }),
      rainfall: alert.rainfall,
      soil_moisture: alert.soil_moisture,
      temperature: alert.temperature,
      displacement: alert.adjusted_displacement
    }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border rounded-lg p-3 shadow-md">
          <p className="font-medium mb-2">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm" style={{ color: entry.color }}>
              <span className="font-medium">{entry.name}:</span> {entry.value}
              {entry.dataKey === 'displacement' && ' mm/day'}
              {entry.dataKey === 'rainfall' && ' mm/day'}
              {entry.dataKey === 'soil_moisture' && '%'}
              {entry.dataKey === 'temperature' && '°C'}
            </p>
          ))}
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
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={environmentalData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
            <XAxis 
              dataKey="timestamp" 
              tick={{ fontSize: 12 }}
              angle={-45}
              textAnchor="end"
              height={60}
            />
            <YAxis 
              yAxisId="left"
              tick={{ fontSize: 12 }}
              label={{ value: 'Displacement (mm/day)', angle: -90, position: 'insideLeft' }}
            />
            <YAxis 
              yAxisId="right"
              orientation="right"
              tick={{ fontSize: 12 }}
              label={{ value: 'Environmental Values', angle: 90, position: 'insideRight' }}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend />
            
            {/* Primary displacement line */}
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="displacement"
              stroke="#ef4444"
              strokeWidth={3}
              dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
              name="Displacement"
            />
            
            {/* Environmental factors */}
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="rainfall"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 1, r: 3 }}
              strokeDasharray="5 5"
              name="Rainfall"
            />
            
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="soil_moisture"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ fill: '#10b981', strokeWidth: 1, r: 3 }}
              strokeDasharray="3 3"
              name="Soil Moisture"
            />
            
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="temperature"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ fill: '#f59e0b', strokeWidth: 1, r: 3 }}
              name="Temperature"
            />
          </LineChart>
        </ResponsiveContainer>
        
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-red-500"></div>
            <span>Displacement (mm/day)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-blue-500 border-dashed border-t-2"></div>
            <span>Rainfall (mm/day)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-green-500 border-dashed border-t"></div>
            <span>Soil Moisture (%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-0.5 bg-yellow-500"></div>
            <span>Temperature (°C)</span>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-muted rounded-lg text-xs text-muted-foreground">
          <p><strong>Analysis:</strong> This chart helps identify correlations between environmental conditions and slope displacement. 
          Increased rainfall and soil moisture typically correlate with higher displacement rates due to reduced soil stability.</p>
        </div>
      </CardContent>
    </Card>
  );
};