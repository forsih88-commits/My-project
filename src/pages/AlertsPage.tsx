import { useTranslation } from 'react-i18next';
import { HealthCard } from '@/components/ui/health-card';
import { Button } from '@/components/ui/button';
import { getAlerts, getHealthAnalytics, saveAlert } from '@/lib/storage';
import { sendSMSAlert } from '@/lib/sms-alerts';
import { AlertTriangle, CheckCircle, Clock, Volume2 } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function AlertsPage() {
  const { t } = useTranslation();
  const [alerts, setAlerts] = useState(getAlerts());
  const [analytics, setAnalytics] = useState(getHealthAnalytics());

  useEffect(() => {
    // Refresh data
    setAlerts(getAlerts());
    setAnalytics(getHealthAnalytics());

    // Generate sample alert if needed
    if (alerts.length === 0 && analytics.alertLevel !== 'safe') {
      generateSampleAlert();
    }
  }, []);

  const generateSampleAlert = async () => {
    const alertMessages = {
      risk: "Water quality concerns detected in village area. 5 new diarrhea cases reported.",
      outbreak: "URGENT: Disease outbreak detected! 12 cases in 2 days with unsafe water conditions."
    };

    if (analytics.alertLevel !== 'safe') {
      const alert = saveAlert({
        type: analytics.alertLevel as 'risk' | 'outbreak',
        message: alertMessages[analytics.alertLevel as keyof typeof alertMessages] || "Health alert issued",
        location: "Community Area",
        read: false
      });
      
      // Send SMS alert
      await sendSMSAlert(
        analytics.alertLevel === 'outbreak' ? 'outbreak' : 'risk',
        "Community Area",
        {
          diseaseType: 'Water-borne Disease',
          count: analytics.diarrhoeaCases
        }
      );
      
      setAlerts(getAlerts());
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'outbreak': return <AlertTriangle className="h-5 w-5 text-destructive" />;
      case 'risk': return <Clock className="h-5 w-5 text-warning" />;
      default: return <CheckCircle className="h-5 w-5 text-success" />;
    }
  };

  const getAlertStatus = () => {
    switch (analytics.alertLevel) {
      case 'outbreak': return { color: 'unsafe', emoji: '🔴', text: t('outbreakStatus') };
      case 'risk': return { color: 'risky', emoji: '🟠', text: t('riskStatus') };
      default: return { color: 'safe', emoji: '🟢', text: t('healthyStatus') };
    }
  };

  const status = getAlertStatus();

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t('alerts')}
          </h1>
          <p className="text-muted-foreground">
            Real-time health monitoring and early warning system
          </p>
        </div>

        {/* Current Alert Status */}
        <HealthCard status={status.color as any} glowing={analytics.alertLevel !== 'safe'} className="mb-8">
          <div className="text-center py-6">
            <div className="text-6xl mb-4">{status.emoji}</div>
            <h2 className={`text-2xl font-bold mb-2 ${
              analytics.alertLevel === 'safe' ? 'text-success' :
              analytics.alertLevel === 'risk' ? 'text-warning' : 'text-destructive'
            }`}>
              {status.text}
            </h2>
            <p className="text-muted-foreground">
              Current community health status
            </p>
          </div>

          {/* Alert Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <div className="text-2xl font-bold text-primary mb-1">
                {analytics.recentCases}
              </div>
              <div className="text-sm text-muted-foreground">
                Recent Cases (2 days)
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <div className="text-2xl font-bold text-warning mb-1">
                {analytics.diarrhoeaCases}
              </div>
              <div className="text-sm text-muted-foreground">
                Diarrhea Cases
              </div>
            </div>
            
            <div className="text-center p-4 bg-background/30 rounded-lg">
              <div className="text-2xl font-bold text-destructive mb-1">
                {analytics.unsafeWaterReports}
              </div>
              <div className="text-sm text-muted-foreground">
                Unsafe Water Reports
              </div>
            </div>
          </div>
        </HealthCard>

        {/* Alert History */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold mb-4">Alert History</h3>
          
          {alerts.length > 0 ? (
            alerts.map((alert) => (
              <HealthCard key={alert.id} status={alert.type === 'outbreak' ? 'unsafe' : alert.type === 'risk' ? 'risky' : 'safe'}>
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0 pt-1">
                    {getAlertIcon(alert.type)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-lg">
                        {alert.type === 'outbreak' ? 'Disease Outbreak' : 
                         alert.type === 'risk' ? 'Health Risk' : 'All Clear'}
                      </h4>
                      <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                        {alert.location}
                      </span>
                    </div>
                    <p className="text-muted-foreground mb-3">
                      {alert.message}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">
                        {new Date(alert.timestamp).toLocaleString()}
                      </span>
                      <Button variant="ghost" size="sm" className="gap-2">
                        <Volume2 className="h-3 w-3" />
                        Voice Alert
                      </Button>
                    </div>
                  </div>
                </div>
              </HealthCard>
            ))
          ) : (
            <HealthCard className="text-center py-12">
              <CheckCircle className="h-12 w-12 text-success mx-auto mb-4" />
              <h4 className="text-lg font-semibold mb-2">{t('noAlerts')}</h4>
              <p className="text-muted-foreground">
                No health alerts at this time. Your community is safe!
              </p>
            </HealthCard>
          )}
        </div>

        {/* Alert Levels Info */}
        <HealthCard className="mt-8">
          <h4 className="text-lg font-semibold mb-4">Alert Level Guide</h4>
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🟢</span>
              <div>
                <span className="font-medium text-success">Safe</span>
                <p className="text-sm text-muted-foreground">No immediate health concerns</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🟠</span>
              <div>
                <span className="font-medium text-warning">Risk</span>
                <p className="text-sm text-muted-foreground">&gt;5 diarrhea cases in 2 days OR unsafe water detected</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl">🔴</span>
              <div>
                <span className="font-medium text-destructive">Outbreak</span>
                <p className="text-sm text-muted-foreground">&gt;10 cases in 2 days + unsafe water conditions</p>
              </div>
            </div>
          </div>
        </HealthCard>
      </div>
    </div>
  );
}