import { Transaction } from '../parsers/csv-parser';

export interface FinancialAnalysis {
  healthScore: number; // 0-95
  monthlyIncomeAverage: number;
  monthlyExpenseAverage: number;
  savingsRate: number; // percentage
  breakdown: {
    essential: number;
    discretionary: number;
    subscriptions: number;
    debtEMI: number;
  };
  survivalSalary: number;
  comfortableSalary: number;
  financialFloor: number;
  insights: string[];
}

export function analyzeFinancials(transactions: Transaction[]): FinancialAnalysis {
  if (!transactions || transactions.length === 0) {
    return createEmptyAnalysis();
  }

  let totalIncome = 0;
  let totalExpense = 0;
  
  let essential = 0;
  let discretionary = 0;
  let subscriptions = 0;
  let debtEMI = 0;

  // We assume transactions span a specific period. For simplicity, let's assume 3 months of data.
  const monthsOfData = 3; 

  const debtKeywords = ['loan', 'emi', 'debt', 'mortgage'];
  const essentialKeywords = ['rent', 'electricity', 'water', 'groceries', 'medical', 'pharmacy', 'insurance'];
  const subKeywords = ['netflix', 'spotify', 'amazon', 'prime', 'hotstar', 'gym', 'club'];

  transactions.forEach(t => {
    if (t.type === 'credit') {
      totalIncome += t.amount;
    } else {
      totalExpense += t.amount;
      
      const desc = t.description.toLowerCase();
      
      if (debtKeywords.some(kw => desc.includes(kw))) {
        debtEMI += t.amount;
      } else if (subKeywords.some(kw => desc.includes(kw))) {
        subscriptions += t.amount;
      } else if (essentialKeywords.some(kw => desc.includes(kw))) {
        essential += t.amount;
      } else {
        discretionary += t.amount;
      }
    }
  });

  const monthlyIncomeAverage = totalIncome / monthsOfData;
  const monthlyExpenseAverage = totalExpense / monthsOfData;
  const monthlyEssential = essential / monthsOfData;
  const monthlyDiscretionary = discretionary / monthsOfData;
  const monthlySubscriptions = subscriptions / monthsOfData;
  const monthlyDebtEMI = debtEMI / monthsOfData;

  const savingsRate = monthlyIncomeAverage > 0 
    ? ((monthlyIncomeAverage - monthlyExpenseAverage) / monthlyIncomeAverage) * 100 
    : 0;

  // Salary Thresholds
  // Survival: Just cover essentials + debt + subscriptions + 10% buffer
  const survivalMonthly = monthlyEssential + monthlyDebtEMI + monthlySubscriptions;
  const survivalSalary = (survivalMonthly * 1.1) * 12;

  // Comfortable: Current lifestyle (all expenses) + 20% savings buffer
  const comfortableMonthly = monthlyExpenseAverage / (1 - 0.20);
  const comfortableSalary = comfortableMonthly * 12;

  // Financial Floor (Minimum acceptable salary based on financials)
  const financialFloor = comfortableSalary;

  // Weighted Health Score (0-95 max to maintain credibility)
  // 1. Savings rate (max 35 pts) - 20%+ is optimal
  const savingsScore = Math.max(0, Math.min(35, (savingsRate / 20) * 35));
  
  // 2. Essential ratio (max 35 pts) - lower essentials is better. Essentials / Income <= 40% is optimal.
  const essentialRatio = monthlyIncomeAverage > 0 ? (monthlyEssential / monthlyIncomeAverage) * 100 : 100;
  const essentialScore = Math.max(0, 35 - ((Math.max(40, essentialRatio) - 40) * 1.0));

  // 3. Debt ratio (max 15 pts) - Debt EMI / Income. 0% is optimal. Deduct for high debt.
  const debtRatio = monthlyIncomeAverage > 0 ? (monthlyDebtEMI / monthlyIncomeAverage) * 100 : 0;
  const debtScore = Math.max(0, 15 - (debtRatio * 1.2)); // Complete penalty at > 12.5% debt ratio

  // 4. Emergency reserve / Cash buffer (max 10 pts)
  // Let's assume final transaction balance represents current reserves.
  const finalBalance = transactions.length > 0 ? transactions[transactions.length - 1].amount : 0;
  const coverageMonths = monthlyExpenseAverage > 0 ? finalBalance / monthlyExpenseAverage : 0;
  const reserveScore = Math.max(0, Math.min(10, (coverageMonths / 3) * 10)); // 3 months is optimal

  // Base score 5 points.
  const rawHealth = 5 + savingsScore + essentialScore + debtScore + reserveScore;
  const healthScore = Math.round(Math.max(0, Math.min(95, rawHealth)));

  // Generate Insights
  const insights: string[] = [];
  if (savingsRate < 10) {
    insights.push(`Your savings rate is low (${savingsRate.toFixed(1)}%). Focus on negotiating a higher base salary to build an emergency fund.`);
  } else if (savingsRate >= 20) {
    insights.push(`Excellent savings rate (${savingsRate.toFixed(1)}%). You have good financial discipline.`);
  }

  if (debtRatio > 10) {
    insights.push(`Significant debt obligations detected (₹${Math.round(monthlyDebtEMI).toLocaleString()}/mo). Focus on matching this in base salary calculations.`);
  }

  if (essentialRatio > 60) {
    insights.push(`A large portion of your income goes to essential expenses. The new salary must be at least ₹${Math.round(survivalSalary/100000)}LPA to cover basics safely.`);
  }

  return {
    healthScore,
    monthlyIncomeAverage: Math.round(monthlyIncomeAverage),
    monthlyExpenseAverage: Math.round(monthlyExpenseAverage),
    savingsRate: Math.round(savingsRate * 10) / 10,
    breakdown: {
      essential: Math.round(monthlyEssential),
      discretionary: Math.round(monthlyDiscretionary),
      subscriptions: Math.round(monthlySubscriptions),
      debtEMI: Math.round(monthlyDebtEMI)
    },
    survivalSalary: Math.round(survivalSalary),
    comfortableSalary: Math.round(comfortableSalary),
    financialFloor: Math.round(financialFloor),
    insights
  };
}

function createEmptyAnalysis(): FinancialAnalysis {
  return {
    healthScore: 0,
    monthlyIncomeAverage: 0,
    monthlyExpenseAverage: 0,
    savingsRate: 0,
    breakdown: { essential: 0, discretionary: 0, subscriptions: 0, debtEMI: 0 },
    survivalSalary: 0,
    comfortableSalary: 0,
    financialFloor: 0,
    insights: []
  };
}
