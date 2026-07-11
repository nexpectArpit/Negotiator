import { ExtractedResume, ExtractedJobDescription } from '../parsers/ai-extractor';
import { getMarketEstimate, MarketEstimate } from './salary-intelligence';

export interface CareerAnalysis {
  skillMatchScore: number; // 0-100
  careerProgressionScore: number; // 0-100
  experienceMatch: 'Underqualified' | 'Matched' | 'Overqualified';
  responsibilityIncrease: 'Low' | 'Moderate' | 'High';
  matchingSkills: string[];
  missingSkills: string[];
  estimatedFairSalaryRange: {
    min: number;
    mid: number;
    max: number;
  };
  marketIntelligence: MarketEstimate;
  insights: string[];
}

const SKILL_SYNONYMS: Record<string, string[]> = {
  'redux': ['frontend state management', 'state management', 'redux-toolkit', 'flux', 'recoil', 'zustand', 'context api'],
  'state management': ['redux', 'recoil', 'zustand', 'context api', 'redux-toolkit', 'frontend state management'],
  'frontend state management': ['redux', 'recoil', 'zustand', 'context api', 'redux-toolkit', 'state management'],
  'kubernetes': ['container orchestration', 'k8s', 'containers', 'docker', 'devops', 'kubernetes orchestration'],
  'container orchestration': ['kubernetes', 'k8s', 'containers', 'docker', 'devops', 'kubernetes orchestration'],
  'docker': ['containerization', 'containers', 'kubernetes', 'devops'],
  'aws lambda': ['serverless', 'serverless computing', 'cloud functions', 'serverless architecture'],
  'serverless computing': ['aws lambda', 'serverless', 'cloud functions', 'serverless architecture'],
  'express': ['backend api development', 'api development', 'backend development', 'express.js', 'rest api', 'web services'],
  'backend api development': ['express', 'nestjs', 'node.js', 'fastify', 'spring boot', 'django', 'backend development', 'api design'],
  'node.js': ['backend development', 'node', 'nodejs', 'javascript', 'typescript'],
  'nodejs': ['backend development', 'node', 'node.js', 'javascript', 'typescript'],
  'go': ['golang', 'backend development', 'api design', 'go programming'],
  'golang': ['go', 'backend development', 'api design', 'go programming'],
  'grpc': ['microservices architecture', 'microservices', 'rpc', 'api design', 'gRPC services'],
  'microservices architecture': ['grpc', 'microservices', 'system design', 'distributed systems', 'api design'],
  'microservices': ['grpc', 'microservices architecture', 'distributed systems', 'system design'],
  'next.js': ['nextjs', 'react', 'frontend development', 'ssr', 'server components', 'next.js architecture'],
  'nextjs': ['next.js', 'react', 'frontend development', 'ssr', 'server components', 'next.js architecture'],
  'typescript': ['ts', 'javascript', 'js'],
  'mentoring': ['mentoring junior developers', 'leadership', 'team leadership', 'people management', 'coaching', 'mentor'],
  'mentoring junior developers': ['mentoring', 'leadership', 'team leadership', 'people management', 'coaching', 'mentor'],
  'leadership': ['mentoring', 'team leadership', 'people management', 'management', 'mentoring junior developers'],
  'system design': ['architecture', 'microservices architecture', 'system architecture', 'software design', 'distributed systems'],
  'ci/cd': ['devops', 'deployment', 'github actions', 'jenkins', 'automation', 'deployment automation'],
  'graphql': ['api design', 'rest api', 'graphql api', 'query languages'],
  'core web vitals': ['performance optimization', 'frontend performance', 'web performance', 'lighthouse optimizations'],
  'performance optimization': ['core web vitals', 'frontend performance', 'web performance', 'optimization']
};

function getSynonyms(skill: string): string[] {
  const norm = skill.toLowerCase().trim();
  const list = [norm];
  if (SKILL_SYNONYMS[norm]) {
    list.push(...SKILL_SYNONYMS[norm]);
  }
  // Check substring matches
  Object.keys(SKILL_SYNONYMS).forEach(key => {
    if (norm.includes(key) || key.includes(norm)) {
      list.push(key);
      list.push(...SKILL_SYNONYMS[key]);
    }
  });
  return Array.from(new Set(list));
}

export async function analyzeCareerMatch(
  resume: ExtractedResume, 
  jd: ExtractedJobDescription,
  currentSalary?: number
): Promise<CareerAnalysis> {
  if (!resume || !jd) {
    return createEmptyAnalysis();
  }

  // 1. Semantic Skill Matching
  const matchingSkills: string[] = [];
  const missingSkills: string[] = [];

  jd.requiredSkills.forEach(reqSkill => {
    const reqSynonyms = getSynonyms(reqSkill);
    
    // Check if any of the resume skills (expanded) match any of the req synonyms
    let isMatched = resume.skills.some(resSkill => {
      const resSynonyms = getSynonyms(resSkill);
      return resSynonyms.some(resSyn => 
        reqSynonyms.some(reqSyn => 
          resSyn.includes(reqSyn) || reqSyn.includes(resSyn)
        )
      );
    });

    // If not matched, check if it's an education requirement and evaluate against resume.education
    if (!isMatched && resume.education) {
      const isEduRequirement = /b\.?tech|b\.?e\b|degree|bachelor|master|phd|education|computer science|cs\b|engineering/i.test(reqSkill);
      if (isEduRequirement) {
        isMatched = resume.education.some(edu => {
          const normEdu = edu.toLowerCase();
          const normReq = reqSkill.toLowerCase();
          
          const hasBtech = /b\.?tech/i.test(normReq) && /b\.?tech/i.test(normEdu);
          const hasBE = /\bbe\b|b\.?e\b/i.test(normReq) && /\bbe\b|b\.?e\b/i.test(normEdu);
          const hasDegree = /bachelor|degree/i.test(normReq) && (/bachelor|degree|b\.?tech|b\.?e/i.test(normEdu));
          const hasCS = /computer\s*science|cs\b/i.test(normReq) && /computer\s*science|cs\b/i.test(normEdu);
          
          if ((hasBtech || hasBE || hasDegree) && hasCS) {
            return true;
          }
          
          return normEdu.includes(normReq) || normReq.includes(normEdu);
        });
      }
    }

    if (isMatched) {
      matchingSkills.push(reqSkill);
    } else {
      missingSkills.push(reqSkill);
    }
  });
  
  const skillMatchScore = jd.requiredSkills.length > 0 
    ? Math.round((matchingSkills.length / jd.requiredSkills.length) * 100) 
    : 100;

  // 2. Experience Match
  let experienceMatch: 'Underqualified' | 'Matched' | 'Overqualified' = 'Matched';
  if (resume.experienceYears < jd.minimumExperienceYears - 1) {
    experienceMatch = 'Underqualified';
  } else if (resume.experienceYears > jd.minimumExperienceYears + 3) {
    experienceMatch = 'Overqualified';
  }

  // 3. Responsibility Increase
  let responsibilityIncrease: 'Low' | 'Moderate' | 'High' = 'Moderate';
  const highRespKeywords = ['lead', 'manage', 'architect', 'mentor', 'own', 'drive', 'strategy'];
  
  const jdHasHighResp = jd.responsibilities.some(r => highRespKeywords.some(kw => r.toLowerCase().includes(kw)));
  const resumeHasHighResp = resume.roles.some(r => highRespKeywords.some(kw => r.description.toLowerCase().includes(kw)));

  if (jdHasHighResp && !resumeHasHighResp) {
    responsibilityIncrease = 'High';
  } else if (!jdHasHighResp && resumeHasHighResp) {
    responsibilityIncrease = 'Low';
  }

  // 4. Career Progression Score
  let careerProgressionScore = 50;
  if (experienceMatch === 'Matched') careerProgressionScore += 20;
  if (experienceMatch === 'Underqualified') careerProgressionScore += 30;
  if (responsibilityIncrease === 'High') careerProgressionScore += 20;
  if (responsibilityIncrease === 'Moderate') careerProgressionScore += 10;
  
  careerProgressionScore = Math.min(100, Math.max(0, careerProgressionScore));

  // 5. Estimated Salary Range (Using Overhauled Salary Intelligence Engine)
  const marketIntelligence = await getMarketEstimate(
    jd.title,
    resume.experienceYears,
    undefined, // location parsed inside intelligence if needed, or default
    undefined, // industry
    jd.offeredSalary ?? undefined,
    currentSalary
  );

  // Apply skill matching premium (adds up to 15% onto the market mid)
  const skillMultiplier = 0.95 + (0.15 * (skillMatchScore / 100)); // 0.95x to 1.1x multiplier
  
  const mid = marketIntelligence.mid * skillMultiplier;
  const min = marketIntelligence.min; 
  const max = marketIntelligence.max * Math.max(1, skillMultiplier);

  // 6. Insights (Always generate at least 3-4 meaningful insights)
  const insights: string[] = [];

  // Skill match insight (always generated)
  if (skillMatchScore >= 90) {
    insights.push(`Excellent skill alignment (${skillMatchScore}%). You meet nearly all requirements. This gives you strong leverage in negotiations.`);
  } else if (skillMatchScore >= 80) {
    insights.push(`Strong skill match (${skillMatchScore}%). You cover most of the required tech stack. Use this as primary leverage in negotiations.`);
  } else if (skillMatchScore >= 60) {
    insights.push(`Moderate skill match (${skillMatchScore}%). You cover the core requirements but are missing some listed skills (${missingSkills.slice(0, 2).join(', ')}). Consider highlighting transferable experience.`);
  } else {
    insights.push(`You are missing several key skills (${missingSkills.slice(0, 3).join(', ')}). This may lower your negotiation leverage. Focus on your ability to learn fast.`);
  }

  // Experience insight (always generated)
  if (experienceMatch === 'Overqualified') {
    insights.push(`You have more experience than required (${resume.experienceYears} years vs ${jd.minimumExperienceYears} required). Push for the top of the salary band or a senior title.`);
  } else if (experienceMatch === 'Underqualified') {
    insights.push(`Your experience (${resume.experienceYears} years) is below the minimum requirement (${jd.minimumExperienceYears} years). Emphasize project impact and skill depth instead.`);
  } else {
    insights.push(`Your experience (${resume.experienceYears} years) is a strong match for this role's requirements. This positions you well in the middle-to-upper salary range.`);
  }

  // Responsibility insight (always generated)
  if (responsibilityIncrease === 'High') {
    insights.push(`This role involves a significant step up in ownership and leadership. The compensation should reflect this growth trajectory.`);
  } else if (responsibilityIncrease === 'Low') {
    insights.push(`This role has a similar responsibility level to your current position. Negotiate based on skill premium and market rate rather than growth.`);
  } else {
    insights.push(`The role involves a moderate increase in scope. A fair salary bump should account for the expanded expectations.`);
  }

  // Market context insight (always generated)
  const marketMid = marketIntelligence.mid;
  if (marketMid > 0) {
    insights.push(`Market data suggests a target salary of ${(marketMid / 100000).toFixed(1)} LPA for this role and experience level, based on ${marketIntelligence.sources.length} data source(s).`);
  }

  return {
    skillMatchScore,
    careerProgressionScore,
    experienceMatch,
    responsibilityIncrease,
    matchingSkills,
    missingSkills,
    estimatedFairSalaryRange: {
      min: Math.round(min),
      mid: Math.round(mid),
      max: Math.round(max)
    },
    marketIntelligence,
    insights
  };
}

function createEmptyAnalysis(): CareerAnalysis {
  return {
    skillMatchScore: 0,
    careerProgressionScore: 0,
    experienceMatch: 'Matched',
    responsibilityIncrease: 'Moderate',
    matchingSkills: [],
    missingSkills: [],
    estimatedFairSalaryRange: { min: 0, mid: 0, max: 0 },
    marketIntelligence: { min: 0, mid: 0, max: 0, confidence: 0, sources: [] },
    insights: []
  };
}
