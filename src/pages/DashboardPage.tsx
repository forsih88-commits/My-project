import { useTranslation } from 'react-i18next';
import { HealthCard } from '@/components/ui/health-card';
import { getSymptomReports, getWaterReports, getHealthAnalytics } from '@/lib/storage';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, Droplets, Activity, AlertTriangle, Users, Heart } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function DashboardPage() {
  const { t } = useTranslation();
  const [symptoms] = useState(getSymptomReports());
  const [water] = useState(getWaterReports());
  const [analytics] = useState(getHealthAnalytics());

  // Prepare chart data
  const symptomTrends = symptoms.slice(-7).map((report, index) => ({
    day: `Day ${index + 1}`,
    cases: 1,
    date: new Date(report.timestamp).toLocaleDateString()
  }));

  const waterQualityTrends = water.slice(-5).map((report, index) => ({
    test: `Test ${index + 1}`,
    pH: report.pH,
    turbidity: report.turbidity,
    safe: report.prediction?.riskLevel === 'safe' ? 1 : 0
  }));

  const diseaseDistribution = [
    { name: 'Healthy', value: 70, color: '#10b981' },
    { name: 'Diarrhea', value: 20, color: '#f59e0b' },
    { name: 'Fever', value: 8, color: '#ef4444' },
    { name: 'Other', value: 2, color: '#6b7280' }
  ];

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {t('dashboard')}
          </h1>
          <p className="text-muted-foreground">
            Community health analytics and monitoring dashboard
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <HealthCard status={analytics.alertLevel === 'safe' ? 'safe' : analytics.alertLevel === 'risk' ? 'risky' : 'unsafe'}>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary/20 rounded-full">
                <Heart className="h-6 w-6 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{analytics.totalCases}</div>
                <div className="text-sm text-muted-foreground">Total Cases</div>
              </div>
            </div>
          </HealthCard>

          <HealthCard>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-warning/20 rounded-full">
                <TrendingUp className="h-6 w-6 text-warning" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{analytics.recentCases}</div>
                <div className="text-sm text-muted-foreground">Recent Cases</div>
              </div>
            </div>
          </HealthCard>

          <HealthCard>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-accent/20 rounded-full">
                <Droplets className="h-6 w-6 text-accent" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{analytics.totalWaterReports}</div>
                <div className="text-sm text-muted-foreground">Water Tests</div>
              </div>
            </div>
          </HealthCard>

          <HealthCard>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-destructive/20 rounded-full">
                <AlertTriangle className="h-6 w-6 text-destructive" />
              </div>
              <div>
                <div className="text-2xl font-bold text-foreground">{analytics.unsafeWaterReports}</div>
                <div className="text-sm text-muted-foreground">Unsafe Water</div>
              </div>
            </div>
          </HealthCard>
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Symptom Trends */}
          <HealthCard>
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Symptom Reports Trend
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={symptomTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Line type="monotone" dataKey="cases" stroke="hsl(var(--primary))" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </HealthCard>

          {/* Water Quality */}
          <HealthCard>
            <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <Droplets className="h-5 w-5 text-accent" />
              Water Quality Tests
            </h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={waterQualityTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="test" stroke="hsl(var(--muted-foreground))" />
                  <YAxis stroke="hsl(var(--muted-foreground))" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px'
                    }} 
                  />
                  <Bar dataKey="pH" fill="hsl(var(--primary))" />
                  <Bar dataKey="turbidity" fill="hsl(var(--accent))" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </HealthCard>
        </div>

        {/* Disease Distribution & Recent Reports */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Disease Distribution */}
          <HealthCard>
            <h3 className="text-lg font-semibold mb-6">Health Status Distribution</h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={diseaseDistribution}
                    cx="50%"
                    cy="50%"
                    outerRadius={60}
                    dataKey="value"
                    label={({ name, value }) => `${name} ${value}%`}
                  >
                    {diseaseDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </HealthCard>

          {/* Recent Reports */}
          <div className="lg:col-span-2">
            <HealthCard>
              <h3 className="text-lg font-semibold mb-6">Recent Activity</h3>
              <div className="space-y-4 max-h-48 overflow-y-auto">
                {symptoms.slice(-5).map((report) => (
                  <div key={report.id} className="flex items-center gap-3 p-3 bg-background/30 rounded-lg">
                    <Activity className="h-4 w-4 text-primary" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        {report.patientName}, {report.age} years - {report.village}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Symptoms: {report.symptoms.join(', ')}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(report.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                ))}
                {water.slice(-3).map((report) => (
                  <div key={report.id} className="flex items-center gap-3 p-3 bg-background/30 rounded-lg">
                    <Droplets className="h-4 w-4 text-accent" />
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        Water Test - pH: {report.pH}, Turbidity: {report.turbidity}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Status: {report.prediction?.riskLevel || 'Unknown'}
                      </div>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(report.timestamp).toLocaleDateString()}
                    </div>
                  </div>
                ))}
              </div>
            </HealthCard>
          </div>
        </div>
      </div>
    </div>
  );
}