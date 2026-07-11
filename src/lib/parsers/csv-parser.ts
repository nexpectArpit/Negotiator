import { parse } from 'csv-parse/sync';

export interface Transaction {
  date: string;
  description: string;
  amount: number;
  type: 'credit' | 'debit';
}

export function parseBankStatement(csvContent: string): Transaction[] {
  // Parse CSV synchronously (assuming this runs on the server/API route)
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    relax_column_count: true,
  }) as Record<string, string>[];

  const transactions: Transaction[] = [];

  for (const record of records) {
    // Basic mapping logic. In a real world scenario with messy bank statements,
    // we would use AI to map columns. Here we assume standard headers or detect them.
    
    // Normalize keys
    const keys = Object.keys(record).reduce((acc, key) => {
      acc[key.toLowerCase().trim()] = key;
      return acc;
    }, {} as Record<string, string>);

    const dateKey = keys['date'] || keys['txn date'] || keys['transaction date'];
    const descKey = keys['description'] || keys['particulars'] || keys['narration'];
    
    // Some banks have Debit/Credit columns, others have Amount and Type
    const debitKey = keys['debit'] || keys['withdrawal'] || keys['dr'];
    const creditKey = keys['credit'] || keys['deposit'] || keys['cr'];
    const amountKey = keys['amount'];
    const typeKey = keys['type'];

    if (!dateKey || !descKey) continue;

    let amount = 0;
    let type: 'credit' | 'debit' = 'debit';

    if (debitKey && record[debitKey]) {
      amount = parseFloat(record[debitKey].replace(/[^0-9.-]+/g, ''));
      type = 'debit';
    } else if (creditKey && record[creditKey]) {
      amount = parseFloat(record[creditKey].replace(/[^0-9.-]+/g, ''));
      type = 'credit';
    } else if (amountKey) {
      amount = parseFloat(record[amountKey].replace(/[^0-9.-]+/g, ''));
      if (typeKey && record[typeKey].toLowerCase().includes('cr')) {
        type = 'credit';
      } else if (amount < 0) {
        amount = Math.abs(amount);
        type = 'debit';
      }
    }

    if (isNaN(amount) || amount === 0) continue;

    transactions.push({
      date: record[dateKey],
      description: record[descKey],
      amount,
      type
    });
  }

  return transactions;
}
