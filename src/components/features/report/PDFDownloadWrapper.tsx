'use client';

import React from 'react';
import { PDFDownloadLink } from '@react-pdf/renderer';
import { NegotiationPDFReport } from './PDFDocument';
import { Button } from '@/components/ui/Button';

export default function PDFDownloadWrapper({ financial, career, strategy }: any) {
  return (
    <PDFDownloadLink
      document={
        <NegotiationPDFReport 
          financial={financial} 
          career={career} 
          strategy={strategy} 
        />
      }
      fileName="negotiation-strategy-report.pdf"
    >
      {({ loading }: any) => (
        <Button size="lg" disabled={loading} fullWidth>
          {loading ? 'Generating PDF...' : 'Download Full PDF Report'}
        </Button>
      )}
    </PDFDownloadLink>
  );
}
