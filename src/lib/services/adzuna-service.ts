export interface AdzunaHistoryResponse {
  month: Record<string, number>;
}

export async function fetchLiveMarketData(jobTitle: string): Promise<number | null> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;

  if (!appId || !appKey) {
    return null;
  }

  try {
    // 12 months history for 'in' (India)
    const url = `https://api.adzuna.com/v1/api/jobs/in/history?app_id=${appId}&app_key=${appKey}&what=${encodeURIComponent(jobTitle)}&months=12`;
    
    const response = await fetch(url, { next: { revalidate: 86400 } }); // Cache for 24h
    if (!response.ok) {
      console.warn('Adzuna API returned non-ok status', response.status);
      return null;
    }

    const data: AdzunaHistoryResponse = await response.json();
    
    // Calculate average of the available months
    const values = Object.values(data.month);
    if (values.length === 0) {
      return null;
    }

    const sum = values.reduce((acc, val) => acc + val, 0);
    const average = sum / values.length;
    
    return average;
  } catch (error) {
    console.error('Failed to fetch from Adzuna API:', error);
    return null;
  }
}
