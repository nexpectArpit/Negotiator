'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useNegotiationStore } from '@/store/negotiation-store';
import { buildNegotiationStrategy, NegotiationStrategy, NegotiationApproach } from '@/lib/engines/negotiation-engine';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils/currency';
import styles from './page.module.css';

const APPROACHES: NegotiationApproach[] = [
  'Balanced & Collaborative',
  'Assertive & Value-Driven',
  'Growth & Opportunity Focused',
  'Competing Offers Leverage'
];

export default function NegotiationPage() {
  const router = useRouter();
  const { 
    financialAnalysis, 
    careerAnalysis, 
    negotiationStrategy, 
    setNegotiationStrategy,
    salaryMode,
    userSalaryExpectation
  } = useNegotiationStore();
  
  const [strategy, setStrategy] = useState<NegotiationStrategy | null>(null);
  const [selectedApproach, setSelectedApproach] = useState<NegotiationApproach>('Balanced & Collaborative');
  const [competingOffer, setCompetingOffer] = useState<string>('');
  const [activeZone, setActiveZone] = useState<'survival' | 'comfortable' | 'ideal' | 'stretch' | 'below_survival' | null>(null);
  
  const [isGeneratingScript, setIsGeneratingScript] = useState(false);
  const [script, setScript] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  // Initial Build
  useEffect(() => {
    if (!financialAnalysis || !careerAnalysis) {
      router.push('/upload');
      return;
    }

    if (negotiationStrategy?.recommendedSalary && negotiationStrategy.confidenceReasons && !strategy) {
      setStrategy(negotiationStrategy);
      setSelectedApproach(negotiationStrategy.selectedApproach);
      if (negotiationStrategy.aiScript) setScript(negotiationStrategy.aiScript);
      if (negotiationStrategy.aiEmail) setEmail(negotiationStrategy.aiEmail);
    } else if (!strategy) {
      const currentSalary = financialAnalysis.monthlyIncomeAverage * 12;
      const result = buildNegotiationStrategy(
        financialAnalysis, 
        careerAnalysis, 
        'Balanced & Collaborative', // Default on first load
        salaryMode === 'manual' ? userSalaryExpectation : null,
        null,
        currentSalary
      );
      // Auto-select recommended approach on first load
      setSelectedApproach(result.recommendedApproach);
      
      // Re-run with the recommended approach
      const initialResult = buildNegotiationStrategy(
        financialAnalysis, 
        careerAnalysis, 
        result.recommendedApproach,
        salaryMode === 'manual' ? userSalaryExpectation : null,
        null,
        currentSalary
      );
      
      setNegotiationStrategy(initialResult);
      setStrategy(initialResult);
    }
  }, [financialAnalysis, careerAnalysis, negotiationStrategy, router, setNegotiationStrategy, salaryMode, userSalaryExpectation, strategy]);

  // Handle approach changes
  useEffect(() => {
    if (strategy && selectedApproach !== strategy.selectedApproach) {
      const competingAmount = parseFloat(competingOffer);
      const currentSalary = financialAnalysis ? financialAnalysis.monthlyIncomeAverage * 12 : undefined;
      const result = buildNegotiationStrategy(
        financialAnalysis, 
        careerAnalysis, 
        selectedApproach,
        salaryMode === 'manual' ? userSalaryExpectation : null,
        !isNaN(competingAmount) ? competingAmount : null,
        currentSalary
      );
      
      // Clear old generated scripts since negotiation style changed
      setScript(null);
      setEmail(null);
      
      setStrategy(result);
      setNegotiationStrategy(result);
    }
  }, [selectedApproach, competingOffer]); // eslint-disable-line react-hooks/exhaustive-deps

  const generateAIScripts = async () => {
    setIsGeneratingScript(true);
    try {
      const res = await fetch('/api/analyze/negotiation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ strategy })
      });
      const data = await res.json();
      if (data.script && data.email) {
        setScript(data.script);
        setEmail(data.email);
        if (strategy) {
          setNegotiationStrategy({ ...strategy, aiScript: data.script, aiEmail: data.email });
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingScript(false);
    }
  };

  if (!strategy) {
    return <div className={styles.loading}>Building Negotiation Strategy...</div>;
  }

  // Format data for the gauge
  const { survival, comfortable, target, stretch } = strategy.salaryZones;
  
  // Categorical positions for the 4 markers (evenly spaced 25% blocks)
  const positions = {
    survival: 12.5,
    comfortable: 37.5,
    target: 62.5,
    stretch: 87.5
  };

  const markersData = [
    { id: 'survival', pos: positions.survival, label: 'Survival', val: survival, colorClass: styles.textRed, lineClass: styles.bgRed },
    { id: 'comfortable', pos: positions.comfortable, label: 'Comfortable', val: comfortable, colorClass: styles.textOrange, lineClass: styles.bgOrange },
    { id: 'target', pos: positions.target, label: 'Target', val: target, colorClass: styles.textGreen, lineClass: styles.bgGreen },
    { id: 'stretch', pos: positions.stretch, label: 'Stretch', val: stretch, colorClass: styles.textPurple, lineClass: styles.bgPurple }
  ];

  // Map a salary value to a visual percentage on this categorical track
  const mapValueToPos = (val: number) => {
    if (val <= survival) {
      return (val / survival) * 12.5;
    } else if (val <= comfortable) {
      const ratio = (val - survival) / (comfortable - survival);
      return 12.5 + ratio * 25;
    } else if (val <= target) {
      const ratio = (val - comfortable) / (target - comfortable);
      return 37.5 + ratio * 25;
    } else if (val <= stretch) {
      const ratio = (val - target) / (stretch - target);
      return 62.5 + ratio * 25;
    } else {
      const ratio = Math.min(1, (val - stretch) / (stretch * 0.5));
      return 87.5 + ratio * 12.5;
    }
  };

  const userAsk = userSalaryExpectation?.min;
  const userAskPos = userAsk ? mapValueToPos(userAsk) : 0;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Negotiation Intelligence</h1>
        <p className={styles.subtitle}>
          Your evidence-backed strategy for entering the negotiation room.
        </p>
      </div>

      {strategy.warnings && strategy.warnings.length > 0 && (
        <Card className={styles.warningCard} padding="md">
          <div className={styles.warningHeader}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-warning-dark)' }}>
              <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <strong>Engine Sanity Warning</strong>
          </div>
          <ul className={styles.warningList}>
            {strategy.warnings?.map((w, idx) => <li key={idx}>{w}</li>)}
          </ul>
        </Card>
      )}

      <div className={styles.topGrid}>
        {/* Strategy Selector */}
        <Card padding="lg" className={styles.selectorCard}>
          <h3 className={styles.sectionTitle}>1. Choose Your Approach</h3>
          <div className={styles.approachList}>
            {APPROACHES.map(app => (
              <label 
                key={app} 
                className={`${styles.approachOption} ${selectedApproach === app ? styles.selected : ''}`}
              >
                <input 
                  type="radio" 
                  name="approach" 
                  value={app} 
                  checked={selectedApproach === app}
                  onChange={(e) => setSelectedApproach(e.target.value as NegotiationApproach)}
                  className={styles.radioInput}
                />
                <div className={styles.approachContent}>
                  <div className={styles.approachHeader}>
                    <span className={styles.approachName}>{app}</span>
                    {app === strategy.recommendedApproach && (
                      <Badge variant="success">Recommended for you</Badge>
                    )}
                  </div>
                </div>
              </label>
            ))}
          </div>

          {selectedApproach === 'Competing Offers Leverage' && (
            <div className={styles.competingOfferInput}>
              <label>Enter competing offer amount (₹):</label>
              <input 
                type="number" 
                value={competingOffer} 
                onChange={(e) => setCompetingOffer(e.target.value)}
                placeholder="e.g. 2500000"
                className={styles.inputField}
              />
            </div>
          )}

          {/* Key Talking Points */}
          <div className={styles.talkingPointsSection}>
            <span className={styles.sectionSubTitle}>Key Talking Points</span>
            <ul className={styles.talkingPoints}>
              {strategy.talkingPoints.map((point, idx) => (
                <li key={idx}>{point}</li>
              ))}
            </ul>
          </div>
        </Card>

        {/* Actionable Insights */}
        <Card padding="lg" className={styles.insightsCard}>
          <h3 className={styles.sectionTitle}>2. Recommendation Breakdown</h3>
          
          <div className={styles.salaryOutputs}>
            <div className={styles.outputItem}>
              <span className={styles.outputLabel}>Recommended Ask (Target)</span>
              <strong className={`${styles.outputVal} ${styles.targetColor}`}>{formatCurrency(strategy.recommendedSalary)}</strong>
            </div>
            <div className={styles.outputRow}>
              <div className={styles.outputSubItem}>
                <span className={styles.outputLabel}>Expected Settlement</span>
                <strong className={styles.settleColor}>{formatCurrency(strategy.expectedSettlement)}</strong>
              </div>
              <div className={styles.outputSubItem}>
                <span className={styles.outputLabel}>Walk-Away Salary</span>
                <strong className={styles.dangerColor}>{formatCurrency(strategy.minAcceptableSalary)}</strong>
              </div>
            </div>
          </div>

          <div className={styles.confidenceSection}>
            <div className={styles.insightLabelRow}>
              <span className={styles.sectionSubTitle}>Negotiation Confidence</span>
              <Badge variant={strategy.confidenceScore > 75 ? 'success' : 'warning'}>
                {strategy.confidenceScore}/100
              </Badge>
            </div>
            
            <ul className={styles.reasonsList}>
              {strategy.confidenceReasons?.map((r, idx) => (
                <li key={idx} className={r.type === 'positive' ? styles.reasonPos : styles.reasonNeg}>
                  <span className={styles.reasonIcon}>{r.type === 'positive' ? '✓' : '•'}</span>
                  <span>{r.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.weightsSection}>
            <span className={styles.sectionSubTitle}>Recommendation Weights</span>
            <div className={styles.weightBars}>
              <div className={styles.weightBarItem}>
                <div className={styles.weightLabel}>Market Benchmarks ({strategy.recommendationWeights.marketData}%)</div>
                <div className={styles.barBg}><div className={styles.barFill} style={{ width: `${strategy.recommendationWeights.marketData}%`, backgroundColor: 'var(--color-primary)' }} /></div>
              </div>
              <div className={styles.weightBarItem}>
                <div className={styles.weightLabel}>Career/Skills Match ({strategy.recommendationWeights.careerMatch}%)</div>
                <div className={styles.barBg}><div className={styles.barFill} style={{ width: `${strategy.recommendationWeights.careerMatch}%`, backgroundColor: 'var(--color-success)' }} /></div>
              </div>
              <div className={styles.weightBarItem}>
                <div className={styles.weightLabel}>Financial Runway ({strategy.recommendationWeights.financialFloor}%)</div>
                <div className={styles.barBg}><div className={styles.barFill} style={{ width: `${strategy.recommendationWeights.financialFloor}%`, backgroundColor: 'var(--color-warning)' }} /></div>
              </div>
            </div>
          </div>

          {strategy.userAskAnalysis && (
            <div className={styles.userAskAnalysis}>
              <div className={styles.insightLabel}>Your Ask Analysis</div>
              <p className={styles.verdictText}>{strategy.userAskAnalysis.verdict}</p>
            </div>
          )}
        </Card>
      </div>

      {/* Salary Zones Gauge */}
      <Card padding="lg" className={styles.gaugeCard}>
        <h3 className={styles.sectionTitle}>2. Salary Zones</h3>
        <p className={styles.gaugeSubtitle}>Data-backed boundaries for your negotiation.</p>
        
        <div className={styles.gaugeWrapper}>
          <div className={styles.gaugeTrack}>
            <div 
              className={`${styles.pillRed} ${activeZone === 'survival' ? styles.pillActive : ''}`}
              onMouseEnter={() => setActiveZone('survival')}
              onMouseLeave={() => setActiveZone(null)}
            />
            <div 
              className={`${styles.pillOrange} ${activeZone === 'comfortable' ? styles.pillActive : ''}`}
              onMouseEnter={() => setActiveZone('comfortable')}
              onMouseLeave={() => setActiveZone(null)}
            />
            <div 
              className={`${styles.pillGreen} ${activeZone === 'ideal' ? styles.pillActive : ''}`}
              onMouseEnter={() => setActiveZone('ideal')}
              onMouseLeave={() => setActiveZone(null)}
            />
            <div 
              className={`${styles.pillPurple} ${activeZone === 'stretch' ? styles.pillActive : ''}`}
              onMouseEnter={() => setActiveZone('stretch')}
              onMouseLeave={() => setActiveZone(null)}
            />
          </div>
            
          {/* Markers */}
          {markersData.map((m) => (
            <div key={m.id} className={styles.marker} style={{ left: `calc(50px + ${m.pos}% - ${m.pos}px)` }}>
              <div className={`${styles.markerLabel} ${m.colorClass}`}>
                {m.label}<br/><strong>{formatCurrency(m.val)}{m.id === 'stretch' ? '+' : ''}</strong>
              </div>
              <div className={`${styles.markerLine} ${m.lineClass}`} />
            </div>
          ))}

          {/* User Ask Pin */}
          {userAsk && (
            <div className={styles.userPin} style={{ left: `calc(50px + ${userAskPos}% - ${userAskPos}px)` }}>
              <div className={styles.pinHead}>Your Ask</div>
              <div className={styles.pinLine} />
              <div className={styles.pinDot} />
            </div>
          )}
        </div>

        {/* Dynamic Zone Explanation */}
        <div className={styles.zoneExplanation}>
          {activeZone === 'below_survival' && (
            <div className={`${styles.explanationContent} ${styles.explainRed}`}>
              <strong>
                <span className={styles.zoneDot} style={{ backgroundColor: '#ef4444' }} />
                Below Survival Zone (Less than {formatCurrency(survival)})
              </strong>
              <p>This range is below your minimum survival expenses. Accepting an offer here will cause financial stress and negative monthly savings.</p>
            </div>
          )}
          {activeZone === 'survival' && (
            <div className={`${styles.explanationContent} ${styles.explainOrange}`}>
              <strong>
                <span className={styles.zoneDot} style={{ backgroundColor: '#f97316' }} />
                Survival Zone ({formatCurrency(survival)} to {formatCurrency(comfortable)})
              </strong>
              <p>Covers your basic living expenses and debt commitments, but leaves very little room for savings, investments, or discretionary spending.</p>
            </div>
          )}
          {activeZone === 'comfortable' && (
            <div className={`${styles.explanationContent} ${styles.explainYellow}`}>
              <strong>
                <span className={styles.zoneDot} style={{ backgroundColor: '#eab308' }} />
                Comfortable Zone ({formatCurrency(comfortable)} to {formatCurrency(target)})
              </strong>
              <p>Enables a comfortable lifestyle, covers all expenses, and meets your target savings rate. A safe and healthy fallback range.</p>
            </div>
          )}
          {activeZone === 'ideal' && (
            <div className={`${styles.explanationContent} ${styles.explainGreen}`}>
              <strong>
                <span className={styles.zoneDot} style={{ backgroundColor: '#22c55e' }} />
                Ideal Zone ({formatCurrency(Math.max(comfortable, target))} to {formatCurrency(stretch)})
              </strong>
              <p>The sweet spot. Perfectly aligned with both your financial goals and your career/market value based on skills leverage.</p>
            </div>
          )}
          {activeZone === 'stretch' && (
            <div className={`${styles.explanationContent} ${styles.explainBlue}`}>
              <strong>
                <span className={styles.zoneDot} style={{ backgroundColor: '#3b82f6' }} />
                Stretch Zone (Above {formatCurrency(stretch)})
              </strong>
              <p>An ambitious range representing the upper limits of the market. Achievable with competing offers or strong performance leverage.</p>
            </div>
          )}
          {!activeZone && (
            <div className={`${styles.explanationContent} ${styles.explainDefault}`}>
              <strong style={{ display: 'flex', alignItems: 'center' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-primary)', marginRight: '8px', flexShrink: 0 }}>
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                Pro Tip: Hover on any colored zone of the bar
              </strong>
              <p>Explore what each color category means for your financial health and negotiation strategy.</p>
            </div>
          )}
        </div>
      </Card>

      {/* Data Transparency */}
      <Card padding="lg" className={styles.dataCard}>
        <h3 className={styles.sectionTitle}>3. Intelligence Ground Truth</h3>
        <p className={styles.dataSubtitle}>How we calculated these numbers.</p>

        <div className={styles.dataGrid}>
          <div className={styles.dataCol}>
            <h4>Financial Inputs</h4>
            <ul>
              {strategy.dataSources.financial.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <div className={styles.dataCol}>
            <h4>Career Match Inputs</h4>
            <ul>
              {strategy.dataSources.career.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
          <div className={styles.dataCol}>
            <h4>Market Intelligence</h4>
            <ul>
              {strategy.dataSources.market.map((s, i) => <li key={i}>{s}</li>)}
            </ul>
          </div>
        </div>
      </Card>

      {/* AI Scripts */}
      <div className={styles.scriptActions}>
        {!script && !isGeneratingScript ? (
          <Button size="lg" fullWidth onClick={generateAIScripts}>
            Generate Exact Scripts with AI
          </Button>
        ) : isGeneratingScript ? (
          <div className={styles.generatingState}>Generating highly contextual scripts...</div>
        ) : null}
      </div>

      {script && email && (
        <div className={styles.generatedScripts}>
          <Card padding="lg">
            <h3>Phone Conversation Script</h3>
            <pre className={styles.scriptBox}>{script}</pre>
          </Card>
          <Card padding="lg">
            <h3>Counter-Offer Email Draft</h3>
            <pre className={styles.scriptBox}>{email}</pre>
          </Card>
        </div>
      )}

      <div className={styles.actions}>
        <Button variant="ghost" onClick={() => router.push('/career')}>Back</Button>
        <Button onClick={() => router.push('/report')}>View Final Report</Button>
      </div>
    </div>
  );
}
