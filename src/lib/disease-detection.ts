// Disease detection logic using the uploaded CSV dataset

export interface WaterQualityData {
  pH: number;
  turbidity: number;
  monsoon: boolean;
  bacteriaPresent: boolean;
  temperature: number;
}

export interface DiseaseData extends WaterQualityData {
  disease: 'Typhoid' | 'Cholera' | 'Diarrhoea' | 'None';
}

export interface PredictionResult {
  disease: string;
  confidence: number;
  riskLevel: 'safe' | 'risky' | 'unsafe';
  factors: string[];
}

let datasetCache: DiseaseData[] | null = null;

// Load and parse the CSV dataset
export async function loadDiseaseDataset(): Promise<DiseaseData[]> {
  if (datasetCache) return datasetCache;
  
  try {
    const response = await fetch('/data/diseases_data.csv');
    const csvText = await response.text();
    
    const lines = csvText.trim().split('\n');
    const headers = lines[0].split(',');
    
    const data: DiseaseData[] = [];
    
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',');
      
      data.push({
        pH: parseFloat(values[0]),
        turbidity: parseInt(values[1]),
        monsoon: values[2] === 'Yes',
        bacteriaPresent: values[3] === 'Yes',
        temperature: parseInt(values[4]),
        disease: values[5] as DiseaseData['disease']
      });
    }
    
    datasetCache = data;
    return data;
  } catch (error) {
    console.error('Error loading disease dataset:', error);
    return [];
  }
}

// Rule-based disease prediction with ML-style classification
export async function predictDisease(waterData: WaterQualityData): Promise<PredictionResult> {
  const dataset = await loadDiseaseDataset();
  
  if (dataset.length === 0) {
    return {
      disease: 'Unknown',
      confidence: 0,
      riskLevel: 'unsafe',
      factors: ['Dataset not available']
    };
  }
  
  // Find similar cases in the dataset using weighted similarity
  const similarities = dataset.map(record => {
    let score = 0;
    let factors = [];
    
    // pH similarity (weight: 0.3)
    const pHDiff = Math.abs(record.pH - waterData.pH);
    const pHScore = Math.max(0, 1 - (pHDiff / 2)); // Normalize by pH range
    score += pHScore * 0.3;
    
    if (pHDiff < 0.5) factors.push(`pH level match (${waterData.pH})`);
    
    // Turbidity similarity (weight: 0.25)
    const turbidityDiff = Math.abs(record.turbidity - waterData.turbidity);
    const turbidityScore = Math.max(0, 1 - (turbidityDiff / 50)); // Normalize by turbidity range
    score += turbidityScore * 0.25;
    
    if (turbidityDiff < 10) factors.push(`Turbidity level match (${waterData.turbidity})`);
    
    // Monsoon exact match (weight: 0.2)
    if (record.monsoon === waterData.monsoon) {
      score += 0.2;
      factors.push(`Monsoon season ${waterData.monsoon ? 'active' : 'inactive'}`);
    }
    
    // Bacteria presence exact match (weight: 0.15)
    if (record.bacteriaPresent === waterData.bacteriaPresent) {
      score += 0.15;
      if (waterData.bacteriaPresent) factors.push('Bacteria detected');
    }
    
    // Temperature similarity (weight: 0.1)
    const tempDiff = Math.abs(record.temperature - waterData.temperature);
    const tempScore = Math.max(0, 1 - (tempDiff / 10));
    score += tempScore * 0.1;
    
    return { record, score, factors };
  });
  
  // Sort by similarity score
  similarities.sort((a, b) => b.score - a.score);
  
  // Get top 10 most similar cases
  const topMatches = similarities.slice(0, 10);
  
  // Count disease occurrences in top matches
  const diseaseCounts: Record<string, number> = {};
  const allFactors: string[] = [];
  
  topMatches.forEach(({ record, factors }) => {
    diseaseCounts[record.disease] = (diseaseCounts[record.disease] || 0) + 1;
    allFactors.push(...factors);
  });
  
  // Find most likely disease
  const mostLikelyDisease = Object.entries(diseaseCounts)
    .sort((a, b) => b[1] - a[1])[0];
  
  const confidence = mostLikelyDisease ? mostLikelyDisease[1] / topMatches.length : 0;
  const disease = mostLikelyDisease ? mostLikelyDisease[0] : 'None';
  
  // Determine risk level based on disease and water conditions
  let riskLevel: 'safe' | 'risky' | 'unsafe' = 'safe';
  
  if (disease !== 'None') {
    if (waterData.bacteriaPresent && (waterData.turbidity > 50 || waterData.pH < 6.5 || waterData.pH > 8.5)) {
      riskLevel = 'unsafe';
    } else if (waterData.bacteriaPresent || waterData.turbidity > 30) {
      riskLevel = 'risky';
    }
  } else if (waterData.bacteriaPresent || waterData.turbidity > 40) {
    riskLevel = 'risky';
  }
  
  // Get unique factors
  const uniqueFactors = [...new Set(allFactors)].slice(0, 5);
  
  return {
    disease,
    confidence: Math.round(confidence * 100) / 100,
    riskLevel,
    factors: uniqueFactors
  };
}

// Generate realistic water quality readings
export function generateMockWaterData(): WaterQualityData {
  const scenarios = [
    // Safe water
    { pH: 7.0 + (Math.random() - 0.5) * 0.6, turbidity: 5 + Math.random() * 15, bacteria: false },
    // Risky water  
    { pH: 6.8 + (Math.random() - 0.5) * 0.8, turbidity: 25 + Math.random() * 20, bacteria: Math.random() > 0.7 },
    // Unsafe water
    { pH: 6.5 + (Math.random() - 0.5) * 1.5, turbidity: 45 + Math.random() * 30, bacteria: Math.random() > 0.3 }
  ];
  
  const scenario = scenarios[Math.floor(Math.random() * scenarios.length)];
  const isMonsoon = Math.random() > 0.6; // 40% chance of monsoon
  
  return {
    pH: Math.round(scenario.pH * 10) / 10,
    turbidity: Math.round(scenario.turbidity),
    monsoon: isMonsoon,
    bacteriaPresent: scenario.bacteria,
    temperature: Math.round(20 + Math.random() * 15) // 20-35°C
  };
}