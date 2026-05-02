import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, CheckCircle, XCircle, Thermometer, CloudRain, Droplets, Mountain } from 'lucide-react';
import { LatestAlert, AlertLevel } from '@/types/dashboard';

interface EnhancedAlertBannerProps {
  alert: LatestAlert | null;
  isLoading?: boolean;
}

const alertConfig = {
  GREEN: {
    icon: CheckCircle,
    label: 'SAFE',
    className: 'bg-green-500/10 border-green-500/20 text-green-600',
    badgeClassName: 'bg-green-500 text-white',
    description: 'All parameters within safe operational limits',
  },
  YELLOW: {
    icon: AlertTriangle,
    label: 'WARNING',
    className: 'bg-yellow-500/10 border-yellow-500/20 text-yellow-600',
    badgeClassName: 'bg-yellow-500 text-white',
    description: 'Elevated risk detected - increased monitoring recommended',
  },
  RED: {
    icon: XCircle,
    label: 'CRITICAL',
    className: 'bg-red-500/10 border-red-500/20 text-red-600 animate-pulse',
    badgeClassName: 'bg-red-500 text-white animate-pulse',
    description: 'Critical conditions detected - immediate action required',
  },
};

const getStatusBadge = (status: AlertLevel, label: string) => {
  const config = alertConfig[status];
  return (
    <Badge className={config.badgeClassName}>
      {label}: {status}
    </Badge>
  );
};

export const EnhancedAlertBanner: React.FC<EnhancedAlertBannerProps> = ({ alert, isLoading }) => {
  if (isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <Skeleton className="h-12 w-12 rounded-full" />
            <div className="space-y-2 flex-1">
              <Skeleton className="h-4 w-[200px]" />
              <Skeleton className="h-4 w-[300px]" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!alert) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="text-center text-muted-foreground">
            No alert data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const config = alertConfig[alert.final_alert];
  const Icon = config.icon;

  return (
    <Card className={`border-2 ${config.className}`}>
      <CardContent className="p-6">
        <div className="flex items-start gap-6">
          {/* Status Icon and Main Alert */}
          <div className="flex items-center gap-4">
            <div className={`p-3 rounded-full ${config.className}`}>
              <Icon className="h-8 w-8" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h2 className="text-2xl font-bold">{config.label}</h2>
                <Badge className={config.badgeClassName}>
                  {alert.final_alert}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground max-w-md">
                {config.description}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Last updated: {new Date(alert.timestamp).toLocaleString()}
              </p>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="flex-1 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <Mountain className="h-4 w-4" />
                Factor of Safety
              </div>
              <div className="space-y-1">
                <div className="text-lg font-semibold">
                  {alert.adjusted_fos}
                </div>
                <div className="text-xs space-y-1">
                  <div>Original: {alert.fos_value}</div>
                  {getStatusBadge(alert.fos_status, 'FoS')}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <AlertTriangle className="h-4 w-4" />
                Seismic Activity
              </div>
              <div className="space-y-1">
                <div className="text-lg font-semibold">
                  {alert.seismic_count} events
                </div>
                <div className="text-xs">
                  {getStatusBadge(alert.seismic_status, 'Seismic')}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <span className="h-4 w-4 flex items-center justify-center text-xs">📊</span>
                Displacement
              </div>
              <div className="space-y-1">
                <div className="text-lg font-semibold">
                  {alert.adjusted_displacement} mm/day
                </div>
                <div className="text-xs space-y-1">
                  <div>Original: {alert.displacement} mm/day</div>
                  {getStatusBadge(alert.displacement_status, 'Disp')}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-sm font-medium">Environmental</div>
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-1">
                  <CloudRain className="h-3 w-3" />
                  {alert.rainfall} mm/day
                </div>
                <div className="flex items-center gap-1">
                  <Droplets className="h-3 w-3" />
                  {alert.soil_moisture}% moisture
                </div>
                <div className="flex items-center gap-1">
                  <Thermometer className="h-3 w-3" />
                  {alert.temperature}°C
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Details */}
        <div className="mt-4 pt-4 border-t grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs text-muted-foreground">
          <div>
            <span className="font-medium">Rock Type:</span> {alert.rock_type}
          </div>
          <div>
            <span className="font-medium">Blast Intensity:</span> {alert.blast_intensity}
          </div>
          <div>
            <span className="font-medium">Alert ID:</span> {alert.id}
          </div>
          <div>
            <span className="font-medium">Status:</span> Real-time monitoring active
          </div>
        </div>
      </CardContent>
    </Card>
  );
};