import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartDataPoint, AlertLevel } from '@/types/dashboard';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface TimeSeriesChartProps {
  title: string;
  data: ChartDataPoint[];
  unit: string;
  color: string;
  thresholds?: {
    warning: number;
    critical: number;
  };
}

const getStatusColor = (status?: AlertLevel) => {
  switch (status) {
    case 'GREEN': return 'hsl(var(--alert-safe))';
    case 'YELLOW': return 'hsl(var(--alert-warning))';
    case 'RED': return 'hsl(var(--alert-critical))';
    default: return 'hsl(var(--chart-1))';
  }
};

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-card border border-border rounded-lg p-3 shadow-lg">
        <p className="text-sm text-muted-foreground">
          {new Date(label).toLocaleString()}
        </p>
        <p className="font-semibold text-foreground">
          {`Value: ${payload[0].value}`}
        </p>
        {data.status && (
          <p className="text-xs mt-1" style={{ color: getStatusColor(data.status) }}>
            Status: {data.status}
          </p>
        )}
      </div>
    );
  }
  return null;
};

export const TimeSeriesChart = ({ title, data, unit, color, thresholds }: TimeSeriesChartProps) => {
  const latestValue = data[data.length - 1]?.value || 0;
  const previousValue = data[data.length - 2]?.value || 0;
  const trend = latestValue > previousValue ? 'up' : latestValue < previousValue ? 'down' : 'stable';

  const TrendIcon = trend === 'up' ? TrendingUp : trend === 'down' ? TrendingDown : Minus;
  const trendColor = trend === 'up' ? 'text-chart-2' : trend === 'down' ? 'text-destructive' : 'text-muted-foreground';

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-semibold">{title}</CardTitle>
          <div className="flex items-center space-x-2">
            <TrendIcon className={`h-4 w-4 ${trendColor}`} />
            <span className="text-2xl font-bold">
              {latestValue.toFixed(title.includes('FoS') ? 2 : 1)}
            </span>
            <span className="text-sm text-muted-foreground">{unit}</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="timestamp" 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
                tickFormatter={(value) => new Date(value).toLocaleTimeString([], { 
                  hour: '2-digit', 
                  minute: '2-digit' 
                })}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              
              {/* Threshold lines */}
              {thresholds && (
                <>
                  <Line 
                    type="monotone" 
                    dataKey={() => thresholds.warning} 
                    stroke="hsl(var(--alert-warning))" 
                    strokeDasharray="5 5" 
                    dot={false}
                    strokeWidth={1}
                  />
                  <Line 
                    type="monotone" 
                    dataKey={() => thresholds.critical} 
                    stroke="hsl(var(--alert-critical))" 
                    strokeDasharray="5 5" 
                    dot={false}
                    strokeWidth={1}
                  />
                </>
              )}
              
              <Line 
                type="monotone" 
                dataKey="value" 
                stroke={color}
                strokeWidth={2}
                dot={{ fill: color, strokeWidth: 2, r: 3 }}
                activeDot={{ r: 5, stroke: color, strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
        
        {/* Legend for thresholds */}
        {thresholds && (
          <div className="flex justify-center space-x-4 mt-2 text-xs text-muted-foreground">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-0.5 bg-alert-warning"></div>
              <span>Warning</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-0.5 bg-alert-critical"></div>
              <span>Critical</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};