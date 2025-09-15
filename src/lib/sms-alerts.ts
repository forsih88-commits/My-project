// SMS Alert System - Prototype simulation for Twilio-like functionality

export interface SMSAlert {
  id: string;
  phoneNumber: string;
  message: string;
  alertType: 'outbreak' | 'risk' | 'water_unsafe' | 'symptom_report' | 'community_update';
  location: string;
  timestamp: number;
  status: 'pending' | 'sent' | 'failed' | 'delivered';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  metadata?: {
    diseaseType?: string;
    confidence?: number;
    affectedCount?: number;
  };
}

export interface SMSConfiguration {
  enabled: boolean;
  phoneNumbers: string[];
  alertTypes: {
    outbreak: boolean;
    risk: boolean;
    waterUnsafe: boolean;
    symptomReport: boolean;
    communityUpdate: boolean;
  };
  language: 'en' | 'hi' | 'bn' | 'as';
  quietHours: {
    enabled: boolean;
    startTime: string;
    endTime: string;
  };
}

// SMS templates for different languages
const SMS_TEMPLATES = {
  en: {
    outbreak: "🚨 HEALTH ALERT: {diseaseType} outbreak detected in {location}. {count} cases reported. Seek immediate medical attention. Boil water before use.",
    risk: "⚠️ HEALTH WARNING: Increased disease risk in {location}. {count} cases reported. Practice good hygiene and boil water.",
    water_unsafe: "💧 WATER ALERT: Unsafe water detected in {location}. pH: {pH}, Turbidity: {turbidity}. Boil before drinking.",
    symptom_report: "📋 SYMPTOM REPORT: New case reported in {location} - {symptoms}. Monitor for similar symptoms in your area.",
    community_update: "📢 COMMUNITY UPDATE: {message}"
  },
  hi: {
    outbreak: "🚨 स्वास्थ्य चेतावनी: {location} में {diseaseType} का प्रकोप। {count} मामले। तुरंत चिकित्सा सहायता लें। पानी उबालकर पिएं।",
    risk: "⚠️ स्वास्थ्य चेतावनी: {location} में बीमारी का खतरा बढ़ा। {count} मामले। स्वच्छता बनाए रखें।",
    water_unsafe: "💧 पानी चेतावनी: {location} में असुरक्षित पानी। pH: {pH}, गंदलापन: {turbidity}। उबालकर पिएं।",
    symptom_report: "📋 लक्षण रिपोर्ट: {location} में नया मामला - {symptoms}। समान लक्षणों पर नजर रखें।",
    community_update: "📢 समुदायिक अपडेट: {message}"
  },
  bn: {
    outbreak: "🚨 স্বাস্থ্য সতর্কতা: {location} এ {diseaseType} প্রাদুর্ভাব। {count} টি কেস। তাৎক্ষণিক চিকিৎসা নিন। পানি ফুটিয়ে পান করুন।",
    risk: "⚠️ স্বাস্থ্য সতর্কতা: {location} এ রোগের ঝুঁকি বৃদ্ধি। {count} টি কেস। স্বাস্থ্যবিধি মেনে চলুন।",
    water_unsafe: "💧 পানি সতর্কতা: {location} এ অনিরাপদ পানি। pH: {pH}, ঘোলাটে: {turbidity}। ফুটিয়ে পান করুন।",
    symptom_report: "📋 উপসর্গ রিপোর্ট: {location} এ নতুন কেস - {symptoms}। অনুরূপ উপসর্গ খেয়াল রাখুন।",
    community_update: "📢 কমিউনিটি আপডেট: {message}"
  },
  as: {
    outbreak: "🚨 স্বাস্থ্য সতর্কবাণী: {location} ত {diseaseType} ৰ প্ৰাদুৰ্ভাৱ। {count} টা কেচ। তৎক্ষণাৎ চিকিৎসা লওক। পানী উতলাই খাওক।",
    risk: "⚠️ স্বাস্থ্য সতর্কবাণী: {location} ত ৰোগৰ আশংকা বৃদ্ধি। {count} টা কেচ। স্বাস্থ্যবিধি মানি চলক।",
    water_unsafe: "💧 পানী সতর্কবাণী: {location} ত অনিৰাপদ পানী। pH: {pH}, ঘোলা: {turbidity}। উতলাই খাওক।",
    symptom_report: "📋 লক্ষণ ৰিপোৰ্ট: {location} ত নতুন কেচ - {symptoms}। একে ধৰণৰ লক্ষণ লক্ষ্য কৰক।",
    community_update: "📢 সমাজৰ আপডেট: {message}"
  }
};

// Default SMS configuration
const DEFAULT_SMS_CONFIG: SMSConfiguration = {
  enabled: true,
  phoneNumbers: ['+91-9876543210', '+91-9876543211'], // Sample numbers
  alertTypes: {
    outbreak: true,
    risk: true,
    waterUnsafe: true,
    symptomReport: false, // Disabled by default to avoid spam
    communityUpdate: false
  },
  language: 'en',
  quietHours: {
    enabled: true,
    startTime: '22:00',
    endTime: '06:00'
  }
};

// SMS history storage
let smsHistory: SMSAlert[] = [];
let smsConfig: SMSConfiguration = { ...DEFAULT_SMS_CONFIG };

/**
 * Initialize SMS system with stored configuration
 */
export function initializeSMSSystem(): void {
  const storedConfig = localStorage.getItem('smsConfiguration');
  if (storedConfig) {
    smsConfig = { ...DEFAULT_SMS_CONFIG, ...JSON.parse(storedConfig) };
  }
  
  const storedHistory = localStorage.getItem('smsHistory');
  if (storedHistory) {
    smsHistory = JSON.parse(storedHistory);
  }
  
  console.log('📱 SMS Alert System initialized');
}

/**
 * Send SMS alert (simulated)
 */
export async function sendSMSAlert(
  alertType: SMSAlert['alertType'],
  location: string,
  data: Record<string, any> = {}
): Promise<SMSAlert[]> {
  
  if (!smsConfig.enabled || !smsConfig.alertTypes[alertType]) {
    console.log(`📱 SMS alert skipped - ${alertType} alerts disabled`);
    return [];
  }
  
  // Check quiet hours
  if (isQuietHours()) {
    console.log('📱 SMS alert delayed - quiet hours active');
    return [];
  }
  
  const template = SMS_TEMPLATES[smsConfig.language][alertType];
  if (!template) {
    console.error(`📱 SMS template not found for ${alertType} in ${smsConfig.language}`);
    return [];
  }
  
  // Generate message from template
  const message = replacePlaceholders(template, { location, ...data });
  
  // Determine priority
  const priority: SMSAlert['priority'] = 
    alertType === 'outbreak' ? 'urgent' :
    alertType === 'risk' || alertType === 'water_unsafe' ? 'high' :
    'medium';
  
  const sentAlerts: SMSAlert[] = [];
  
  // Send to all configured phone numbers
  for (const phoneNumber of smsConfig.phoneNumbers) {
    const alert: SMSAlert = {
      id: generateSMSId(),
      phoneNumber,
      message,
      alertType,
      location,
      timestamp: Date.now(),
      status: 'pending',
      priority,
      metadata: data
    };
    
    // Simulate SMS sending with realistic delay
    setTimeout(() => {
      simulateSMSDelivery(alert);
    }, Math.random() * 2000 + 500);
    
    smsHistory.unshift(alert);
    sentAlerts.push(alert);
  }
  
  // Save to localStorage
  saveSMSHistory();
  
  console.log(`📱 ${sentAlerts.length} SMS alerts queued for ${alertType}`);
  return sentAlerts;
}

/**
 * Simulate SMS delivery with realistic delays and occasional failures
 */
function simulateSMSDelivery(alert: SMSAlert): void {
  // 95% success rate simulation
  const success = Math.random() > 0.05;
  
  // Update alert status
  const alertIndex = smsHistory.findIndex(a => a.id === alert.id);
  if (alertIndex !== -1) {
    smsHistory[alertIndex].status = success ? 'sent' : 'failed';
    
    // Simulate delivery confirmation after sending
    if (success) {
      setTimeout(() => {
        if (alertIndex !== -1 && smsHistory[alertIndex].status === 'sent') {
          smsHistory[alertIndex].status = 'delivered';
          saveSMSHistory();
          
          // Trigger UI update event
          window.dispatchEvent(new CustomEvent('smsDelivered', { 
            detail: smsHistory[alertIndex] 
          }));
        }
      }, Math.random() * 3000 + 1000);
    }
    
    saveSMSHistory();
    
    // Trigger UI update event
    window.dispatchEvent(new CustomEvent('smsStatusUpdate', { 
      detail: smsHistory[alertIndex] 
    }));
  }
  
  console.log(`📱 SMS ${alert.id} ${success ? 'sent' : 'failed'} to ${alert.phoneNumber}`);
}

/**
 * Replace placeholders in SMS templates
 */
function replacePlaceholders(template: string, data: Record<string, any>): string {
  return template.replace(/\{(\w+)\}/g, (match, key) => {
    return data[key] !== undefined ? String(data[key]) : match;
  });
}

/**
 * Check if current time is within quiet hours
 */
function isQuietHours(): boolean {
  if (!smsConfig.quietHours.enabled) return false;
  
  const now = new Date();
  const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
  
  const { startTime, endTime } = smsConfig.quietHours;
  
  if (startTime <= endTime) {
    return currentTime >= startTime && currentTime <= endTime;
  } else {
    // Quiet hours span midnight
    return currentTime >= startTime || currentTime <= endTime;
  }
}

/**
 * Generate unique SMS ID
 */
function generateSMSId(): string {
  return `sms_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Save SMS history to localStorage
 */
function saveSMSHistory(): void {
  localStorage.setItem('smsHistory', JSON.stringify(smsHistory.slice(0, 100))); // Keep last 100
}

/**
 * Get SMS configuration
 */
export function getSMSConfiguration(): SMSConfiguration {
  return { ...smsConfig };
}

/**
 * Update SMS configuration
 */
export function updateSMSConfiguration(newConfig: Partial<SMSConfiguration>): void {
  smsConfig = { ...smsConfig, ...newConfig };
  localStorage.setItem('smsConfiguration', JSON.stringify(smsConfig));
  console.log('📱 SMS configuration updated');
}

/**
 * Get SMS history
 */
export function getSMSHistory(): SMSAlert[] {
  return [...smsHistory];
}

/**
 * Clear SMS history
 */
export function clearSMSHistory(): void {
  smsHistory = [];
  localStorage.removeItem('smsHistory');
  console.log('📱 SMS history cleared');
}

/**
 * Get SMS statistics
 */
export function getSMSStatistics() {
  const total = smsHistory.length;
  const sent = smsHistory.filter(sms => sms.status === 'sent' || sms.status === 'delivered').length;
  const failed = smsHistory.filter(sms => sms.status === 'failed').length;
  const pending = smsHistory.filter(sms => sms.status === 'pending').length;
  
  const byType = smsHistory.reduce((acc, sms) => {
    acc[sms.alertType] = (acc[sms.alertType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  return {
    total,
    sent,
    failed,
    pending,
    successRate: total > 0 ? Math.round((sent / total) * 100) : 0,
    byType
  };
}

/**
 * Test SMS system with sample alert
 */
export function testSMSSystem(): Promise<SMSAlert[]> {
  return sendSMSAlert('community_update', 'Test Location', {
    message: 'SMS Alert System test - all systems operational!'
  });
}

// Auto-initialize when module loads
if (typeof window !== 'undefined') {
  initializeSMSSystem();
}