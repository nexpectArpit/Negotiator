'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadZone } from '@/components/features/upload/UploadZone';
import { DemoSelector } from '@/components/features/upload/DemoSelector';
import { SalaryExpectation } from '@/components/features/upload/SalaryExpectation';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useNegotiationStore } from '@/store/negotiation-store';
import styles from './page.module.css';

export default function UploadPage() {
  const router = useRouter();
  const { files, setFiles, isAnalyzing, setIsAnalyzing, setFinancialAnalysis, setCareerAnalysis } = useNegotiationStore();
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!files.bankStatement || !files.resume || !files.jobDescription) {
      setError('Please provide all three documents to proceed.');
      return;
    }
    
    setError(null);
    setIsAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('bankStatement', files.bankStatement);
      formData.append('resume', files.resume);
      formData.append('jobDescription', files.jobDescription);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to process files');
      }

      const result = await response.json();
      
      // Store raw extracted data in state (we'll structure this later in Phase 3 & 4)
      setFinancialAnalysis({ transactions: result.data.transactions });
      setCareerAnalysis({ 
        resume: result.data.resume,
        jobDescription: result.data.jobDescription
      });

      // Proceed to the next step
      router.push('/financial');
    } catch (err) {
      setError('An error occurred during analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const isReady = files.bankStatement && files.resume && files.jobDescription;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Upload Documents</h1>
        <p className={styles.subtitle}>
          Provide your documents below or choose a demo scenario to see how it works.
        </p>
      </div>

      <DemoSelector />

      <div className={styles.uploadSection}>
        <h3 className={styles.sectionTitle}>Upload your own documents</h3>
        
        <div className={styles.grid}>
          <UploadZone 
            label="Bank Statement" 
            accept=".csv,.pdf"
            description="Last 3-6 months of transactions (CSV or PDF)"
            file={files.bankStatement}
            onFileSelect={(file) => setFiles({ bankStatement: file })}
            allowTextEntry={true}
          />
          <UploadZone 
            label="Resume" 
            accept=".pdf,.txt"
            description="Your current professional resume"
            file={files.resume}
            onFileSelect={(file) => setFiles({ resume: file })}
            allowTextEntry={true}
          />
          <UploadZone 
            label="Job Description" 
            accept=".txt,.pdf"
            description="The JD of the role you're negotiating for"
            file={files.jobDescription}
            onFileSelect={(file) => setFiles({ jobDescription: file })}
            allowTextEntry={true}
          />
        </div>
      </div>

      <SalaryExpectation />

      {error && (
        <Card className={styles.errorCard} padding="sm">
          <p className={styles.errorText}>{error}</p>
        </Card>
      )}

      <div className={styles.actions}>
        <Button 
          size="lg" 
          onClick={handleAnalyze} 
          disabled={!isReady || isAnalyzing}
          className={styles.analyzeButton}
        >
          {isAnalyzing ? 'Analyzing Documents...' : 'Analyze My Profile'}
        </Button>
      </div>
    </div>
  );
}
