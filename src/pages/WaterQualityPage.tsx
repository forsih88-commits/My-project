import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { HealthCard } from '@/components/ui/health-card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { saveWaterReport } from '@/lib/storage';
import { generateMockWaterData, predictDiseaseEnhanced, validateWaterQualityData, getDatasetStatistics, type WaterQualityData, type PredictionResult } from '@/lib/disease-detection-enhanced';
import { sendSMSAlert } from '@/lib/sms-alerts';
import { useToast } from '@/hooks/use-toast';
import { Droplets, Thermometer, TestTube, Zap, Brain, AlertCircle } from 'lucide-react';

export default function WaterQualityPage() {
  const { t } = useTranslation();
  const { toast } = useToast();
  
  const [waterData, setWaterData] = useState<WaterQualityData>({
    pH: 7.0,
    turbidity: 10,
    monsoon: false,
    bacteriaPresent: false,
    temperature: 25
  });
  
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Auto-analyze when data changes
  useEffect(() => {
    const analyzeData = async () => {
      setIsAnalyzing(true);
      
      // Validate input first
      const validation = validateWaterQualityData(waterData);
      if (!validation.isValid) {
        toast({
          title: "Invalid Input",
          description: validation.errors.join(', '),
          variant: "destructive"
        });
        setIsAnalyzing(false);
        return;
      }
      
      // Show warnings if any
      if (validation.warnings.length > 0) {
        toast({
          title: "Data Warning",
          description: validation.warnings.join(', '),
          variant: "default"
        });
      }
      
      const result = await predictDiseaseEnhanced(waterData);
      setPrediction(result);
      
      // Trigger SMS alert for unsafe water
      if (result.riskLevel === 'unsafe') {
        await sendSMSAlert('water_unsafe', 'Current Location', {
          pH: waterData.pH,
          turbidity: waterData.turbidity,
          diseaseType: result.disease
        });
      }
      
      setIsAnalyzing(false);
    };
    
    analyzeData();
  }, [waterData, toast]);

  const getWaterStatus = () => {
    if (!prediction) return 'safe';
    return prediction.riskLevel;
  };

  const getStatusEmoji = () => {
    const status = getWaterStatus();
    switch (status) {
      case 'safe': return '💧';
      case 'risky': return '⚠️';
      case 'unsafe': return '🚫';
      default: return '💧';
    }
  };

  const getStatusText = () => {
    const status = getWaterStatus();
    switch (status) {
      case 'safe': return t('waterSafe');
      case 'risky': return t('waterRisky');
      case 'unsafe': return t('waterUnsafe');
      default: return t('waterSafe');
    }
  };

  const simulateIoTSensor = async () => {
    const mockData = generateMockWaterData();
    setWaterData(mockData);
    
    // Get dataset statistics
    const stats = getDatasetStatistics();
    
    toast({
      title: "IoT Sensor Simulated",
      description: `New readings generated. Dataset: ${stats?.totalRecords || 0} records`,
      variant: "default"
    });
  };

  const handleSubmit = () => {
    if (!prediction) return;

    try {
      saveWaterReport({
        pH: waterData.pH,
        turbidity: waterData.turbidity,
        contamination: waterData.bacteriaPresent ? 'Yes' : 'No',
        location: 'Current Location',
        prediction: {
          disease: prediction.disease,
          confidence: prediction.confidence,
          riskLevel: prediction.riskLevel
        }
      });

      toast({
        title: "Water Report Saved",
        description: `Status: ${getStatusText()}. AI Prediction: ${prediction.disease} (${(prediction.confidence * 100).toFixed(0)}% confidence)`,
        variant: getWaterStatus() === 'unsafe' ? 'destructive' : 'default'
      });

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save water report",
        variant: "destructive"
      });
    }
  };

  const getpHColor = () => {
    if (waterData.pH < 6.5 || waterData.pH > 8.5) return 'text-destructive';
    if (waterData.pH < 7 || waterData.pH > 8) return 'text-warning';
    return 'text-success';
  };

  const getTurbidityColor = () => {
    if (waterData.turbidity > 50) return 'text-destructive';
    if (waterData.turbidity > 30) return 'text-warning';
    return 'text-success';
  };

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t('waterQuality')}
          </h1>
          <p className="text-muted-foreground mb-4">
            Monitor water quality and detect disease risks
          </p>
          <Button 
            onClick={simulateIoTSensor}
            variant="neon"
            size="lg"
            className="gap-2"
          >
            <Zap className="h-4 w-4" />
            {t('simulateSensor')}
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Water Quality Inputs */}
          <HealthCard>
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <TestTube className="h-5 w-5 text-primary" />
              Water Parameters
            </h3>
            
            <div className="space-y-6">
              {/* pH Level */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <span>{t('pH')}</span>
                  <span className={`text-sm font-bold ${getpHColor()}`}>
                    {waterData.pH.toFixed(1)}
                  </span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  max="14"
                  step="0.1"
                  value={waterData.pH}
                  onChange={(e) => setWaterData(prev => ({...prev, pH: parseFloat(e.target.value) || 7}))}
                  className="bg-background/50"
                />
                <Progress value={(waterData.pH / 14) * 100} className="h-2" />
              </div>

              {/* Turbidity */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <span>{t('turbidity')} (NTU)</span>
                  <span className={`text-sm font-bold ${getTurbidityColor()}`}>
                    {waterData.turbidity}
                  </span>
                </Label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={waterData.turbidity}
                  onChange={(e) => setWaterData(prev => ({...prev, turbidity: parseInt(e.target.value) || 0}))}
                  className="bg-background/50"
                />
                <Progress value={Math.min(waterData.turbidity, 100)} className="h-2" />
              </div>

              {/* Temperature */}
              <div className="space-y-3">
                <Label className="flex items-center gap-2">
                  <Thermometer className="h-4 w-4" />
                  Temperature (°C): {waterData.temperature}
                </Label>
                <Input
                  type="number"
                  min="0"
                  max="50"
                  value={waterData.temperature}
                  onChange={(e) => setWaterData(prev => ({...prev, temperature: parseInt(e.target.value) || 25}))}
                  className="bg-background/50"
                />
              </div>

              {/* Environmental Conditions */}
              <div className="space-y-3">
                <Label>Environmental Conditions</Label>
                <div className="flex flex-col gap-3">
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={waterData.monsoon}
                      onChange={(e) => setWaterData(prev => ({...prev, monsoon: e.target.checked}))}
                      className="w-4 h-4 rounded border-border"
                    />
                    <span className="text-sm">Monsoon Season</span>
                  </label>
                  
                  <label className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={waterData.bacteriaPresent}
                      onChange={(e) => setWaterData(prev => ({...prev, bacteriaPresent: e.target.checked}))}
                      className="w-4 h-4 rounded border-border"
                    />
                    <span className="text-sm">Bacteria Detected</span>
                  </label>
                </div>
              </div>
            </div>
          </HealthCard>

          {/* AI Analysis Results */}
          <HealthCard status={getWaterStatus()} glowing={getWaterStatus() !== 'safe'}>
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              AI Disease Detection
            </h3>

            {isAnalyzing ? (
              <div className="text-center py-8">
                <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-muted-foreground">Analyzing water quality...</p>
              </div>
            ) : prediction ? (
              <div className="space-y-6">
                {/* Water Status */}
                <div className="text-center">
                  <div className="text-6xl mb-2">{getStatusEmoji()}</div>
                  <div className={`text-xl font-bold mb-2 ${
                    getWaterStatus() === 'safe' ? 'text-success' :
                    getWaterStatus() === 'risky' ? 'text-warning' : 'text-destructive'
                  }`}>
                    {getStatusText()}
                  </div>
                  <div className="text-muted-foreground text-sm">
                    {t('waterStatus')}
                  </div>
                </div>

                {/* Predicted Disease */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Predicted Disease:</span>
                    <span className={`font-semibold ${
                      prediction.disease === 'None' ? 'text-success' : 'text-destructive'
                    }`}>
                      {t(prediction.disease.toLowerCase())}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">AI Confidence:</span>
                    <span className="font-semibold">
                      {(prediction.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Method:</span>
                    <span className="text-xs bg-primary/20 text-primary px-2 py-1 rounded-full">
                      {prediction.classification?.method || 'Enhanced ML'}
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Dataset Size:</span>
                    <span className="font-semibold">
                      {prediction.classification?.dataPoints || 0} records
                    </span>
                  </div>
                </div>

                {/* Risk Factors */}
                {prediction.factors.length > 0 && (
                  <div className="space-y-2">
                    <Label className="text-sm text-muted-foreground">Risk Factors:</Label>
                    <div className="space-y-1">
                      {prediction.factors.map((factor, index) => (
                        <div key={index} className="flex items-center gap-2 text-xs">
                          <AlertCircle className="h-3 w-3 text-warning" />
                          <span>{factor}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Save Report Button */}
                <Button 
                  onClick={handleSubmit}
                  variant={getWaterStatus() === 'unsafe' ? 'danger' : 'hero'}
                  size="lg"
                  className="w-full gap-2"
                >
                  <Droplets className="h-4 w-4" />
                  Save Water Report
                </Button>
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                Enter water quality data to start analysis
              </div>
            )}
          </HealthCard>
        </div>
      </div>
    </div>
  );
}