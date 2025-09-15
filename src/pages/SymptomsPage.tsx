import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { HealthCard } from '@/components/ui/health-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { saveSymptomReport, getHealthAnalytics } from '@/lib/storage';
import { sendSMSAlert } from '@/lib/sms-alerts';
import { useToast } from '@/hooks/use-toast';
import { Send, CheckCircle, Wifi, WifiOff, Activity } from 'lucide-react';

export default function SymptomsPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  const [isOnline] = useState(navigator.onLine);
  
  const [formData, setFormData] = useState({
    patientName: '',
    age: '',
    village: '',
    symptoms: [] as string[]
  });

  const symptomOptions = [
    { id: 'diarrhea', label: t('diarrhea') },
    { id: 'fever', label: t('fever') },
    { id: 'vomiting', label: t('vomiting') },
    { id: 'jaundice', label: t('jaundice') }
  ];

  const handleSymptomChange = (symptomId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      symptoms: checked 
        ? [...prev.symptoms, symptomId]
        : prev.symptoms.filter(s => s !== symptomId)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.patientName || !formData.age || !formData.village || formData.symptoms.length === 0) {
      toast({
        title: "Incomplete Form",
        description: "Please fill all fields and select at least one symptom.",
        variant: "destructive"
      });
      return;
    }

    try {
      const report = saveSymptomReport({
        patientName: formData.patientName,
        age: parseInt(formData.age),
        village: formData.village,
        symptoms: formData.symptoms
      });

      // Check if SMS alert should be triggered
      const analytics = getHealthAnalytics();
      
      // Send SMS for high-risk symptoms or outbreak conditions
      if (formData.symptoms.includes('diarrhea') && analytics.diarrhoeaCases >= 3) {
        await sendSMSAlert('symptom_report', formData.village, {
          symptoms: formData.symptoms.join(', '),
          count: analytics.diarrhoeaCases + 1
        });
      }

      toast({
        title: "Report Submitted",
        description: isOnline ? "Report submitted successfully!" : "Report saved offline. Will sync when connected.",
        variant: "default"
      });

      // Reset form
      setFormData({
        patientName: '',
        age: '',
        village: '',
        symptoms: []
      });

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to submit report. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t('symptoms')}
          </h1>
          <p className="text-muted-foreground mb-4">
            Report health symptoms for early disease detection
          </p>
          
          {/* Connection Status */}
          <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
            isOnline ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'
          }`}>
            {isOnline ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-4 w-4" />}
            {isOnline ? 'Online' : 'Offline Mode'}
          </div>
        </div>

        {/* Form */}
        <HealthCard>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Patient Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">Patient Information</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="patientName">{t('patientName')}</Label>
                  <Input
                    id="patientName"
                    value={formData.patientName}
                    onChange={(e) => setFormData(prev => ({...prev, patientName: e.target.value}))}
                    placeholder="Enter patient name"
                    className="bg-background/50"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="age">{t('age')}</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData(prev => ({...prev, age: e.target.value}))}
                    placeholder="Enter age"
                    className="bg-background/50"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="village">{t('village')}</Label>
                <Input
                  id="village"
                  value={formData.village}
                  onChange={(e) => setFormData(prev => ({...prev, village: e.target.value}))}
                  placeholder="Enter village name"
                  className="bg-background/50"
                />
              </div>
            </div>

            {/* Symptoms */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-foreground">{t('symptomsLabel')}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {symptomOptions.map((symptom) => (
                  <div key={symptom.id} className="flex items-center space-x-3 p-3 rounded-lg border border-border/50 bg-background/30">
                    <Checkbox
                      id={symptom.id}
                      checked={formData.symptoms.includes(symptom.id)}
                      onCheckedChange={(checked) => handleSymptomChange(symptom.id, checked as boolean)}
                    />
                    <Label 
                      htmlFor={symptom.id}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                    >
                      {symptom.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <Button 
              type="submit" 
              variant="hero" 
              size="lg" 
              className="w-full gap-2"
            >
              <Send className="h-4 w-4" />
              {t('submitReport')}
            </Button>
          </form>
        </HealthCard>

        {/* Info Cards */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
          <HealthCard className="text-center">
            <CheckCircle className="h-8 w-8 text-success mx-auto mb-3" />
            <h4 className="font-semibold text-sm mb-2">Offline Ready</h4>
            <p className="text-xs text-muted-foreground">
              Reports are saved locally and synced when online
            </p>
          </HealthCard>
          
          <HealthCard className="text-center">
            <Activity className="h-8 w-8 text-primary mx-auto mb-3" />
            <h4 className="font-semibold text-sm mb-2">Early Detection</h4>
            <p className="text-xs text-muted-foreground">
              Help prevent disease outbreaks in your community
            </p>
          </HealthCard>
        </div>
      </div>
    </div>
  );
}