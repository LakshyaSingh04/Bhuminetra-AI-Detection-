import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertLevel } from '@/types/dashboard';
import { Download, Search, Calendar } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FusionReportTableProps {
  alerts: Alert[];
}

const getStatusBadge = (status: AlertLevel, value: string | number) => {
  const statusConfig = {
    GREEN: 'bg-alert-safe/20 text-alert-safe border-alert-safe/30',
    YELLOW: 'bg-alert-warning/20 text-alert-warning-foreground border-alert-warning/30',
    RED: 'bg-alert-critical/20 text-alert-critical border-alert-critical/30'
  };

  return (
    <span className={cn(
      "px-2 py-1 rounded-md text-xs font-medium border",
      statusConfig[status]
    )}>
      {value} ({status})
    </span>
  );
};

const getRowClassName = (finalAlert: AlertLevel) => {
  switch (finalAlert) {
    case 'RED':
      return 'bg-alert-critical/5 border-l-4 border-l-alert-critical';
    case 'YELLOW':
      return 'bg-alert-warning/5 border-l-4 border-l-alert-warning';
    case 'GREEN':
      return 'bg-alert-safe/5 border-l-4 border-l-alert-safe';
    default:
      return '';
  }
};

export const FusionReportTable = ({ alerts }: FusionReportTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const filteredAlerts = alerts.filter(alert => {
    const matchesSearch = searchTerm === '' || 
      alert.final_alert.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.id.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesDate = dateFilter === '' ||
      alert.timestamp.includes(dateFilter);

    return matchesSearch && matchesDate;
  });

  const downloadCSV = () => {
    const headers = ['Timestamp', 'FoS Value', 'FoS Status', 'Seismic Count', 'Seismic Status', 'Displacement', 'Displacement Status', 'Final Alert'];
    const csvContent = [
      headers.join(','),
      ...filteredAlerts.map(alert => [
        alert.timestamp,
        alert.fos_value,
        alert.fos_status,
        alert.seismic_count,
        alert.seismic_status,
        alert.displacement,
        alert.displacement_status,
        alert.final_alert
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rockfall_alerts_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  return (
    <Card className="col-span-full">
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <CardTitle className="text-xl font-semibold">Fusion Report - Historical Alerts</CardTitle>
          
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search alerts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 w-full sm:w-48"
              />
            </div>
            
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="date"
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="pl-10 w-full sm:w-48"
              />
            </div>
            
            <Button 
              onClick={downloadCSV}
              variant="outline"
              size="sm"
              className="flex items-center space-x-2"
            >
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="rounded-lg border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-4 font-semibold text-sm">Timestamp</th>
                  <th className="text-left p-4 font-semibold text-sm">FoS</th>
                  <th className="text-left p-4 font-semibold text-sm">Seismic Events</th>
                  <th className="text-left p-4 font-semibold text-sm">Displacement</th>
                  <th className="text-left p-4 font-semibold text-sm">Final Alert</th>
                </tr>
              </thead>
              <tbody>
                {filteredAlerts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center p-8 text-muted-foreground">
                      No alerts found matching your criteria
                    </td>
                  </tr>
                ) : (
                  filteredAlerts.map((alert) => (
                    <tr 
                      key={alert.id} 
                      className={cn(
                        "hover:bg-muted/30 transition-colors",
                        getRowClassName(alert.final_alert)
                      )}
                    >
                      <td className="p-4">
                        <div className="font-mono text-sm">
                          {new Date(alert.timestamp).toLocaleString()}
                        </div>
                      </td>
                      <td className="p-4">
                        {getStatusBadge(alert.fos_status, alert.fos_value.toFixed(2))}
                      </td>
                      <td className="p-4">
                        {getStatusBadge(alert.seismic_status, alert.seismic_count)}
                      </td>
                      <td className="p-4">
                        {getStatusBadge(alert.displacement_status, `${alert.displacement} mm/day`)}
                      </td>
                      <td className="p-4">
                        <span className={cn(
                          "px-3 py-1.5 rounded-md text-sm font-bold border-2",
                          alert.final_alert === 'GREEN' && 'bg-alert-safe text-alert-safe-foreground border-alert-safe',
                          alert.final_alert === 'YELLOW' && 'bg-alert-warning text-alert-warning-foreground border-alert-warning',
                          alert.final_alert === 'RED' && 'bg-alert-critical text-alert-critical-foreground border-alert-critical'
                        )}>
                          {alert.final_alert}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
        
        <div className="mt-4 text-sm text-muted-foreground text-center">
          Showing {filteredAlerts.length} of {alerts.length} alerts
        </div>
      </CardContent>
    </Card>
  );
};