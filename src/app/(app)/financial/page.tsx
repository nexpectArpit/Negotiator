'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useNegotiationStore } from '@/store/negotiation-store';
import { analyzeFinancials, FinancialAnalysis } from '@/lib/engines/financial-engine';
import { KPICard } from '@/components/ui/KPICard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { formatCurrency, formatPercentage } from '@/lib/utils/currency';
import styles from './page.module.css';

// Recharts components (must be client side)
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts';

export default function FinancialPage() {
  const router = useRouter();
  const { financialAnalysis, setFinancialAnalysis } = useNegotiationStore();
  const [analysis, setAnalysis] = useState<FinancialAnalysis | null>(null);

  useEffect(() => {
    // We already have the raw transactions from the upload step in financialAnalysis.transactions
    if (!financialAnalysis || !financialAnalysis.transactions) {
      // If refreshed, redirect to upload
      router.push('/upload');
      return;
    }

    // If it's already analyzed fully (has healthScore), just use it
    if (financialAnalysis.healthScore !== undefined) {
      setAnalysis(financialAnalysis);
    } else {
      // Run deterministic engine
      const result = analyzeFinancials(financialAnalysis.transactions);
      
      // Update store so it's saved
      setFinancialAnalysis({ ...financialAnalysis, ...result });
      setAnalysis(result);
    }
  }, [financialAnalysis, router, setFinancialAnalysis]);

  if (!analysis) {
    return <div className={styles.loading}>Analyzing Financial Data...</div>;
  }

  const pieData = [
    { name: 'Essential', value: analysis.breakdown.essential, color: 'var(--color-primary)' },
    { name: 'Discretionary', value: analysis.breakdown.discretionary, color: 'var(--color-accent)' },
    { name: 'Subscriptions', value: analysis.breakdown.subscriptions, color: 'var(--color-warning)' },
  ];

  const barData = [
    {
      name: 'Monthly Avg',
      Income: analysis.monthlyIncomeAverage,
      Expenses: analysis.monthlyExpenseAverage,
    }
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Financial Readiness</h1>
        <p className={styles.subtitle}>
          Understanding your financial position before entering negotiation.
        </p>
      </div>

      <div className={styles.kpiGrid}>
        <Card padding="md" className={styles.scoreCard}>
          <div className={styles.scoreHeader}>
            <h3>Financial Health Score</h3>
          </div>
          <div className={styles.scoreContent}>
            <ProgressRing 
              progress={analysis.healthScore} 
              color={analysis.healthScore > 70 ? 'var(--color-success)' : analysis.healthScore > 40 ? 'var(--color-warning)' : 'var(--color-error)'}
            />
          </div>
        </Card>

        <KPICard 
          title="Avg Monthly Income"
          value={formatCurrency(analysis.monthlyIncomeAverage)}
        />
        <KPICard 
          title="Avg Monthly Expenses"
          value={formatCurrency(analysis.monthlyExpenseAverage)}
          trend={analysis.monthlyExpenseAverage > analysis.monthlyIncomeAverage ? 'up' : 'down'}
        />
        <KPICard 
          title="Savings Rate"
          value={formatPercentage(analysis.savingsRate)}
          subtitle={analysis.savingsRate >= 20 ? 'Healthy' : 'Needs Improvement'}
          trend={analysis.savingsRate > 0 ? 'up' : 'down'}
        />
      </div>

      <div className={styles.chartsGrid}>
        <Card padding="lg" className={styles.chartCard}>
          <h3>Spending Breakdown</h3>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card padding="lg" className={styles.chartCard}>
          <h3>Income vs Expenses</h3>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" />
                <YAxis tickFormatter={(val) => `₹${val/1000}k`} />
                <Tooltip formatter={(value: any) => formatCurrency(Number(value))} />
                <Legend />
                <Bar dataKey="Income" fill="var(--color-success)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Expenses" fill="var(--color-warning)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card padding="lg" className={styles.thresholdsCard}>
        <h3>Target Salary Thresholds</h3>
        <p className={styles.thresholdDesc}>Based on your spending patterns, here is your negotiation baseline.</p>
        
        <div className={styles.thresholdList}>
          <div className={styles.thresholdItem}>
            <div className={styles.thresholdLabel}>
              <span className={styles.dot} style={{ backgroundColor: 'var(--color-error)' }}></span>
              Survival Salary
            </div>
            <div className={styles.thresholdValue}>{formatCurrency(analysis.survivalSalary)}</div>
            <div className={styles.thresholdNote}>Covers essentials only</div>
          </div>
          
          <div className={styles.thresholdItem}>
            <div className={styles.thresholdLabel}>
              <span className={styles.dot} style={{ backgroundColor: 'var(--color-warning)' }}></span>
              Comfortable Salary
            </div>
            <div className={styles.thresholdValue}>{formatCurrency(analysis.comfortableSalary)}</div>
            <div className={styles.thresholdNote}>Maintains current lifestyle + 20% savings</div>
          </div>
          
          <div className={styles.thresholdItem}>
            <div className={styles.thresholdLabel}>
              <span className={styles.dot} style={{ backgroundColor: 'var(--color-primary)' }}></span>
              Financial Floor
            </div>
            <div className={styles.thresholdValue}>{formatCurrency(analysis.financialFloor)}</div>
            <div className={styles.thresholdNote}>Minimum Acceptable Salary to switch</div>
          </div>
        </div>
      </Card>

      <Card padding="lg" className={styles.insightsCard}>
        <h3>Financial Insights</h3>
        <ul className={styles.insightsList}>
          {analysis.insights.map((insight, idx) => (
            <li key={idx}>{insight}</li>
          ))}
        </ul>
      </Card>

      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => router.push('/upload')}>Back</Button>
        <Button onClick={() => router.push('/career')}>Continue to Career Analysis</Button>
      </div>
    </div>
  );
}
