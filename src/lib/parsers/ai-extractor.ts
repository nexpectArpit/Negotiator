import { groq } from '@ai-sdk/groq';
import { generateText } from 'ai';
import { z } from 'zod';

const ResumeSchema = z.object({
  skills: z.array(z.string()).describe('List of technical and soft skills'),
  experienceYears: z.number().describe('Total years of professional experience'),
  experienceLevel: z.enum(['Entry', 'Mid', 'Senior', 'Lead', 'Executive']),
  roles: z.array(z.object({
    title: z.string(),
    company: z.string(),
    duration: z.string(),
    description: z.string()
  })),
  education: z.array(z.string())
});

const JobDescriptionSchema = z.object({
  title: z.string(),
  requiredSkills: z.array(z.string()),
  niceToHaveSkills: z.array(z.string()),
  minimumExperienceYears: z.number().describe('Minimum years of experience required'),
  responsibilities: z.array(z.string()),
  offeredSalary: z.string().nullish().describe('Extracted salary range if mentioned in the JD')
});

const BankStatementSchema = z.object({
  transactions: z.array(z.object({
    date: z.string(),
    description: z.string(),
    amount: z.number(),
    type: z.enum(['credit', 'debit'])
  }))
});

export type ExtractedResume = z.infer<typeof ResumeSchema>;
export type ExtractedJobDescription = z.infer<typeof JobDescriptionSchema>;
export type ExtractedTransactions = z.infer<typeof BankStatementSchema>;

function sanitizeJSONString(str: string): string {
  let result = '';
  let inQuote = false;
  let escapeNext = false;
  
  for (let i = 0; i < str.length; i++) {
    const char = str[i];
    
    if (escapeNext) {
      result += char;
      escapeNext = false;
      continue;
    }
    
    if (char === '\\') {
      result += char;
      escapeNext = true;
      continue;
    }
    
    if (char === '"') {
      inQuote = !inQuote;
      result += char;
      continue;
    }
    
    if (inQuote) {
      if (char === '\n') {
        result += '\\n';
      } else if (char === '\r') {
        result += '\\r';
      } else if (char === '\t') {
        result += '\\t';
      } else {
        result += char;
      }
    } else {
      result += char;
    }
  }
  return result;
}

function findJSONBlock(str: string): string | null {
  const firstBrace = str.indexOf('{');
  if (firstBrace === -1) return null;
  
  let braceCount = 0;
  let inQuote = false;
  let escapeNext = false;
  
  for (let i = firstBrace; i < str.length; i++) {
    const char = str[i];
    
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    
    if (char === '\\') {
      escapeNext = true;
      continue;
    }
    
    if (char === '"') {
      inQuote = !inQuote;
      continue;
    }
    
    if (!inQuote) {
      if (char === '{') {
        braceCount++;
      } else if (char === '}') {
        braceCount--;
        if (braceCount === 0) {
          return str.substring(firstBrace, i + 1);
        }
      }
    }
  }
  return null;
}

function extractJSON<T>(text: string): T {
  const sanitized = sanitizeJSONString(text);
  try {
    return JSON.parse(sanitized) as T;
  } catch (e) {
    const block = findJSONBlock(sanitized);
    if (block) {
      try {
        return JSON.parse(block) as T;
      } catch (err) {
        throw new Error('Failed to parse brace-matched JSON block: ' + (err as Error).message);
      }
    }
    
    throw new Error('No JSON block found in response text: ' + text);
  }
}

export async function extractResumeData(resumeText: string): Promise<ExtractedResume> {
  const maxLength = 15000;
  if (resumeText.length > maxLength) {
    console.warn(`[ai-extractor] Resume text truncated from ${resumeText.length} to ${maxLength} characters to prevent exceeding API token limits.`);
  }
  const truncatedText = resumeText.substring(0, maxLength);
  const modelName = process.env.GROQ_EXTRACTION_MODEL || 'llama-3.1-8b-instant';

  const result = await generateText({
    model: groq(modelName),
    // @ts-ignore
    responseFormat: 'json',
    prompt: `Analyze the following resume and extract the structured data in JSON format.
    CRITICAL INSTRUCTION: You MUST use the exact JSON keys listed below. Do NOT change casing or rename them.
    The JSON object must follow this exact structure:
    {
      "skills": ["string", "string"],
      "experienceYears": number,
      "experienceLevel": "Entry" | "Mid" | "Senior" | "Lead" | "Executive",
      "roles": [
        {
          "title": "string",
          "company": "string",
          "duration": "string",
          "description": "string"
        }
      ],
      "education": ["string"]
    }

    Calculate the total years of experience as a number based on the roles listed.

    Resume Text:
    ${truncatedText}
    `
  });

  const parsed = extractJSON<ExtractedResume>(result.text);
  return ResumeSchema.parse(parsed);
}

export async function extractJobDescriptionData(jdText: string): Promise<ExtractedJobDescription> {
  const maxLength = 15000;
  if (jdText.length > maxLength) {
    console.warn(`[ai-extractor] Job description text truncated from ${jdText.length} to ${maxLength} characters to prevent exceeding API token limits.`);
  }
  const truncatedText = jdText.substring(0, maxLength);
  const modelName = process.env.GROQ_EXTRACTION_MODEL || 'llama-3.1-8b-instant';

  const result = await generateText({
    model: groq(modelName),
    // @ts-ignore
    responseFormat: 'json',
    prompt: `Analyze the following job description and extract the structured data in JSON format.
    CRITICAL INSTRUCTION: You MUST use the exact JSON keys listed below. Do NOT change casing or rename them.
    The JSON object must follow this exact structure:
    {
      "title": "string",
      "requiredSkills": ["string"],
      "niceToHaveSkills": ["string"],
      "minimumExperienceYears": number,
      "responsibilities": ["string"],
      "offeredSalary": "string" (optional, offered salary range if mentioned)
    }

    Job Description Text:
    ${truncatedText}
    `
  });

  const parsed = extractJSON<ExtractedJobDescription>(result.text);
  return JobDescriptionSchema.parse(parsed);
}

export async function extractTransactionsData(statementText: string): Promise<ExtractedTransactions> {
  const maxLength = 25000;
  if (statementText.length > maxLength) {
    console.warn(`[ai-extractor] Bank statement text truncated from ${statementText.length} to ${maxLength} characters to prevent exceeding API token limits.`);
  }
  const truncatedText = statementText.substring(0, maxLength);
  const modelName = process.env.GROQ_EXTRACTION_MODEL || 'llama-3.1-8b-instant';

  const result = await generateText({
    model: groq(modelName),
    // @ts-ignore
    responseFormat: 'json',
    prompt: `Analyze the following raw text extracted from a bank statement PDF and extract all valid financial transactions in JSON format.
    CRITICAL INSTRUCTION: You MUST use the exact JSON keys listed below. Do NOT change casing or rename them.
    The JSON object must follow this exact structure:
    {
      "transactions": [
        {
          "date": "string (e.g. DD-MM-YYYY or MM/DD/YYYY)",
          "description": "string (the narrative or details of the transaction)",
          "amount": number (positive number only),
          "type": "credit" | "debit"
        }
      ]
    }

    Ignore opening balances, closing balances, page numbers, headers, footers, and non-transaction text.

    Bank Statement Text:
    ${truncatedText}
    `
  });

  const parsed = extractJSON<ExtractedTransactions>(result.text);
  return BankStatementSchema.parse(parsed);
}
