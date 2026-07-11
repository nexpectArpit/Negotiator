

/**
 * Extracts text from a PDF buffer.
 * Note: This library only works in Node.js environments (Server Components / API Routes).
 */
export async function extractTextFromPDF(buffer: Buffer): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      const PDFParser = require('pdf2json');
      const pdfParser = new PDFParser(null, 1);
      
      pdfParser.on('pdfParser_dataError', (errData: any) => reject(new Error(errData.parserError)));
      pdfParser.on('pdfParser_dataReady', () => {
        const text = pdfParser.getRawTextContent();
        // Clean up formatting
        resolve(text.replace(/\r\n/g, '\n').replace(/\n\s*\n/g, '\n').trim());
      });

      pdfParser.parseBuffer(buffer);
    } catch (error) {
      console.error('Error parsing PDF:', error);
      reject(new Error('Failed to extract text from PDF file.'));
    }
  });
}

/**
 * Helper to process an uploaded file.
 * If it's a PDF, parses it. If it's a Text file, returns the text directly.
 */
export async function parseFileText(file: File): Promise<string> {
  if (file.type === 'application/pdf' || file.name.endsWith('.pdf')) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    return extractTextFromPDF(buffer);
  } else {
    // Assume it's a text file
    return file.text();
  }
}
