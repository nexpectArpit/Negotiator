'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useNegotiationStore } from '@/store/negotiation-store';
import { analyzeCareerMatch, CareerAnalysis } from '@/lib/engines/career-engine';
import { KPICard } from '@/components/ui/KPICard';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Badge } from '@/components/ui/Badge';
import { Table, Column } from '@/components/ui/Table';
import { formatCurrency } from '@/lib/utils/currency';
import styles from './page.module.css';

export default function CareerPage() {
  const router = useRouter();
  const { financialAnalysis, careerAnalysis, setCareerAnalysis } = useNegotiationStore();
  const [analysis, setAnalysis] = useState<CareerAnalysis | null>(null);

  useEffect(() => {
    // Check if raw extracted data exists
    if (!careerAnalysis || (!careerAnalysis.resume && !careerAnalysis.skillMatchScore)) {
      router.push('/upload');
      return;
    }

    if (careerAnalysis.skillMatchScore !== undefined) {
      // Already analyzed
      setAnalysis(careerAnalysis);
    } else {
      // Run deterministic engine on the extracted data (now async)
      const currentSalary = financialAnalysis ? financialAnalysis.monthlyIncomeAverage * 12 : undefined;
      analyzeCareerMatch(careerAnalysis.resume, careerAnalysis.jobDescription, currentSalary).then(result => {
        // Merge with the raw data so we don't lose it
        setCareerAnalysis({ ...careerAnalysis, ...result });
        setAnalysis(result);
      });
    }
  }, [careerAnalysis, router, setCareerAnalysis, financialAnalysis]);

  if (!analysis) {
    return <div className={styles.loading}>Analyzing Career & Offer Match...</div>;
  }

  // Format skills for table
  const skillsData = [
    ...analysis.matchingSkills.map(skill => ({ skill, status: 'Matched' })),
    ...analysis.missingSkills.map(skill => ({ skill, status: 'Missing' }))
  ];

  const skillColumns: Column<typeof skillsData[0]>[] = [
    { header: 'Skill', accessor: 'skill' },
    { 
      header: 'Status', 
      accessor: (row) => (
        <Badge variant={row.status === 'Matched' ? 'success' : 'error'}>
          {row.status}
        </Badge>
      ),
      width: '120px'
    }
  ];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Career & Offer Intelligence</h1>
        <p className={styles.subtitle}>
          Evaluate how well your profile matches the opportunity to determine your leverage.
        </p>
      </div>

      <div className={styles.kpiGrid}>
        <Card padding="md" className={styles.scoreCard}>
          <div className={styles.scoreHeader}>
            <h3>Skill Match Score</h3>
          </div>
          <div className={styles.scoreContent}>
            <ProgressRing 
              progress={analysis.skillMatchScore} 
              color={analysis.skillMatchScore > 75 ? 'var(--color-success)' : analysis.skillMatchScore > 50 ? 'var(--color-warning)' : 'var(--color-error)'}
            />
          </div>
        </Card>

        <KPICard 
          title="Experience Match"
          value={analysis.experienceMatch}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-primary)' }}>
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
            </svg>
          }
        />
        <KPICard 
          title="Responsibility Increase"
          value={analysis.responsibilityIncrease}
          icon={
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-accent)' }}>
              <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
              <polyline points="17 6 23 6 23 12" />
            </svg>
          }
        />
        
        <Card padding="md" className={styles.scoreCard}>
          <div className={styles.scoreHeader}>
            <h3>Career Progression</h3>
          </div>
          <div className={styles.scoreContent}>
            <ProgressRing 
              progress={analysis.careerProgressionScore} 
              color="var(--color-primary)"
            />
          </div>
        </Card>
      </div>

      <div className={styles.splitGrid}>
        <Card padding="lg" className={styles.skillsCard}>
          <div className={styles.cardHeader}>
            <h3>Skills Gap Analysis</h3>
            <span className={styles.skillCount}>
              {analysis.matchingSkills.length} / {analysis.matchingSkills.length + analysis.missingSkills.length}
            </span>
          </div>
          <div className={styles.tableWrapper}>
            <Table 
              data={skillsData} 
              columns={skillColumns} 
              keyExtractor={(item) => item.skill} 
            />
          </div>
        </Card>

        <div className={styles.rightColumn}>
          <Card padding="lg" className={styles.salaryCard}>
            <h3>Estimated Market Value</h3>
            <p className={styles.salaryDesc}>Based on your skills, experience, and the role requirements.</p>
            
            <div className={styles.salaryRange}>
              <div className={styles.salaryPoint}>
                <span className={styles.salaryLabel}>Base</span>
                <span className={styles.salaryValue}>{formatCurrency(analysis.estimatedFairSalaryRange.min)}</span>
              </div>
              <div className={styles.salaryPoint}>
                <span className={styles.salaryLabel}>Target</span>
                <span className={`${styles.salaryValue} ${styles.targetValue}`}>
                  {formatCurrency(analysis.estimatedFairSalaryRange.mid)}
                </span>
              </div>
              <div className={styles.salaryPoint}>
                <span className={styles.salaryLabel}>Stretch</span>
                <span className={styles.salaryValue}>{formatCurrency(analysis.estimatedFairSalaryRange.max)}</span>
              </div>
            </div>
          </Card>

          <Card padding="lg" className={styles.insightsCard}>
            <h3>Career Insights</h3>
            <ul className={styles.insightsList}>
              {analysis.insights.map((insight, idx) => (
                <li key={idx}>{insight}</li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => router.push('/financial')}>Back</Button>
        <Button onClick={() => router.push('/negotiation')}>Generate Negotiation Strategy</Button>
      </div>
    </div>
  );
}
