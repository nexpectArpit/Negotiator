import React from 'react';
import { Card } from '@/components/ui/Card';
import styles from './page.module.css';

export default function AboutPage() {
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>About This Project</h1>
        <p className={styles.subtitle}>
          The story behind Negotiator and why evidence-based negotiation matters.
        </p>
      </div>

      <div className={styles.grid}>
        {/* Why Negotiation Matters */}
        <Card padding="lg" className={styles.card}>
          <h2 className={styles.sectionTitle}>Why Negotiation Matters</h2>
          <p className={styles.text}>
            Negotiation is not just about asking for more money; it is about establishing your value, aligning incentives, and securing your financial future. Studies show that failing to negotiate your first salary can cost you over $500,000 in lifetime earnings.
          </p>
          <p className={styles.text}>
            Yet, most candidates walk into negotiation rooms unprepared, relying on intuition or generic advice. We believe that every professional deserves access to data-driven intelligence that puts them on equal footing with hiring managers and corporate recruiters.
          </p>
        </Card>

        {/* Why This Tool */}
        <Card padding="lg" className={styles.card}>
          <h2 className={styles.sectionTitle}>Why We Built Negotiator</h2>
          <p className={styles.text}>
            Negotiator was built to bridge the gap between personal financial needs and market reality. By parsing your resume and job description, our AI extractors identify key skills, estimate fair market ranges, and benchmark them against your actual bank statement metrics.
          </p>
          <p className={styles.text}>
            Instead of giving you a single number, Negotiator maps out detailed <strong>Salary Zones</strong> (Survival, Comfortable, Target, and Stretch) so you can make informed decisions, set solid walk-away thresholds, and approach the discussion with confidence.
          </p>
        </Card>
      </div>

      {/* About the Maker */}
      <Card padding="lg" className={styles.aboutCreatorCard}>
        <div className={styles.creatorContent}>
          <h2 className={styles.creatorTitle}>About the Maker</h2>
          <p className={styles.creatorText}>
            This project was designed and built to empower candidates with the tech and intelligence they need to advocate for themselves.
          </p>
          <p className={styles.madeByText}>
            This project is made by <strong>Arpit Tripathi</strong>.
          </p>

          <div className={styles.githubContainer}>
            <a
              href="https://github.com/nexpectArpit/sal-negotiater.git"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.githubLink}
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.githubIcon}
              >
                <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
              </svg>
              <span>View Repository on GitHub</span>
            </a>
          </div>
        </div>
      </Card>
    </div>
  );
}
