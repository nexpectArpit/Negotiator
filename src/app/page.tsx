import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Button } from '@/components/ui/Button';
import styles from './page.module.css';

export default function LandingPage() {
  return (
    <div className={styles.wrapper}>
      <Navbar />
      
      <main className={styles.main}>
        {/* Hero Section */}
        <section className={styles.hero}>
          <div className="container">
            <div className={styles.heroContent}>
              <h1 className={styles.title}>
                Evidence-Based <br />
                <span className={styles.highlight}>Salary Negotiation</span>
              </h1>
              <p className={styles.subtitle}>
                Stop guessing. Start negotiating with confidence using personalized financial, career, and market evidence.
              </p>
              <div className={styles.actions}>
                <Link href="/upload">
                  <Button size="lg">Start Analysis</Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* How it Works */}
        <section id="how-it-works" className={styles.features}>
          <div className="container">
            <h2 className={styles.sectionTitle}>How Negotiator Works</h2>
            <div className={styles.grid}>
              <div className={styles.card}>
                <div className={styles.iconWrapper}>1</div>
                <h3>Upload Context</h3>
                <p>Provide your bank statement, resume, and the job description. That's all we need.</p>
              </div>
              <div className={styles.card}>
                <div className={styles.iconWrapper}>2</div>
                <h3>Deep Analysis</h3>
                <p>We analyze your financial health, career progression, and market match to find your target salary.</p>
              </div>
              <div className={styles.card}>
                <div className={styles.iconWrapper}>3</div>
                <h3>Strategy & Scripts</h3>
                <p>Get a personalized negotiation strategy, evidence points, and AI-generated counter-offer emails and phone scripts.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
