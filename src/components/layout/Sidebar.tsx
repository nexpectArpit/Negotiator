'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Sidebar.module.css';

const STEPS = [
  { 
    id: 'upload', 
    label: 'Upload Documents', 
    path: '/upload',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
        <polyline points="17 8 12 3 7 8" />
        <line x1="12" y1="3" x2="12" y2="15" />
      </svg>
    )
  },
  { 
    id: 'financial', 
    label: 'Financial Readiness', 
    path: '/financial',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" ry="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    )
  },
  { 
    id: 'career', 
    label: 'Career Match', 
    path: '/career',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    )
  },
  { 
    id: 'negotiation', 
    label: 'Negotiation Strategy', 
    path: '/negotiation',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
      </svg>
    )
  },
  { 
    id: 'report', 
    label: 'Final Report', 
    path: '/report',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    )
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const currentIndex = STEPS.findIndex(step => pathname.includes(step.path));
  
  return (
    <aside className={styles.sidebar}>
      {/* Sidebar Header: Logo & Tagline */}
      <Link href="/" className={styles.logoSection}>
        <img 
          src="/apple-touch-icon.png" 
          alt="Logo" 
          width="32" 
          height="32" 
          className={styles.logoIcon} 
        />
        <div className={styles.brand}>
          <span className={styles.wordmark}>Negotiator</span>
          <span className={styles.tagline}>Negotiate your worth</span>
        </div>
      </Link>

      {/* Nav Links */}
      <nav className={styles.nav}>
        {STEPS.map((step, index) => {
          const isActive = currentIndex === index;
          const isPast = currentIndex > index;
          const isLocked = index > currentIndex + 1 && index !== 0;
          
          return (
            <Link 
              key={step.id}
              href={step.path}
              className={`${styles.navItem} ${isActive ? styles.active : ''} ${isLocked ? styles.locked : ''}`}
              onClick={(e) => {
                if (isLocked) {
                  e.preventDefault();
                }
              }}
            >
              <span className={styles.iconWrapper}>
                {step.icon}
              </span>
              <span className={styles.label}>{step.label}</span>
              {isPast && (
                <span className={styles.checkIcon}>✓</span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className={styles.footerSection}>
        <Link 
          href="/about" 
          className={`${styles.navItem} ${pathname === '/about' ? styles.active : ''}`}
        >
          <span className={styles.iconWrapper}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </span>
          <span className={styles.label}>About Project</span>
        </Link>
      </div>
    </aside>
  );
}
