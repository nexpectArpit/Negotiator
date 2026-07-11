'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import { useNegotiationStore } from '@/store/negotiation-store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

const PDFDownloadWrapper = dynamic(
  () => import('@/components/features/report/PDFDownloadWrapper'),
  { ssr: false }
);

export default function ReportPage() {
  const router = useRouter();
  const { financialAnalysis, careerAnalysis, negotiationStrategy } = useNegotiationStore();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    if (!financialAnalysis || !careerAnalysis || !negotiationStrategy) {
      router.push('/upload');
    }
  }, [financialAnalysis, careerAnalysis, negotiationStrategy, router]);

  if (!isClient || !financialAnalysis || !careerAnalysis || !negotiationStrategy) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Your Final Report</h1>
        <p className={styles.subtitle}>
          Download your personalized negotiation playbook.
        </p>
      </div>

      <div className={styles.content}>
        <Card padding="lg" className={styles.reportPreview}>
          <div className={styles.previewHeader}>
            <div className={styles.badge}>Preview</div>
            <h2>Negotiation Intelligence Report</h2>
          </div>
          
          <div className={styles.previewSection}>
            <h3>Target Compensation</h3>
            <div className={styles.previewValue}>₹{(negotiationStrategy.recommendedSalary / 100000).toFixed(1)} LPA</div>
          </div>
          
          <div className={styles.previewSection}>
            <h3>Key Talking Points</h3>
            <ul>
              {negotiationStrategy.talkingPoints.map((point: string, i: number) => (
                <li key={i}>{point}</li>
              ))}
            </ul>
          </div>
          
          <div className={styles.downloadSection}>
            <PDFDownloadWrapper 
              financial={financialAnalysis} 
              career={careerAnalysis} 
              strategy={negotiationStrategy} 
            />
          </div>
        </Card>
      </div>
      
      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => router.push('/negotiation')}>Back to Strategy</Button>
        <Button variant="outline" onClick={() => {
          // In a real app we might reset state, but here we just go home
          router.push('/');
        }}>Start Over</Button>
      </div>
    </div>
  );
}
