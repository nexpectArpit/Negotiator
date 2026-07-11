import React from 'react';
import styles from './KPICard.module.css';
import { Card } from './Card';

interface KPICardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  icon?: React.ReactNode;
}

export function KPICard({ title, value, subtitle, trend, trendValue, icon }: KPICardProps) {
  return (
    <Card className={styles.kpiCard} padding="lg">
      <div className={styles.header}>
        <h3 className={styles.title}>{title}</h3>
        {icon && <div className={styles.iconWrapper}>{icon}</div>}
      </div>
      
      <div className={styles.content}>
        <div className={styles.value}>{value}</div>
        
        {(trendValue || subtitle) && (
          <div className={styles.footer}>
            {trendValue && (
              <span className={`${styles.trend} ${trend ? styles[trend] : ''}`}>
                {trend === 'up' && '↑ '}
                {trend === 'down' && '↓ '}
                {trendValue}
              </span>
            )}
            {subtitle && <span className={styles.subtitle}>{subtitle}</span>}
          </div>
        )}
      </div>
    </Card>
  );
}
