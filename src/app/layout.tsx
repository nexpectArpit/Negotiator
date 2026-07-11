import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Negotiator - Negotiate your worth',
  description: 'AI-assisted salary negotiation platform that helps professionals prepare for salary negotiations using financial analysis, career analysis, and job offer evaluation.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: -1 }}>
          {/* Top Right Dollar Bill */}
          <svg className="floating-elem-1" style={{ position: 'absolute', top: '12%', right: '6%', opacity: 0.12, width: '100px', height: '60px', transform: 'rotate(15deg)' }} viewBox="0 0 100 60">
            <rect x="2" y="2" width="96" height="56" rx="4" fill="#10B981" stroke="#047857" strokeWidth="2" />
            <circle cx="50" cy="30" r="16" fill="none" stroke="#047857" strokeWidth="2" />
            <text x="50" y="36" fill="#047857" fontSize="18" fontWeight="bold" textAnchor="middle">$</text>
            <rect x="8" y="8" width="6" height="6" fill="#047857" />
            <rect x="86" y="8" width="6" height="6" fill="#047857" />
            <rect x="8" y="46" width="6" height="6" fill="#047857" />
            <rect x="86" y="46" width="6" height="6" fill="#047857" />
          </svg>

          {/* Top Right Gold Coin */}
          <svg className="floating-elem-2" style={{ position: 'absolute', top: '35%', right: '12%', opacity: 0.18, width: '50px', height: '50px', transform: 'rotate(-10deg)' }} viewBox="0 0 50 50">
            <circle cx="25" cy="25" r="22" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
            <circle cx="25" cy="25" r="16" fill="none" stroke="#B45309" strokeWidth="1.5" strokeDasharray="3,3" />
            <text x="25" y="32" fill="#B45309" fontSize="22" fontWeight="bold" textAnchor="middle">₹</text>
          </svg>

          {/* Bottom Left Dollar Bill */}
          <svg className="floating-elem-3" style={{ position: 'absolute', bottom: '15%', left: '5%', opacity: 0.1, width: '120px', height: '70px', transform: 'rotate(-25deg)' }} viewBox="0 0 120 70">
            <rect x="2" y="2" width="116" height="66" rx="5" fill="#10B981" stroke="#047857" strokeWidth="2" />
            <circle cx="60" cy="35" r="18" fill="none" stroke="#047857" strokeWidth="2" />
            <text x="60" y="42" fill="#047857" fontSize="20" fontWeight="bold" textAnchor="middle">$</text>
            <rect x="10" y="10" width="8" height="8" fill="#047857" />
            <rect x="102" y="10" width="8" height="8" fill="#047857" />
            <rect x="10" y="52" width="8" height="8" fill="#047857" />
            <rect x="102" y="52" width="8" height="8" fill="#047857" />
          </svg>

          {/* Bottom Right Gold Coin */}
          <svg className="floating-elem-1" style={{ position: 'absolute', bottom: '8%', right: '8%', opacity: 0.15, width: '60px', height: '60px', transform: 'rotate(20deg)' }} viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="26" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" />
            <circle cx="30" cy="30" r="20" fill="none" stroke="#B45309" strokeWidth="1.5" strokeDasharray="4,4" />
            <text x="30" y="38" fill="#B45309" fontSize="24" fontWeight="bold" textAnchor="middle">₹</text>
          </svg>

          {/* Top Left Coin */}
          <svg className="floating-elem-2" style={{ position: 'absolute', top: '8%', left: '8%', opacity: 0.15, width: '40px', height: '40px', transform: 'rotate(-5deg)' }} viewBox="0 0 40 40">
            <circle cx="20" cy="20" r="18" fill="#F59E0B" stroke="#B45309" strokeWidth="2" />
            <circle cx="20" cy="20" r="13" fill="none" stroke="#B45309" strokeWidth="1" strokeDasharray="2,2" />
            <text x="20" y="26" fill="#B45309" fontSize="18" fontWeight="bold" textAnchor="middle">₹</text>
          </svg>
        </div>
        {children}
      </body>
    </html>
  );
}
