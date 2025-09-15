// Offline-first localStorage utilities

export interface SymptomReport {
  id: string;
  patientName: string;
  age: number;
  village: string;
  symptoms: string[];
  timestamp: number;
  synced: boolean;
}

export interface WaterReport {
  id: string;
  pH: number;
  turbidity: number;
  contamination: string;
  location: string;
  timestamp: number;
  prediction?: {
    disease: string;
    confidence: number;
    riskLevel: string;
  };
  synced: boolean;
}

export interface AlertData {
  id: string;
  type: 'outbreak' | 'risk' | 'safe';
  message: string;
  location: string;
  timestamp: number;
  read: boolean;
}

export interface UserProgress {
  reportsSubmitted: number;
  waterChecks: number;
  badges: string[];
  points: number;
}

// Symptom Reports
export function saveSymptomReport(report: Omit<SymptomReport, 'id' | 'timestamp' | 'synced'>): SymptomReport {
  const newReport: SymptomReport = {
    ...report,
    id: Date.now().toString(),
    timestamp: Date.now(),
    synced: false
  };
  
  const existing = getSymptomReports();
  existing.push(newReport);
  localStorage.setItem('symptomReports', JSON.stringify(existing));
  
  // Update user progress
  updateUserProgress('reportsSubmitted');
  
  return newReport;
}

export function getSymptomReports(): SymptomReport[] {
  const stored = localStorage.getItem('symptomReports');
  return stored ? JSON.parse(stored) : [];
}

// Water Reports
export function saveWaterReport(report: Omit<WaterReport, 'id' | 'timestamp' | 'synced'>): WaterReport {
  const newReport: WaterReport = {
    ...report,
    id: Date.now().toString(),
    timestamp: Date.now(),
    synced: false
  };
  
  const existing = getWaterReports();
  existing.push(newReport);
  localStorage.setItem('waterReports', JSON.stringify(existing));
  
  // Update user progress
  updateUserProgress('waterChecks');
  
  return newReport;
}

export function getWaterReports(): WaterReport[] {
  const stored = localStorage.getItem('waterReports');
  return stored ? JSON.parse(stored) : [];
}

// Alerts
export function saveAlert(alert: Omit<AlertData, 'id' | 'timestamp'>): AlertData {
  const newAlert: AlertData = {
    ...alert,
    id: Date.now().toString(),
    timestamp: Date.now()
  };
  
  const existing = getAlerts();
  existing.unshift(newAlert); // Add to beginning
  localStorage.setItem('alerts', JSON.stringify(existing));
  
  return newAlert;
}

export function getAlerts(): AlertData[] {
  const stored = localStorage.getItem('alerts');
  return stored ? JSON.parse(stored) : [];
}

export function markAlertRead(alertId: string): void {
  const alerts = getAlerts();
  const alert = alerts.find(a => a.id === alertId);
  if (alert) {
    alert.read = true;
    localStorage.setItem('alerts', JSON.stringify(alerts));
  }
}

// User Progress & Gamification
export function getUserProgress(): UserProgress {
  const stored = localStorage.getItem('userProgress');
  return stored ? JSON.parse(stored) : {
    reportsSubmitted: 0,
    waterChecks: 0,
    badges: [],
    points: 0
  };
}

export function updateUserProgress(action: 'reportsSubmitted' | 'waterChecks'): void {
  const progress = getUserProgress();
  progress[action]++;
  progress.points += action === 'reportsSubmitted' ? 10 : 5;
  
  // Check for new badges
  const newBadges = [];
  
  if (progress.reportsSubmitted >= 5 && !progress.badges.includes('hygiene-hero')) {
    newBadges.push('hygiene-hero');
    progress.badges.push('hygiene-hero');
  }
  
  if (progress.waterChecks >= 3 && !progress.badges.includes('water-guardian')) {
    newBadges.push('water-guardian');
    progress.badges.push('water-guardian');
  }
  
  localStorage.setItem('userProgress', JSON.stringify(progress));
  
  // Show badge notifications
  if (newBadges.length > 0) {
    // This could trigger a toast notification in the UI
    setTimeout(() => {
      const event = new CustomEvent('badgeEarned', { detail: newBadges });
      window.dispatchEvent(event);
    }, 500);
  }
}

// Analytics for dashboard
export function getHealthAnalytics() {
  const symptoms = getSymptomReports();
  const water = getWaterReports();
  const now = Date.now();
  const oneDayAgo = now - (24 * 60 * 60 * 1000);
  const twoDaysAgo = now - (2 * 24 * 60 * 60 * 1000);
  
  // Recent cases count
  const recentSymptoms = symptoms.filter(s => s.timestamp > twoDaysAgo);
  const diarrhoeaCases = recentSymptoms.filter(s => s.symptoms.includes('diarrhea')).length;
  
  // Water quality trend
  const recentWater = water.filter(w => w.timestamp > oneDayAgo);
  const unsafeWater = recentWater.filter(w => 
    w.prediction?.riskLevel === 'unsafe' || 
    w.pH < 6.5 || w.pH > 8.5 || 
    w.turbidity > 50
  ).length;
  
  // Determine alert level
  let alertLevel: 'safe' | 'risk' | 'outbreak' = 'safe';
  
  if (diarrhoeaCases > 10 && unsafeWater > 0) {
    alertLevel = 'outbreak';
  } else if (diarrhoeaCases > 5 || unsafeWater > 0) {
    alertLevel = 'risk';
  }
  
  return {
    alertLevel,
    totalCases: symptoms.length,
    recentCases: recentSymptoms.length,
    diarrhoeaCases,
    unsafeWaterReports: unsafeWater,
    totalWaterReports: water.length
  };
}