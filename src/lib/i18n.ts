import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      // Navigation
      home: "Home",
      symptoms: "Report Symptoms",
      waterQuality: "Water Quality",
      alerts: "Alerts",
      dashboard: "Dashboard",
      education: "Education",
      community: "Community",
      
      // Home page
      appName: "Smart Community Health Monitoring",
      tagline: "Saving Lives with Early Detection",
      welcome: "Welcome to Smart Health Monitor",
      getStarted: "Get Started",
      reportNow: "Report Now",
      checkWater: "Check Water",
      viewAlerts: "View Alerts",
      
      // Symptoms
      patientName: "Patient Name",
      age: "Age",
      village: "Village",
      symptomsLabel: "Symptoms",
      diarrhea: "Diarrhea",
      fever: "Fever",
      vomiting: "Vomiting",
      jaundice: "Jaundice",
      submitReport: "Submit Report",
      
      // Water Quality
      pH: "pH Level",
      turbidity: "Turbidity",
      contamination: "Contamination",
      simulateSensor: "Simulate IoT Sensor",
      waterStatus: "Water Status",
      waterSafe: "Safe",
      waterRisky: "Risky",
      waterUnsafe: "Unsafe",
      
      // Health Status
      healthyStatus: "Healthy",
      riskStatus: "Risk",
      outbreakStatus: "Outbreak",
      
      // Diseases
      typhoid: "Typhoid",
      cholera: "Cholera",
      diarrhoea: "Diarrhea",
      noneDisease: "None",
      
      // Alerts
      noAlerts: "No active alerts",
      activeAlert: "Active Alert",
      newCases: "New Cases",
      inText: "in",
      days: "days",
    }
  },
  hi: {
    translation: {
      // Navigation
      home: "होम",
      symptoms: "लक्षण रिपोर्ट करें",
      waterQuality: "पानी की गुणवत्ता",
      alerts: "अलर्ट",
      dashboard: "डैशबोर्ड",
      education: "शिक्षा",
      community: "समुदाय",
      
      // Home page
      appName: "स्मार्ट सामुदायिक स्वास्थ्य निगरानी",
      tagline: "प्रारंभिक पहचान से जीवन बचाना",
      welcome: "स्मार्ट हेल्थ मॉनिटर में आपका स्वागत है",
      getStarted: "शुरू करें",
      reportNow: "अभी रिपोर्ट करें",
      checkWater: "पानी जांचें",
      viewAlerts: "अलर्ट देखें",
      
      // Symptoms
      patientName: "मरीज का नाम",
      age: "उम्र",
      village: "गांव",
      symptomsLabel: "लक्षण",
      diarrhea: "दस्त",
      fever: "बुखार",
      vomiting: "उल्टी",
      jaundice: "पीलिया",
      submitReport: "रिपोर्ट सबमिट करें",
      
      // Water Quality
      pH: "पीएच स्तर",
      turbidity: "गंदलापन",
      contamination: "संदूषण",
      simulateSensor: "IoT सेंसर का अनुकरण करें",
      waterStatus: "पानी की स्थिति",
      waterSafe: "सुरक्षित",
      waterRisky: "जोखिम",
      waterUnsafe: "असुरक्षित",
      
      // Health Status
      healthyStatus: "स्वस्थ",
      riskStatus: "जोखिम",
      outbreakStatus: "प्रकोप",
      
      // Diseases
      typhoid: "टाइफाइड",
      cholera: "हैजा",
      diarrhoea: "दस्त",
      noneDisease: "कोई नहीं",
      
      // Alerts
      noAlerts: "कोई सक्रिय अलर्ट नहीं",
      activeAlert: "सक्रिय अलर्ट",
      newCases: "नए मामले",
      inText: "में",
      days: "दिन",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;