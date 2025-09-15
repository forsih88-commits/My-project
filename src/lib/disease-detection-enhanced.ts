// Enhanced Disease Detection System with CSV parsing and ML-style classification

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
  classification: {
    method: 'rule-based' | 'similarity-based' | 'ml-ensemble';
    accuracy: number;
    dataPoints: number;
  };
}

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
  warnings: string[];
}

// Dataset cache and metadata
let datasetCache: DiseaseData[] | null = null;
let datasetMetadata: {
  totalRecords: number;
  diseaseDistribution: Record<string, number>;
  featureRanges: Record<string, { min: number; max: number; mean: number }>;
  lastLoaded: number;
} | null = null;

// Input validation ranges
const VALIDATION_RANGES = {
  pH: { min: 0, max: 14, optimal: { min: 6.5, max: 8.5 } },
  turbidity: { min: 0, max: 1000, safe: { max: 5 }, risky: { max: 50 } },
  temperature: { min: -10, max: 60, normal: { min: 15, max: 35 } }
};

/**
 * Enhanced CSV parser with error handling and data validation
 */
export async function loadAndParseDataset(): Promise<{
  data: DiseaseData[];
  metadata: typeof datasetMetadata;
  errors: string[];
}> {
  const errors: string[] = [];
  
  try {
    const response = await fetch('/data/diseases_data.csv');
    if (!response.ok) {
      throw new Error(`Failed to fetch dataset: ${response.status}`);
    }
    
    const csvText = await response.text();
    const lines = csvText.trim().split('\n');
    
    if (lines.length < 2) {
      throw new Error('Dataset appears to be empty or malformed');
    }
    
    const headers = lines[0].split(',').map(h => h.trim());
    const expectedHeaders = ['pH', 'Turbidity', 'Monsoon', 'Bacteria_Present', 'Temperature', 'Disease'];
    
    // Validate headers
    const missingHeaders = expectedHeaders.filter(h => !headers.includes(h));
    if (missingHeaders.length > 0) {
      errors.push(`Missing required columns: ${missingHeaders.join(', ')}`);
    }
    
    const data: DiseaseData[] = [];
    const diseaseDistribution: Record<string, number> = {};
    const featureStats: Record<string, number[]> = {
      pH: [],
      turbidity: [],
      temperature: []
    };
    
    // Parse data rows
    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      
      if (values.length !== headers.length) {
        errors.push(`Row ${i + 1}: Column count mismatch (expected ${headers.length}, got ${values.length})`);
        continue;
      }
      
      try {
        // Parse and validate each field
        const pH = parseFloat(values[0]);
        const turbidity = parseInt(values[1]);
        const monsoon = values[2].toLowerCase() === 'yes';
        const bacteriaPresent = values[3].toLowerCase() === 'yes';
        const temperature = parseInt(values[4]);
        const disease = values[5] as DiseaseData['disease'];
        
        // Validate data types and ranges
        const validation = validateWaterQualityData({ pH, turbidity, monsoon, bacteriaPresent, temperature });
        if (!validation.isValid) {
          errors.push(`Row ${i + 1}: ${validation.errors.join(', ')}`);
          continue;
        }
        
        // Valid record
        const record: DiseaseData = { pH, turbidity, monsoon, bacteriaPresent, temperature, disease };
        data.push(record);
        
        // Update statistics
        diseaseDistribution[disease] = (diseaseDistribution[disease] || 0) + 1;
        featureStats.pH.push(pH);
        featureStats.turbidity.push(turbidity);
        featureStats.temperature.push(temperature);
        
      } catch (parseError) {
        errors.push(`Row ${i + 1}: Parsing error - ${parseError}`);
      }
    }
    
    // Calculate feature ranges and statistics
    const featureRanges: Record<string, { min: number; max: number; mean: number }> = {};
    Object.entries(featureStats).forEach(([feature, values]) => {
      if (values.length > 0) {
        featureRanges[feature] = {
          min: Math.min(...values),
          max: Math.max(...values),
          mean: values.reduce((a, b) => a + b, 0) / values.length
        };
      }
    });
    
    // Create metadata
    const metadata = {
      totalRecords: data.length,
      diseaseDistribution,
      featureRanges,
      lastLoaded: Date.now()
    };
    
    // Cache results
    datasetCache = data;
    datasetMetadata = metadata;
    
    return { data, metadata, errors };
    
  } catch (error) {
    const errorMsg = error instanceof Error ? error.message : 'Unknown error loading dataset';
    errors.push(errorMsg);
    return { data: [], metadata: null, errors };
  }
}

/**
 * Validate water quality input data
 */
export function validateWaterQualityData(data: WaterQualityData): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  // pH validation
  if (isNaN(data.pH) || data.pH < VALIDATION_RANGES.pH.min || data.pH > VALIDATION_RANGES.pH.max) {
    errors.push(`pH must be between ${VALIDATION_RANGES.pH.min} and ${VALIDATION_RANGES.pH.max}`);
  } else if (data.pH < VALIDATION_RANGES.pH.optimal.min || data.pH > VALIDATION_RANGES.pH.optimal.max) {
    warnings.push(`pH ${data.pH} is outside optimal drinking water range (6.5-8.5)`);
  }
  
  // Turbidity validation
  if (isNaN(data.turbidity) || data.turbidity < VALIDATION_RANGES.turbidity.min) {
    errors.push(`Turbidity must be a non-negative number`);
  } else if (data.turbidity > VALIDATION_RANGES.turbidity.risky.max) {
    warnings.push(`High turbidity (${data.turbidity} NTU) indicates potential contamination`);
  }
  
  // Temperature validation
  if (isNaN(data.temperature) || data.temperature < VALIDATION_RANGES.temperature.min || data.temperature > VALIDATION_RANGES.temperature.max) {
    errors.push(`Temperature must be between ${VALIDATION_RANGES.temperature.min}°C and ${VALIDATION_RANGES.temperature.max}°C`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    warnings
  };
}

/**
 * Enhanced disease prediction using multiple classification methods
 */
export async function predictDiseaseEnhanced(waterData: WaterQualityData): Promise<PredictionResult> {
  // Validate input data
  const validation = validateWaterQualityData(waterData);
  if (!validation.isValid) {
    return {
      disease: 'Unknown',
      confidence: 0,
      riskLevel: 'unsafe',
      factors: validation.errors,
      classification: {
        method: 'rule-based',
        accuracy: 0,
        dataPoints: 0
      }
    };
  }
  
  // Load dataset if not cached
  if (!datasetCache) {
    const { data, errors } = await loadAndParseDataset();
    if (errors.length > 0 && data.length === 0) {
      return {
        disease: 'Unknown',
        confidence: 0,
        riskLevel: 'unsafe',
        factors: ['Dataset loading failed'],
        classification: {
          method: 'rule-based',
          accuracy: 0,
          dataPoints: 0
        }
      };
    }
  }
  
  // Apply multiple classification methods
  const ruleBasedResult = applyRuleBasedClassification(waterData);
  const similarityResult = applySimilarityBasedClassification(waterData, datasetCache!);
  const ensembleResult = combineClassificationResults(ruleBasedResult, similarityResult);
  
  return ensembleResult;
}

/**
 * Rule-based classification using domain knowledge
 */
function applyRuleBasedClassification(data: WaterQualityData): Partial<PredictionResult> {
  const factors: string[] = [];
  let disease = 'None';
  let confidence = 0.6; // Base confidence for rule-based
  
  // Rule-based disease detection logic
  if (data.bacteriaPresent) {
    factors.push('Bacteria detected in water');
    
    if (data.pH > 8.0 && data.turbidity > 50 && data.monsoon && data.temperature > 30) {
      disease = 'Cholera';
      confidence = 0.85;
      factors.push('High pH, high turbidity, monsoon season, warm temperature');
    } else if (data.pH >= 7.0 && data.pH <= 7.6 && data.turbidity > 40 && data.monsoon) {
      disease = 'Typhoid';
      confidence = 0.80;
      factors.push('Neutral pH, moderate turbidity, monsoon conditions');
    } else if (data.pH < 7.0 && data.turbidity > 25) {
      disease = 'Diarrhoea';
      confidence = 0.75;
      factors.push('Acidic pH, elevated turbidity');
    } else {
      disease = 'Diarrhoea'; // Default for bacteria present
      confidence = 0.65;
      factors.push('General bacterial contamination');
    }
  } else {
    // No bacteria detected
    if (data.pH < 6.5 || data.pH > 8.5 || data.turbidity > 30) {
      disease = 'None';
      confidence = 0.70;
      factors.push('Poor water quality but no bacteria detected');
    } else {
      disease = 'None';
      confidence = 0.90;
      factors.push('Good water quality parameters');
    }
  }
  
  return { disease, confidence, factors };
}

/**
 * Similarity-based classification using k-nearest neighbors approach
 */
function applySimilarityBasedClassification(data: WaterQualityData, dataset: DiseaseData[]): Partial<PredictionResult> {
  const k = Math.min(15, Math.floor(dataset.length * 0.1)); // Use 10% of data or 15, whichever is smaller
  
  // Calculate weighted similarities
  const similarities = dataset.map(record => {
    let score = 0;
    const factors: string[] = [];
    
    // pH similarity (weight: 0.25)
    const pHDiff = Math.abs(record.pH - data.pH);
    const pHScore = Math.max(0, 1 - (pHDiff / 3)); // Normalize by reasonable pH range
    score += pHScore * 0.25;
    if (pHDiff < 0.3) factors.push(`pH similarity (${data.pH.toFixed(1)})`);
    
    // Turbidity similarity (weight: 0.25)
    const turbidityDiff = Math.abs(record.turbidity - data.turbidity);
    const turbidityScore = Math.max(0, 1 - (turbidityDiff / 100));
    score += turbidityScore * 0.25;
    if (turbidityDiff < 15) factors.push(`Turbidity match (${data.turbidity})`);
    
    // Exact matches get higher weights
    if (record.monsoon === data.monsoon) {
      score += 0.2;
      factors.push(`Monsoon season ${data.monsoon ? 'active' : 'inactive'}`);
    }
    
    if (record.bacteriaPresent === data.bacteriaPresent) {
      score += 0.2;
      if (data.bacteriaPresent) factors.push('Bacteria presence confirmed');
    }
    
    // Temperature similarity (weight: 0.1)
    const tempDiff = Math.abs(record.temperature - data.temperature);
    const tempScore = Math.max(0, 1 - (tempDiff / 20));
    score += tempScore * 0.1;
    if (tempDiff < 5) factors.push(`Temperature range (${data.temperature}°C)`);
    
    return { record, score, factors };
  });
  
  // Get top k similar records
  similarities.sort((a, b) => b.score - a.score);
  const topMatches = similarities.slice(0, k);
  
  // Vote for disease type (weighted by similarity)
  const diseaseVotes: Record<string, number> = {};
  const allFactors: string[] = [];
  let totalWeight = 0;
  
  topMatches.forEach(({ record, score, factors }) => {
    diseaseVotes[record.disease] = (diseaseVotes[record.disease] || 0) + score;
    totalWeight += score;
    allFactors.push(...factors);
  });
  
  // Find winning disease
  const winner = Object.entries(diseaseVotes)
    .sort((a, b) => b[1] - a[1])[0];
  
  const disease = winner ? winner[0] : 'None';
  const confidence = winner ? (winner[1] / totalWeight) : 0;
  const uniqueFactors = [...new Set(allFactors)].slice(0, 4);
  
  return { disease, confidence, factors: uniqueFactors };
}

/**
 * Combine multiple classification results using ensemble method
 */
function combineClassificationResults(
  ruleBasedResult: Partial<PredictionResult>,
  similarityResult: Partial<PredictionResult>
): PredictionResult {
  
  // Weighted ensemble (rules: 40%, similarity: 60%)
  const ruleWeight = 0.4;
  const similarityWeight = 0.6;
  
  let finalDisease = 'None';
  let finalConfidence = 0;
  
  if (ruleBasedResult.disease === similarityResult.disease) {
    // Both methods agree
    finalDisease = ruleBasedResult.disease!;
    finalConfidence = (ruleBasedResult.confidence! * ruleWeight) + (similarityResult.confidence! * similarityWeight);
  } else {
    // Methods disagree, use confidence to decide
    if (ruleBasedResult.confidence! * ruleWeight > similarityResult.confidence! * similarityWeight) {
      finalDisease = ruleBasedResult.disease!;
      finalConfidence = ruleBasedResult.confidence! * 0.8; // Reduce confidence due to disagreement
    } else {
      finalDisease = similarityResult.disease!;
      finalConfidence = similarityResult.confidence! * 0.8;
    }
  }
  
  // Determine risk level
  const riskLevel: 'safe' | 'risky' | 'unsafe' = 
    finalDisease === 'None' ? 'safe' :
    finalDisease === 'Diarrhoea' ? 'risky' :
    'unsafe'; // Typhoid or Cholera
  
  // Combine factors
  const allFactors = [
    ...(ruleBasedResult.factors || []),
    ...(similarityResult.factors || [])
  ];
  const uniqueFactors = [...new Set(allFactors)].slice(0, 5);
  
  return {
    disease: finalDisease,
    confidence: Math.round(finalConfidence * 100) / 100,
    riskLevel,
    factors: uniqueFactors,
    classification: {
      method: 'ml-ensemble',
      accuracy: finalConfidence,
      dataPoints: datasetCache?.length || 0
    }
  };
}

/**
 * Generate realistic test data for simulation
 */
export function generateMockWaterData(): WaterQualityData {
  const scenarios = [
    // Safe water (70% chance)
    { 
      pH: 7.0 + (Math.random() - 0.5) * 1.0, 
      turbidity: 2 + Math.random() * 8, 
      bacteria: false,
      temp: 20 + Math.random() * 10
    },
    // Risky water (20% chance)
    { 
      pH: 6.8 + (Math.random() - 0.5) * 1.2, 
      turbidity: 20 + Math.random() * 25, 
      bacteria: Math.random() > 0.6,
      temp: 25 + Math.random() * 8
    },
    // Unsafe water (10% chance)
    { 
      pH: 6.5 + (Math.random() - 0.5) * 2.0, 
      turbidity: 40 + Math.random() * 40, 
      bacteria: Math.random() > 0.2,
      temp: 28 + Math.random() * 7
    }
  ];
  
  const weights = [0.7, 0.2, 0.1];
  const rand = Math.random();
  let cumulativeWeight = 0;
  let selectedScenario = scenarios[0];
  
  for (let i = 0; i < weights.length; i++) {
    cumulativeWeight += weights[i];
    if (rand <= cumulativeWeight) {
      selectedScenario = scenarios[i];
      break;
    }
  }
  
  const isMonsoon = Math.random() > 0.65; // 35% chance of monsoon
  
  return {
    pH: Math.round(selectedScenario.pH * 10) / 10,
    turbidity: Math.round(selectedScenario.turbidity),
    monsoon: isMonsoon,
    bacteriaPresent: selectedScenario.bacteria,
    temperature: Math.round(selectedScenario.temp)
  };
}

/**
 * Get dataset statistics for analytics
 */
export function getDatasetStatistics(): typeof datasetMetadata {
  return datasetMetadata;
}

/**
 * Real-time data ingestion support (for future expansion)
 */
export interface RealTimeDataSource {
  id: string;
  name: string;
  type: 'iot-sensor' | 'manual-input' | 'api-feed';
  lastUpdate: number;
  status: 'active' | 'inactive' | 'error';
}

export function registerDataSource(source: RealTimeDataSource): void {
  // Placeholder for future real-time data ingestion
  console.log(`Registered data source: ${source.name} (${source.type})`);
}

export function ingestRealTimeData(sourceId: string, data: WaterQualityData): Promise<PredictionResult> {
  // Placeholder for real-time data processing
  return predictDiseaseEnhanced(data);
}