'use client';

import React from 'react';
import { DEMO_SCENARIOS, createFilesFromScenario } from '@/lib/demo/scenarios';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import styles from './DemoSelector.module.css';
import { useNegotiationStore } from '@/store/negotiation-store';

export function DemoSelector() {
  const setFiles = useNegotiationStore((state) => state.setFiles);

  const handleSelect = (scenarioId: string) => {
    const scenario = DEMO_SCENARIOS.find((s) => s.id === scenarioId);
    if (scenario) {
      const files = createFilesFromScenario(scenario);
      setFiles(files);
    }
  };

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Try a Demo Scenario</h3>
      <div className={styles.grid}>
        {DEMO_SCENARIOS.map((scenario) => (
          <Card key={scenario.id} className={styles.card} padding="md">
            <div className={styles.cardHeader}>
              <h4 className={styles.name}>{scenario.name}</h4>
              <span className={styles.salary}>{scenario.expectedSalary}</span>
            </div>
            <p className={styles.description}>{scenario.description}</p>
            <Button 
              variant="outline" 
              size="sm" 
              fullWidth 
              onClick={() => handleSelect(scenario.id)}
            >
              Load Scenario
            </Button>
          </Card>
        ))}
      </div>
    </div>
  );
}
