export type ExperienceLevel = 'Entry' | 'Mid' | 'Senior' | 'Lead' | 'Executive';
export type LocationType = 'Bangalore' | 'Mumbai' | 'Hyderabad' | 'Delhi NCR' | 'Pune' | 'Chennai' | 'Remote' | 'Other';
export type IndustryType = 'Product' | 'IT Services' | 'Startup' | 'MNC' | 'General';

export interface SalaryEntry {
  title: string;
  aliases: string[];
  experienceLevel: ExperienceLevel;
  experienceRange: [number, number]; // [min_years, max_years]
  salary: {
    min: number; // LPA
    median: number;
    max: number;
  };
}

export const SALARY_DATASET: SalaryEntry[] = [
  // Software Engineer - Entry
  {
    title: 'Software Engineer',
    aliases: ['sde', 'sde 1', 'software developer', 'backend engineer', 'frontend engineer', 'full stack engineer', 'programmer'],
    experienceLevel: 'Entry',
    experienceRange: [0, 2],
    salary: { min: 400000, median: 800000, max: 1500000 }
  },
  // Software Engineer - Mid
  {
    title: 'Software Engineer',
    aliases: ['sde', 'sde 2', 'software developer', 'backend engineer', 'frontend engineer', 'full stack engineer'],
    experienceLevel: 'Mid',
    experienceRange: [2, 5],
    salary: { min: 800000, median: 1600000, max: 3000000 }
  },
  // Software Engineer - Senior
  {
    title: 'Senior Software Engineer',
    aliases: ['sde 3', 'sse', 'senior developer', 'senior backend engineer', 'senior full stack engineer'],
    experienceLevel: 'Senior',
    experienceRange: [5, 8],
    salary: { min: 1800000, median: 2800000, max: 5000000 }
  },
  // Software Engineer - Lead
  {
    title: 'Lead Software Engineer',
    aliases: ['tech lead', 'staff engineer', 'principal engineer', 'engineering manager'],
    experienceLevel: 'Lead',
    experienceRange: [8, 12],
    salary: { min: 3000000, median: 4500000, max: 8000000 }
  },
  // Data Scientist - Entry
  {
    title: 'Data Scientist',
    aliases: ['machine learning engineer', 'ml engineer', 'data analyst', 'ai engineer'],
    experienceLevel: 'Entry',
    experienceRange: [0, 2],
    salary: { min: 500000, median: 900000, max: 1600000 }
  },
  // Data Scientist - Mid
  {
    title: 'Data Scientist',
    aliases: ['machine learning engineer', 'ml engineer', 'ai engineer'],
    experienceLevel: 'Mid',
    experienceRange: [2, 5],
    salary: { min: 1000000, median: 1800000, max: 3500000 }
  },
  // Data Scientist - Senior
  {
    title: 'Senior Data Scientist',
    aliases: ['senior machine learning engineer', 'senior ml engineer', 'lead data scientist'],
    experienceLevel: 'Senior',
    experienceRange: [5, 8],
    salary: { min: 2000000, median: 3200000, max: 5500000 }
  },
  // Product Manager - Entry
  {
    title: 'Product Manager',
    aliases: ['pm', 'associate product manager', 'apm'],
    experienceLevel: 'Entry',
    experienceRange: [0, 2],
    salary: { min: 600000, median: 1000000, max: 1800000 }
  },
  // Product Manager - Mid
  {
    title: 'Product Manager',
    aliases: ['pm', 'product owner'],
    experienceLevel: 'Mid',
    experienceRange: [2, 5],
    salary: { min: 1200000, median: 2000000, max: 3500000 }
  },
  // Product Manager - Senior
  {
    title: 'Senior Product Manager',
    aliases: ['spm', 'group product manager'],
    experienceLevel: 'Senior',
    experienceRange: [5, 8],
    salary: { min: 2200000, median: 3500000, max: 6000000 }
  }
];

export const LOCATION_PREMIUMS: Record<LocationType, number> = {
  'Bangalore': 1.20,
  'Hyderabad': 1.15,
  'Mumbai': 1.15,
  'Pune': 1.10,
  'Delhi NCR': 1.10,
  'Chennai': 1.05,
  'Remote': 1.0,
  'Other': 1.0
};

// Determines premium based on common keywords found in job description or company name
export const INDUSTRY_PREMIUMS = {
  'Product': 1.4,     // Product-based MNCs, SaaS
  'Startup': 1.2,     // Well-funded startups
  'IT Services': 0.8, // Traditional WITCH companies
  'General': 1.0
};
