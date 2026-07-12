import { NextResponse } from 'next/server';
import { generateText } from 'ai';
import { groq } from '@ai-sdk/groq';
import { z } from 'zod';

const OutputSchema = z.object({
  script: z.string().describe('A conversational phone script for negotiating the target salary based on the provided strategy.'),
  email: z.string().describe('A professional counter-offer email draft.')
});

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

function extractJSON<T>(text: string): T {
  const sanitized = sanitizeJSONString(text);
  try {
    return JSON.parse(sanitized) as T;
  } catch (e) {
    const match = sanitized.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]) as T;
      } catch (innerError) {
        throw new Error('Failed to parse regex-matched JSON block: ' + (innerError as Error).message);
      }
    }
    
    throw new Error('No JSON block found in response text: ' + text);
  }
}

export async function POST(req: Request) {
  try {
    const { strategy } = await req.json();

    if (!strategy) {
      return NextResponse.json({ error: 'Missing strategy data' }, { status: 400 });
    }

    const modelName = process.env.GROQ_REASONING_MODEL || 'llama-3.3-70b-versatile';
    const result = await generateText({
      model: groq(modelName),
      // @ts-ignore
      responseFormat: 'json',
      prompt: `You are an expert salary negotiation coach. Given the following negotiation strategy and target salary, generate a JSON response.
      
      CRITICAL INSTRUCTIONS:
      1. The "script" MUST be a conversational, natural phone dialogue script. It MUST be extremely concise (under 120 words, readable in 30-45 seconds) and sound like a real person on an HR phone call.
      2. The "email" MUST be a concise, professional counter-offer email draft. It MUST be under 150-180 words, using clear spacing and a direct call-to-action.
      
      The JSON object must follow this exact structure:
      {
        "script": "string (conversational counter-offer phone script, max 120 words)",
        "email": "string (professional counter-offer email draft, max 180 words)"
      }

      Strategy Data:
      Target Salary: ₹${strategy.recommendedSalary}
      Approach: ${strategy.selectedApproach}
      Talking Points: ${strategy.talkingPoints.join(', ')}
      `
    });

    const parsed = extractJSON<z.infer<typeof OutputSchema>>(result.text);
    const validated = OutputSchema.parse(parsed);

    return NextResponse.json(validated);
  } catch (error: any) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Failed to generate negotiation assets' }, { status: 500 });
  }
}
