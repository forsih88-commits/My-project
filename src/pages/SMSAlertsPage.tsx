import { useTranslation } from 'react-i18next';
import { HealthCard } from '@/components/ui/health-card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { 
  getSMSHistory, 
  getSMSConfiguration, 
  getSMSStatistics, 
  updateSMSConfiguration, 
  clearSMSHistory, 
  testSMSSystem,
  type SMSAlert 
} from '@/lib/sms-alerts';
import { 
  MessageSquare, 
  Phone, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Settings,
  BarChart3,
  Send,
  Trash2
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function SMSAlertsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  
  const [smsHistory, setSMSHistory] = useState<SMSAlert[]>([]);
  const [config, setConfig] = useState(getSMSConfiguration());
  const [stats, setStats] = useState(getSMSStatistics());
  const [newPhoneNumber, setNewPhoneNumber] = useState('');

  useEffect(() => {
    refreshData();
    
    // Listen for SMS status updates
    const handleSMSUpdate = () => refreshData();
    window.addEventListener('smsStatusUpdate', handleSMSUpdate);
    window.addEventListener('smsDelivered', handleSMSUpdate);
    
    return () => {
      window.removeEventListener('smsStatusUpdate', handleSMSUpdate);
      window.removeEventListener('smsDelivered', handleSMSUpdate);
    };
  }, []);

  const refreshData = () => {
    setSMSHistory(getSMSHistory());
    setStats(getSMSStatistics());
  };

  const updateConfig = (updates: Partial<typeof config>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    updateSMSConfiguration(newConfig);
    
    toast({
      title: "SMS Settings Updated",
      description: "Configuration saved successfully",
      variant: "default"
    });
  };

  const addPhoneNumber = () => {
    if (!newPhoneNumber.trim()) return;
    
    // Basic validation
    const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
    if (!phoneRegex.test(newPhoneNumber)) {
      toast({
        title: "Invalid Phone Number",
        description: "Please enter a valid phone number",
        variant: "destructive"
      });
      return;
    }
    
    const updatedNumbers = [...config.phoneNumbers, newPhoneNumber.trim()];
    updateConfig({ phoneNumbers: updatedNumbers });
    setNewPhoneNumber('');
  };

  const removePhoneNumber = (index: number) => {
    const updatedNumbers = config.phoneNumbers.filter((_, i) => i !== index);
    updateConfig({ phoneNumbers: updatedNumbers });
  };

  const handleTestSMS = async () => {
    try {
      await testSMSSystem();
      toast({
        title: "Test SMS Sent",
        description: "Check the SMS history below for delivery status",
        variant: "default"
      });
      setTimeout(refreshData, 1000);
    } catch (error) {
      toast({
        title: "Test Failed",
        description: "Unable to send test SMS",
        variant: "destructive"
      });
    }
  };

  const handleClearHistory = () => {
    clearSMSHistory();
    refreshData();
    toast({
      title: "History Cleared",
      description: "SMS history has been cleared",
      variant: "default"
    });
  };

  const getStatusIcon = (status: SMSAlert['status']) => {
    switch (status) {
      case 'delivered': return <CheckCircle className="h-4 w-4 text-success" />;
      case 'sent': return <Send className="h-4 w-4 text-primary" />;
      case 'failed': return <XCircle className="h-4 w-4 text-destructive" />;
      case 'pending': return <Clock className="h-4 w-4 text-warning" />;
    }
  };

  const getStatusColor = (status: SMSAlert['status']) => {
    switch (status) {
      case 'delivered': return 'bg-success/20 text-success';
      case 'sent': return 'bg-primary/20 text-primary';
      case 'failed': return 'bg-destructive/20 text-destructive';
      case 'pending': return 'bg-warning/20 text-warning';
    }
  };

  const getAlertTypeEmoji = (type: SMSAlert['alertType']) => {
    switch (type) {
      case 'outbreak': return '🚨';
      case 'risk': return '⚠️';
      case 'water_unsafe': return '💧';
      case 'symptom_report': return '📋';
      case 'community_update': return '📢';
    }
  };

  const getPriorityColor = (priority: SMSAlert['priority']) => {
    switch (priority) {
      case 'urgent': return 'bg-destructive text-destructive-foreground';
      case 'high': return 'bg-warning text-warning-foreground';
      case 'medium': return 'bg-primary text-primary-foreground';
      case 'low': return 'bg-muted text-muted-foreground';
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            SMS Alert System
          </h1>
          <p className="text-muted-foreground">
            Automated SMS notifications for health alerts and disease outbreaks
          </p>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <HealthCard>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/20 rounded-full">
                <MessageSquare className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{stats.total}</div>
                <div className="text-sm text-muted-foreground">Total SMS</div>
              </div>
            </div>
          </HealthCard>

          <HealthCard>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-success/20 rounded-full">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{stats.sent}</div>
                <div className="text-sm text-muted-foreground">Delivered</div>
              </div>
            </div>
          </HealthCard>

          <HealthCard>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-warning/20 rounded-full">
                <Clock className="h-6 w-6 text-warning" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{stats.pending}</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </div>
            </div>
          </HealthCard>

          <HealthCard>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/20 rounded-full">
                <BarChart3 className="h-6 w-6 text-accent" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{stats.successRate}%</div>
                <div className="text-sm text-muted-foreground">Success Rate</div>
              </div>
            </div>
          </HealthCard>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* SMS Configuration */}
          <HealthCard>
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" />
              SMS Configuration
            </h3>

            <div className="space-y-6">
              {/* Enable/Disable SMS */}
              <div className="flex items-center justify-between">
                <div>
                  <Label className="text-sm font-medium">Enable SMS Alerts</Label>
                  <p className="text-xs text-muted-foreground">Turn SMS notifications on/off</p>
                </div>
                <Switch
                  checked={config.enabled}
                  onCheckedChange={(enabled) => updateConfig({ enabled })}
                />
              </div>

              <Separator />

              {/* Phone Numbers */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Phone Numbers</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="+91-9876543210"
                    value={newPhoneNumber}
                    onChange={(e) => setNewPhoneNumber(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={addPhoneNumber} size="sm" variant="outline">
                    Add
                  </Button>
                </div>
                <div className="space-y-2">
                  {config.phoneNumbers.map((phone, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-background/50 rounded border">
                      <span className="text-sm flex items-center gap-2">
                        <Phone className="h-3 w-3" />
                        {phone}
                      </span>
                      <Button
                        onClick={() => removePhoneNumber(index)}
                        size="sm"
                        variant="ghost"
                        className="h-6 w-6 p-0"
                      >
                        <XCircle className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Alert Types */}
              <div className="space-y-3">
                <Label className="text-sm font-medium">Alert Types</Label>
                <div className="space-y-2">
                  {Object.entries(config.alertTypes).map(([type, enabled]) => (
                    <div key={type} className="flex items-center justify-between">
                      <Label className="text-sm capitalize">
                        {type.replace(/([A-Z])/g, ' $1').trim()}
                      </Label>
                      <Switch
                        checked={enabled}
                        onCheckedChange={(checked) => 
                          updateConfig({ 
                            alertTypes: { ...config.alertTypes, [type]: checked }
                          })
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Test SMS */}
              <div className="flex gap-2">
                <Button onClick={handleTestSMS} variant="outline" className="flex-1">
                  <Send className="h-4 w-4 mr-2" />
                  Test SMS
                </Button>
                <Button onClick={handleClearHistory} variant="destructive" size="sm">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </HealthCard>

          {/* SMS History */}
          <HealthCard>
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-primary" />
              Recent SMS History
            </h3>

            <div className="space-y-3 max-h-96 overflow-y-auto">
              {smsHistory.length > 0 ? (
                smsHistory.slice(0, 20).map((sms) => (
                  <div key={sms.id} className="p-4 bg-background/30 rounded-lg border border-border/50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{getAlertTypeEmoji(sms.alertType)}</span>
                        <Badge variant="outline" className={getPriorityColor(sms.priority)}>
                          {sms.priority}
                        </Badge>
                        <Badge variant="outline" className={getStatusColor(sms.status)}>
                          {getStatusIcon(sms.status)}
                          <span className="ml-1 capitalize">{sms.status}</span>
                        </Badge>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(sms.timestamp).toLocaleString()}
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="text-sm font-medium">To: {sms.phoneNumber}</div>
                      <div className="text-sm text-muted-foreground bg-background/50 p-2 rounded border">
                        {sms.message}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>📍 {sms.location}</span>
                        <span>•</span>
                        <span className="capitalize">{sms.alertType.replace('_', ' ')}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No SMS alerts sent yet</p>
                  <p className="text-sm">Alerts will appear here when health risks are detected</p>
                </div>
              )}
            </div>
          </HealthCard>
        </div>

        {/* Information */}
        <HealthCard className="mt-8">
          <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-warning" />
            SMS Alert System Information
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div>
              <h5 className="font-medium mb-2">Automatic Triggers:</h5>
              <ul className="space-y-1 text-muted-foreground">
                <li>🚨 Disease outbreak detection (&gt;10 cases + unsafe water)</li>
                <li>⚠️ Health risk alerts (&gt;5 cases in 2 days)</li>
                <li>💧 Unsafe water quality detected</li>
                <li>📋 Critical symptom reports (optional)</li>
                <li>📢 Community health updates (optional)</li>
              </ul>
            </div>
            <div>
              <h5 className="font-medium mb-2">Features:</h5>
              <ul className="space-y-1 text-muted-foreground">
                <li>✅ Multi-language support (EN/HI/BN/AS)</li>
                <li>✅ Quiet hours configuration</li>
                <li>✅ Priority-based delivery</li>
                <li>✅ Delivery status tracking</li>
                <li>✅ Configurable alert types</li>
              </ul>
            </div>
          </div>
          <div className="mt-4 p-3 bg-warning/10 border border-warning/20 rounded-lg">
            <p className="text-sm text-warning">
              <strong>Prototype Note:</strong> This is a simulation of SMS functionality. 
              In production, this would integrate with Twilio API for real SMS delivery.
            </p>
          </div>
        </HealthCard>
      </div>
    </div>
  );
}