import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { useNegotiationStore } from '@/store/negotiation-store';
import styles from './SalaryExpectation.module.css';

export function SalaryExpectation() {
  const { salaryMode, setSalaryMode, userSalaryExpectation, setUserSalaryExpectation } = useNegotiationStore();
  
  const [min, setMin] = useState<string>('');
  const [max, setMax] = useState<string>('');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [unit, setUnit] = useState<'LPA' | 'Monthly'>('LPA');

  useEffect(() => {
    if (salaryMode === 'manual') {
      const minNum = parseFloat(min);
      const maxNum = parseFloat(max);
      
      if (!isNaN(minNum) || !isNaN(maxNum)) {
        // Convert to annual absolute value
        let multiplier = 1;
        if (unit === 'LPA') multiplier = 100000;
        if (unit === 'Monthly') multiplier = 12;
        
        setUserSalaryExpectation({
          min: !isNaN(minNum) ? minNum * multiplier : null,
          max: !isNaN(maxNum) ? maxNum * multiplier : null,
          currency
        });
      } else {
        setUserSalaryExpectation(null);
      }
    } else {
      setUserSalaryExpectation(null);
    }
  }, [min, max, currency, unit, salaryMode, setUserSalaryExpectation]);

  return (
    <Card padding="lg" className={styles.container}>
      <h3 className={styles.title}>Your Salary Expectations (Optional)</h3>
      <p className={styles.subtitle}>Tell us what you're aiming for, or let our market intelligence engine calculate the ideal target for you.</p>

      <div className={styles.toggleGroup}>
        <button 
          className={`${styles.toggleBtn} ${salaryMode === 'auto' ? styles.active : ''}`}
          onClick={() => setSalaryMode('auto')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-primary)', flexShrink: 0 }}>
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
          <div className={styles.toggleText}>
            <strong>Follow Market Trends</strong>
            <span>Calculate purely based on data</span>
          </div>
        </button>
        <button 
          className={`${styles.toggleBtn} ${salaryMode === 'manual' ? styles.active : ''}`}
          onClick={() => setSalaryMode('manual')}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-accent)', flexShrink: 0 }}>
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
          </svg>
          <div className={styles.toggleText}>
            <strong>I have a target in mind</strong>
            <span>Enter your desired range</span>
          </div>
        </button>
      </div>

      {salaryMode === 'manual' && (
        <div className={styles.manualInput}>
          <div className={styles.inputControls}>
            <select 
              value={currency} 
              onChange={(e) => setCurrency(e.target.value as 'INR' | 'USD')}
              className={styles.select}
            >
              <option value="INR">₹ (INR)</option>
              <option value="USD">$ (USD)</option>
            </select>
            <select 
              value={unit} 
              onChange={(e) => setUnit(e.target.value as 'LPA' | 'Monthly')}
              className={styles.select}
            >
              <option value="LPA">LPA (Lakhs/Year)</option>
              <option value="Monthly">Per Month</option>
            </select>
          </div>
          
          <div className={styles.rangeInputs}>
            <div className={styles.inputWrapper}>
              <label>Minimum Ask</label>
              <input 
                type="number" 
                placeholder="e.g. 15" 
                value={min} 
                onChange={(e) => setMin(e.target.value)}
                className={styles.input}
              />
            </div>
            <span className={styles.separator}>to</span>
            <div className={styles.inputWrapper}>
              <label>Stretch Goal</label>
              <input 
                type="number" 
                placeholder="e.g. 20" 
                value={max} 
                onChange={(e) => setMax(e.target.value)}
                className={styles.input}
              />
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
