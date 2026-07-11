import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.container}`}>
        <p className={styles.text}>
          © {new Date().getFullYear()} Negotiator - Negotiate your worth. Built for professional empowerment.
        </p>
        <div className={styles.links}>
          <Link href="/about" className={styles.link}>
            About Project
          </Link>
        </div>
      </div>
    </footer>
  );
}
