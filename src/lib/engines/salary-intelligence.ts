import { SALARY_DATASET, LOCATION_PREMIUMS, INDUSTRY_PREMIUMS, ExperienceLevel, LocationType } from '../data/salary-dataset';
import { fetchLiveMarketData } from '../services/adzuna-service';

export interface MarketEstimate {
  min: number;
  mid: number;
  max: number;
  confidence: number; // 0-100
  sources: string[];
}

export function parseSalaryRange(salaryStr?: string): { min: number, max: number } | null {
  if (!salaryStr) return null;
  
  // Clean comma formatting (e.g. 28,00,000 -> 2800000)
  const cleanStr = salaryStr.replace(/,/g, '');
  const matches = cleanStr.match(/\d+(\.\d+)?/g);
  
  if (!matches || matches.length === 0) return null;
  
  const rawMin = parseFloat(matches[0]);
  const rawMax = matches.length > 1 ? parseFloat(matches[1]) : rawMin;
  
  // If the numbers extracted are already in absolute rupees (e.g. 2800000), return directly
  if (rawMin >= 100000) {
    return { min: rawMin, max: rawMax };
  }
  
  const isLakhs = /\blpa\b|\blakhs?\b/i.test(salaryStr) || (rawMin > 1 && rawMin < 200);
  const isMillions = /\bmillion\b|\bm\b/i.test(salaryStr);
  
  let min = rawMin;
  let max = rawMax;
  
  if (isLakhs) {
    min = rawMin * 100000;
    max = rawMax * 100000;
  } else if (isMillions) {
    min = rawMin * 1000000;
    max = rawMax * 1000000;
  } else if (min < 1000) {
    // Fallback: If numbers are small, assume they mean LPA (e.g., 28 to 38)
    min = min * 100000;
    max = max * 100000;
  }
  
  return { min, max };
}

export async function getMarketEstimate(
  title: string,
  experienceYears: number,
  location?: string,
  industry?: string,
  offeredSalaryRange?: string,
  currentSalary?: number
): Promise<MarketEstimate> {
  let finalMin = 0;
  let finalMid = 0;
  let finalMax = 0;
  let confidence = 70;
  const sources: string[] = [];

  // 1. Try to parse JD offered salary range first (Highest Priority Ground Truth)
  const offered = parseSalaryRange(offeredSalaryRange);
  if (offered) {
    finalMin = offered.min;
    finalMax = offered.max;
    finalMid = (offered.min + offered.max) / 2;
    confidence = 90;
    sources.push(`Job Description Advertised Range (${(offered.min/100000).toFixed(0)}-${(offered.max/100000).toFixed(0)} LPA)`);
  } else {
    // 2. Local Dataset Matching
    let expLevel: ExperienceLevel = 'Entry';
    if (experienceYears >= 8) expLevel = 'Lead';
    else if (experienceYears >= 5) expLevel = 'Senior';
    else if (experienceYears >= 2) expLevel = 'Mid';

    const normalizedTitle = title.toLowerCase().trim();
    let localMatch = SALARY_DATASET.find(entry => 
      entry.experienceLevel === expLevel &&
      (entry.title.toLowerCase() === normalizedTitle || 
       entry.aliases.some(alias => normalizedTitle.includes(alias) || alias.includes(normalizedTitle)))
    );

    if (!localMatch) {
      localMatch = SALARY_DATASET.find(e => e.experienceLevel === expLevel) || SALARY_DATASET[1];
    }

    let localMin = localMatch.salary.min;
    let localMid = localMatch.salary.median;
    let localMax = localMatch.salary.max;

    // Apply location/industry premiums
    const matchedLocation = Object.keys(LOCATION_PREMIUMS).find(loc => 
      location && location.toLowerCase().includes(loc.toLowerCase())
    ) as LocationType | undefined;
    const locPremium = matchedLocation ? LOCATION_PREMIUMS[matchedLocation] : 1.0;
    
    const matchedIndustry = Object.keys(INDUSTRY_PREMIUMS).find(ind => 
      industry && industry.toLowerCase().includes(ind.toLowerCase())
    ) as keyof typeof INDUSTRY_PREMIUMS | undefined;
    const indPremium = matchedIndustry ? INDUSTRY_PREMIUMS[matchedIndustry] : 1.0;

    localMin *= (locPremium * indPremium);
    localMid *= (locPremium * indPremium);
    localMax *= (locPremium * indPremium);

    finalMin = localMin;
    finalMid = localMid;
    finalMax = localMax;
    sources.push(`Local Dataset (${localMatch.title}, ${expLevel})`);
  }

  // 3. Adzuna API Enrichment (Validate / Adjust limits)
  const liveAverage = await fetchLiveMarketData(title);
  if (liveAverage && liveAverage > 100000) {
    if (offered) {
      // If we already have the JD range, just validate it against live data
      const diffPercent = Math.abs(liveAverage - finalMid) / finalMid;
      if (diffPercent < 0.25) {
        confidence = Math.min(100, confidence + 10);
        sources.push('Adzuna Live API Validation (High Alignment)');
      } else {
        sources.push('Adzuna Live API Validation (Deviated)');
      }
    } else {
      // Blend 60% local and 40% live
      const oldMid = finalMid;
      finalMid = (finalMid * 0.6) + (liveAverage * 0.4);
      
      const ratio = finalMid / oldMid;
      finalMin *= ratio;
      finalMax *= ratio;
      confidence = Math.min(100, confidence + 15);
      sources.push('Adzuna Live API Enrichment');
    }
  }

  // 4. Sanity check against candidate's current compensation
  if (currentSalary && currentSalary > 100000) {
    const minHikeFactor = 1.15; // Expect at least a 15% hike when transitioning roles
    const desiredFloor = currentSalary * minHikeFactor;
    
    if (finalMid < desiredFloor) {
      // Bumps target to be realistic relative to current salary
      const hikePremium = currentSalary * 1.30; // standard 30% hike target
      finalMid = hikePremium;
      finalMin = Math.max(finalMin, currentSalary * minHikeFactor);
      finalMax = Math.max(finalMax, currentSalary * 1.50); // Bumps stretch cap
      
      sources.push(`Adjusted for Candidate's Current Compensation (₹${(currentSalary/100000).toFixed(1)} LPA)`);
    }
  }

  return {
    min: Math.round(finalMin),
    mid: Math.round(finalMid),
    max: Math.round(finalMax),
    confidence: Math.min(100, confidence),
    sources
  };
}
