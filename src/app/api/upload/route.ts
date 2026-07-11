import { NextResponse } from 'next/server';
import { parseFileText } from '@/lib/parsers/pdf-parser';
import { parseBankStatement } from '@/lib/parsers/csv-parser';
import { extractResumeData, extractJobDescriptionData, extractTransactionsData } from '@/lib/parsers/ai-extractor';
import { ZodError } from 'zod';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    
    const bankStatement = formData.get('bankStatement') as File | null;
    const resume = formData.get('resume') as File | null;
    const jobDescription = formData.get('jobDescription') as File | null;

    if (!bankStatement || !resume || !jobDescription) {
      return NextResponse.json(
        { error: 'Missing required files' },
        { status: 400 }
      );
    }

    // 1. Process Bank Statement
    let transactions;
    if (bankStatement.type === 'text/csv' || bankStatement.name.endsWith('.csv')) {
      const bankStatementText = await bankStatement.text();
      transactions = parseBankStatement(bankStatementText);
    } else {
      // Treat as PDF / Text and extract via AI
      const bankStatementText = await parseFileText(bankStatement);
      const extracted = await extractTransactionsData(bankStatementText);
      transactions = extracted.transactions;
    }

    // 2. Process Resume
    const resumeRawText = await parseFileText(resume);
    const resumeData = await extractResumeData(resumeRawText);

    // 3. Process Job Description
    const jdRawText = await parseFileText(jobDescription);
    const jdData = await extractJobDescriptionData(jdRawText);

    return NextResponse.json({
      success: true,
      data: {
        transactions,
        resume: resumeData,
        jobDescription: jdData,
      }
    });

  } catch (error: any) {
    console.error('Upload API Error:', error);

    if (error instanceof ZodError) {
      const missingFields = error.issues.map(e => e.path.join('.')).join(', ');
      return NextResponse.json(
        { error: `The uploaded document is missing essential information. Could not extract: ${missingFields}. Please ensure the document is clear and contains this information.` },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'An error occurred during file processing' },
      { status: 500 }
    );
  }
}
