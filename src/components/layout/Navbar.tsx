'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import styles from './Navbar.module.css';

export function Navbar() {
  const pathname = usePathname();

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (pathname === '/') {
      e.preventDefault();
      const element = document.getElementById('how-it-works');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className={styles.navbar}>
      <div className={`container ${styles.container}`}>
        <Link href="/" className={styles.logo}>
          <img 
            src="/apple-touch-icon.png" 
            alt="Logo" 
            width="28" 
            height="28" 
            className={styles.icon} 
          />
          <div className={styles.brand}>
            <span className={styles.wordmark}>Negotiator</span>
            <span className={styles.tagline}>Negotiate your worth</span>
          </div>
        </Link>
        <nav className={styles.nav}>
          <Link href="/#how-it-works" className={styles.link} onClick={handleScroll}>
            How it works
          </Link>
        </nav>
      </div>
    </header>
  );
}
