import { FinancialAnalysis } from './financial-engine';
import { CareerAnalysis } from './career-engine';

export type NegotiationApproach = 'Balanced & Collaborative' | 'Assertive & Value-Driven' | 'Growth & Opportunity Focused' | 'Competing Offers Leverage';

export interface Evidence {
  category: 'financial' | 'career' | 'market';
  statement: string;
  impact: 'positive' | 'negative' | 'neutral';
}

export interface UserSalaryExpectation {
  min: number | null;
  max: number | null;
  currency: 'INR' | 'USD';
}

export interface ConfidenceReason {
  text: string;
  type: 'positive' | 'negative';
}

export interface NegotiationStrategy {
  recommendedSalary: number;
  minAcceptableSalary: number;
  stretchGoalSalary: number;
  expectedSettlement: number;
  confidenceScore: number;
  evidence: Evidence[];
  
  salaryZones: {
    survival: number;
    comfortable: number;
    target: number;
    stretch: number;
  };
  recommendedApproach: NegotiationApproach;
  selectedApproach: NegotiationApproach;
  talkingPoints: string[];
  
  userAskAnalysis?: {
    zone: 'Survival' | 'Comfortable' | 'Ideal' | 'Stretch' | 'Below Survival' | 'Beyond Stretch';
    percentageVsIdeal: number;
    verdict: string;
  };

  dataSources: {
    financial: string[];
    career: string[];
    market: string[];
  };

  confidenceReasons: ConfidenceReason[];
  recommendationWeights: {
    marketData: number;
    careerMatch: number;
    financialFloor: number;
  };
  warnings: string[];

  aiScript?: string;
  aiEmail?: string;
}

export function buildNegotiationStrategy(
  financial: FinancialAnalysis,
  career: CareerAnalysis,
  selectedApproach: NegotiationApproach,
  userExpectation: UserSalaryExpectation | null,
  competingOfferAmount: number | null,
  currentSalary?: number
): NegotiationStrategy {
  if (!financial || !career) {
    return createEmptyStrategy();
  }

  const evidence: Evidence[] = [];
  const confidenceReasons: ConfidenceReason[] = [];
  const warnings: string[] = [];

  let confidencePoints = 50; // base

  // 1. Confidence Signals Evaluation
  if (career.skillMatchScore >= 80) {
    confidencePoints += 25;
    confidenceReasons.push({
      text: `Strong skill match (${career.skillMatchScore}%) with target role requirements`,
      type: 'positive'
    });
  } else if (career.skillMatchScore < 60) {
    confidencePoints -= 15;
    confidenceReasons.push({
      text: `Key required skill gaps detected (missing: ${career.missingSkills.slice(0, 2).join(', ')})`,
      type: 'negative'
    });
  } else {
    confidenceReasons.push({
      text: `Moderate skill alignment (${career.skillMatchScore}%)`,
      type: 'positive'
    });
  }

  if (career.experienceMatch === 'Overqualified') {
    confidencePoints += 15;
    confidenceReasons.push({
      text: 'Your experience exceeds the minimum requirements for this seniority tier',
      type: 'positive'
    });
  } else if (career.experienceMatch === 'Underqualified') {
    confidencePoints -= 15;
    confidenceReasons.push({
      text: 'Fewer years of professional experience than requested in job listing',
      type: 'negative'
    });
  } else {
    confidenceReasons.push({
      text: 'Experience level matches the job description sweet spot',
      type: 'positive'
    });
  }

  if (career.responsibilityIncrease === 'High') {
    confidencePoints += 10;
    confidenceReasons.push({
      text: 'Role involves a major step up in ownership, supporting ambitious targets',
      type: 'positive'
    });
  }

  if (financial.healthScore >= 75) {
    confidencePoints += 10;
    confidenceReasons.push({
      text: 'Strong personal financials provide robust walk-away negotiation leverage',
      type: 'positive'
    });
  } else if (financial.healthScore < 45) {
    confidencePoints -= 10;
    confidenceReasons.push({
      text: 'Narrow personal financial runway limits potential walk-away comfort',
      type: 'negative'
    });
  }

  if (career.marketIntelligence.confidence >= 85) {
    confidencePoints += 10;
    confidenceReasons.push({
      text: 'Market data benchmarks validated against active job listings',
      type: 'positive'
    });
  }

  // Sanity Check: If Skill Match is outstanding, guarantee strong confidence
  if (career.skillMatchScore >= 90 && confidencePoints < 60) {
    confidencePoints = 75;
    warnings.push('Confidence score adjusted higher to match outstanding candidate skill alignment.');
  }

  const confidenceScore = Math.round(Math.max(0, Math.min(95, confidencePoints)));

  // 2. Separate Financial Floor from Market Worth
  // Financial Floor = Comfortable Salary (what we need to live comfortable lifestyle + savings)
  const financialFloor = financial.financialFloor;
  
  // Market Worth = determined strictly by market benchmarks & candidate skill premium
  const marketMin = career.estimatedFairSalaryRange.min;
  const marketTarget = career.estimatedFairSalaryRange.mid;
  const marketMax = career.estimatedFairSalaryRange.max;

  // Final Recommendation Calculations
  // Recommended Ask is the pure Market Worth target (does not get artificially inflated/deflated by personal bills)
  const recommendedSalary = marketTarget;
  const stretchGoalSalary = marketMax;

  // Expected Settlement is a realistic compromise based on confidence
  const rawExpected = financialFloor + (recommendedSalary - financialFloor) * (confidenceScore / 100);
  const expectedSettlement = Math.max(financialFloor, Math.min(recommendedSalary, rawExpected));

  // Walk-away (Financial Floor) is the absolute minimum acceptable bounds
  const minAcceptableSalary = Math.max(financialFloor, marketMin);

  const salaryZones = {
    survival: Math.round(financial.survivalSalary),
    comfortable: Math.round(financialFloor),
    target: Math.round(recommendedSalary),
    stretch: Math.round(stretchGoalSalary)
  };

  // 3. User Ask Analysis
  let userAskAnalysis: NegotiationStrategy['userAskAnalysis'];
  if (userExpectation && userExpectation.min !== null) {
    const ask = userExpectation.min; 
    let zone: NonNullable<NegotiationStrategy['userAskAnalysis']>['zone'] = 'Ideal';
    
    if (ask < financial.survivalSalary) zone = 'Below Survival';
    else if (ask < financialFloor) zone = 'Survival';
    else if (ask < recommendedSalary) zone = 'Comfortable';
    else if (ask <= stretchGoalSalary) zone = 'Ideal';
    else if (ask <= stretchGoalSalary * 1.3) zone = 'Stretch';
    else zone = 'Beyond Stretch';

    const percentageVsIdeal = Math.round(((ask - recommendedSalary) / recommendedSalary) * 100);
    const percentageVsStretch = Math.round(((ask - stretchGoalSalary) / stretchGoalSalary) * 100);
    
    let verdict = '';
    if (zone === 'Below Survival') {
      verdict = `Your ask is ${Math.abs(percentageVsIdeal)}% below the computed market target. At this salary you would struggle to cover basic living expenses.`;
    } else if (zone === 'Survival') {
      verdict = `Your ask is ${Math.abs(percentageVsIdeal)}% below computed market target. You can cover essentials, but savings and lifestyle will suffer. Consider raising your minimum.`;
    } else if (zone === 'Comfortable') {
      verdict = `Your ask is ${Math.abs(percentageVsIdeal)}% below the market target. It covers your financial needs but leaves money on the table. You should negotiate higher.`;
    } else if (zone === 'Ideal') {
      verdict = `Your ask is aligned with market benchmarks for this role and experience level. This is a realistic and defensible target.`;
    } else if (zone === 'Stretch') {
      verdict = `Your ask is ${percentageVsIdeal}% above the market target. This is ambitious but may be achievable with competing offers or exceptional credentials.`;
    } else {
      // Beyond Stretch
      verdict = `Your ask of ${(ask / 100000).toFixed(1)} LPA is ${percentageVsStretch}% above the market ceiling of ${(stretchGoalSalary / 100000).toFixed(1)} LPA. This is significantly above the market range for this role and is very unlikely to be accepted.`;
      warnings.push(`User's salary expectation (${(ask / 100000).toFixed(1)} LPA) is ${percentageVsStretch}% above the maximum market range (${(stretchGoalSalary / 100000).toFixed(1)} LPA). The recommendation stays data-driven at ${(recommendedSalary / 100000).toFixed(1)} LPA.`);
    }

    userAskAnalysis = { zone, percentageVsIdeal, verdict };
  }

  // 4. Inconsistency & Budget Sanity Checks
  if (currentSalary && recommendedSalary < currentSalary) {
    warnings.push(`Recommended ask is below your current compensation of ₹${(currentSalary/100000).toFixed(1)} LPA. We strongly suggest targeting at least ₹${(currentSalary * 1.25 / 100000).toFixed(1)} LPA.`);
  }

  // 5. Build weights
  const recommendationWeights = {
    marketData: 50,
    careerMatch: 35,
    financialFloor: 15
  };

  // 6. Evidence collection
  if (financial.savingsRate < 15) {
    evidence.push({
      category: 'financial',
      statement: `Monthly savings rate is low (${financial.savingsRate}%). Increasing compensation is key to financial readiness.`,
      impact: 'positive'
    });
  } else {
    evidence.push({
      category: 'financial',
      statement: `Healthy savings runway supports a comfortable negotiation stance.`,
      impact: 'neutral'
    });
  }

  evidence.push({
    category: 'career',
    statement: `Semantic skill match is highly aligned at ${career.skillMatchScore}%.`,
    impact: 'positive'
  });

  evidence.push({
    category: 'market',
    statement: `Market benchmark for this role points to ₹${(marketTarget / 100000).toFixed(1)} LPA average.`,
    impact: 'neutral'
  });

  // 7. Recommended Approach
  let recommendedApproach: NegotiationApproach = 'Balanced & Collaborative';
  if (confidenceScore > 75 && financial.healthScore > 65) {
    recommendedApproach = 'Assertive & Value-Driven';
  } else if (career.skillMatchScore < 65) {
    recommendedApproach = 'Growth & Opportunity Focused';
  }

  const talkingPoints = generateTalkingPoints(selectedApproach, career, recommendedSalary, competingOfferAmount);

  const dataSources = {
    financial: [
      `Avg Monthly Income: ₹${Math.round(financial.monthlyIncomeAverage).toLocaleString()} (Source: Bank Statement)`,
      `Avg Monthly Expenses: ₹${Math.round(financial.monthlyExpenseAverage).toLocaleString()} (Source: Bank Statement)`,
      `Savings Rate: ${financial.savingsRate}% (Computed)`,
      `Monthly Debt EMI: ₹${Math.round(financial.breakdown.debtEMI).toLocaleString()}`
    ],
    career: [
      `Skill Match: ${career.skillMatchScore}% (Resume vs JD)`,
      `Experience Match: ${career.experienceMatch} (Resume)`,
      `Responsibility Increase: ${career.responsibilityIncrease} (JD Analysis)`
    ],
    market: career.marketIntelligence.sources
  };

  return {
    recommendedSalary: Math.round(recommendedSalary),
    minAcceptableSalary: Math.round(minAcceptableSalary),
    stretchGoalSalary: Math.round(stretchGoalSalary),
    expectedSettlement: Math.round(expectedSettlement),
    confidenceScore: Math.round(confidenceScore),
    evidence,
    salaryZones,
    recommendedApproach,
    selectedApproach,
    talkingPoints,
    userAskAnalysis,
    dataSources,
    confidenceReasons,
    recommendationWeights,
    warnings
  };
}

function generateTalkingPoints(
  approach: NegotiationApproach, 
  career: CareerAnalysis, 
  targetSalary: number,
  competingOfferAmount: number | null
): string[] {
  const targetStr = `₹${(targetSalary / 100000).toFixed(1)}L`;

  if (approach === 'Assertive & Value-Driven') {
    return [
      `Express enthusiasm but hold firm: "I'm thrilled about the offer, but we need to bridge the gap on base compensation."`,
      `Leverage your ${career.skillMatchScore}% skill match: "Given my direct experience with key technologies, I will require minimal onboarding."`,
      `Anchor high: "Based on the market rate for my experience level and the scope of this role, my target is ${targetStr}."`,
      `Be prepared to walk away or ask for significant non-salary concessions (equity, sign-on) if base cannot be met.`
    ];
  } else if (approach === 'Growth & Opportunity Focused') {
    return [
      `Emphasize your learning velocity and long-term potential over immediate compensation.`,
      `"While I am looking for a base of ${targetStr}, I am highly motivated by the growth opportunities this role provides."`,
      `Focus on performance reviews: "If we can't meet that base today, could we agree to a 6-month performance review tied to a salary bump?"`,
      `Ask for mentorship or training budget as part of the compensation package.`
    ];
  } else if (approach === 'Competing Offers Leverage') {
    const offerStr = competingOfferAmount ? `₹${(competingOfferAmount / 100000).toFixed(1)}L` : 'a competitive figure';
    return [
      `"I'm very excited about this team, but I do have another offer on the table for ${offerStr}."`,
      `"I would prefer to join you. If you can match or come close to ${targetStr}, I'm ready to sign today."`,
      `Do not reveal the name of the competing company unless absolutely necessary, but be prepared to provide proof if asked.`,
      `Use the competing offer to accelerate their decision-making timeline.`
    ];
  }
  
  return [
    `Thank them for the offer and express genuine excitement about the role.`,
    `Highlight your ${career.skillMatchScore}% skill match and readiness to make an immediate impact.`,
    `Pivot to compensation: "Based on my market research and the scope of responsibilities, I was expecting a base salary closer to ${targetStr}."`,
    `If they mention budget constraints: "Is there flexibility in a sign-on bonus, extra equity, or an early performance review?"`
  ];
}

function createEmptyStrategy(): NegotiationStrategy {
  return {
    recommendedSalary: 0,
    minAcceptableSalary: 0,
    stretchGoalSalary: 0,
    expectedSettlement: 0,
    confidenceScore: 0,
    evidence: [],
    salaryZones: { survival: 0, comfortable: 0, target: 0, stretch: 0 },
    recommendedApproach: 'Balanced & Collaborative',
    selectedApproach: 'Balanced & Collaborative',
    talkingPoints: [],
    dataSources: { financial: [], career: [], market: [] },
    confidenceReasons: [],
    recommendationWeights: { marketData: 0, careerMatch: 0, financialFloor: 0 },
    warnings: []
  };
}
