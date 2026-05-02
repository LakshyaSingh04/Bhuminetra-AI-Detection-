import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';
import { AlertLevel, LatestAlert } from '@/types/dashboard';
import { cn } from '@/lib/utils';

interface AlertBannerProps {
  alert: LatestAlert | null;
  isLoading?: boolean;
}

const alertConfig = {
  GREEN: {
    icon: CheckCircle,
    label: 'SAFE',
    className: 'bg-alert-safe text-alert-safe-foreground',
    description: 'All systems operating within normal parameters'
  },
  YELLOW: {
    icon: AlertTriangle,
    label: 'WARNING',
    className: 'bg-alert-warning text-alert-warning-foreground',
    description: 'Elevated risk detected - increased monitoring active'
  },
  RED: {
    icon: XCircle,
    label: 'CRITICAL',
    className: 'bg-alert-critical text-alert-critical-foreground animate-pulse',
    description: 'Immediate attention required - potential rockfall risk'
  }
};

export const AlertBanner = ({ alert, isLoading }: AlertBannerProps) => {
  if (isLoading) {
    return (
      <div className="w-full p-6 bg-muted/50 animate-pulse">
        <div className="flex items-center justify-center space-x-4">
          <div className="h-8 w-8 bg-muted rounded-full"></div>
          <div className="h-6 w-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  if (!alert) {
    return (
      <div className="w-full p-6 bg-muted text-muted-foreground">
        <div className="flex items-center justify-center space-x-4">
          <AlertTriangle className="h-8 w-8" />
          <span className="text-lg font-semibold">No alert data available</span>
        </div>
      </div>
    );
  }

  const config = alertConfig[alert.final_alert];
  const Icon = config.icon;

  return (
    <div className={cn(
      "w-full p-6 shadow-lg transition-all duration-300",
      config.className
    )}>
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Icon className="h-10 w-10 flex-shrink-0" />
            <div>
              <h1 className="text-2xl font-bold tracking-wide">
                SYSTEM STATUS: {config.label}
              </h1>
              <p className="text-sm opacity-90 mt-1">
                {config.description}
              </p>
            </div>
          </div>
          
          <div className="text-right">
            <div className="text-sm opacity-90">Last Updated</div>
            <div className="font-mono text-lg">
              {new Date(alert.timestamp).toLocaleString()}
            </div>
          </div>
        </div>

        {/* Quick metrics */}
        <div className="grid grid-cols-3 gap-6 mt-4 pt-4 border-t border-current/20">
          <div className="text-center">
            <div className="text-lg font-bold">FoS: {alert.fos_value}</div>
            <div className="text-xs opacity-75">Factor of Safety</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{alert.seismic_count}</div>
            <div className="text-xs opacity-75">Seismic Events</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold">{alert.displacement} mm/day</div>
            <div className="text-xs opacity-75">Displacement</div>
          </div>
        </div>
      </div>
    </div>
  );
};