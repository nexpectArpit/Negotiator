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
    try {
      if (bankStatement.type === 'text/csv' || bankStatement.name.endsWith('.csv')) {
        const bankStatementText = await bankStatement.text();
        transactions = parseBankStatement(bankStatementText);
      } else {
        // Treat as PDF / Text and extract via AI
        const bankStatementText = await parseFileText(bankStatement);
        const extracted = await extractTransactionsData(bankStatementText);
        transactions = extracted.transactions;
      }
    } catch (err: any) {
      throw new Error(`Bank Statement Error: ${err.message || err}`, { cause: err });
    }

    // 2. Process Resume
    let resumeData;
    try {
      const resumeRawText = await parseFileText(resume);
      resumeData = await extractResumeData(resumeRawText);
    } catch (err: any) {
      throw new Error(`Resume Error: ${err.message || err}`, { cause: err });
    }

    // 3. Process Job Description
    let jdData;
    try {
      const jdRawText = await parseFileText(jobDescription);
      jdData = await extractJobDescriptionData(jdRawText);
    } catch (err: any) {
      throw new Error(`Job Description Error: ${err.message || err}`, { cause: err });
    }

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

    const errMessage = error.message || String(error);
    const innerError = error.cause || error;
    
    // Determine the document context
    let docType = 'document';
    if (errMessage.includes('Bank Statement Error')) docType = 'bank statement';
    else if (errMessage.includes('Resume Error')) docType = 'resume';
    else if (errMessage.includes('Job Description Error')) docType = 'job description';

    const isRateOrTokenLimit = /rate_limit|token_limit|limit exceeded|too large|tpm|rpm|429|413/i.test(errMessage);
    if (isRateOrTokenLimit) {
      return NextResponse.json(
        { error: `The uploaded ${docType} is too large or exceeds the AI's current rate/token limits. Please try uploading a shorter, cleaner version or try again in a few moments.` },
        { status: 413 }
      );
    }

    if (innerError instanceof ZodError) {
      const missingFields = innerError.issues.map(e => e.path.join('.')).join(', ');
      return NextResponse.json(
        { error: `The uploaded ${docType} is missing essential information. Could not extract: ${missingFields}. Please ensure the document is clear and contains this information.` },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'An error occurred during file processing' },
      { status: 500 }
    );
  }
}
