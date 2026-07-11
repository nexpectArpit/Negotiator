import { create } from 'zustand';

interface NegotiationState {
  // We'll expand these types later
  files: {
    bankStatement: File | null;
    resume: File | null;
    jobDescription: File | null;
  };
  setFiles: (files: Partial<NegotiationState['files']>) => void;
  
  isAnalyzing: boolean;
  setIsAnalyzing: (isAnalyzing: boolean) => void;
  
  salaryMode: 'manual' | 'auto';
  setSalaryMode: (mode: 'manual' | 'auto') => void;
  
  userSalaryExpectation: {
    min: number | null;
    max: number | null;
    currency: 'INR' | 'USD';
  } | null;
  setUserSalaryExpectation: (expectation: NegotiationState['userSalaryExpectation']) => void;
  
  // Data for the next phases
  financialAnalysis: any | null;
  setFinancialAnalysis: (data: any) => void;
  
  careerAnalysis: any | null;
  setCareerAnalysis: (data: any) => void;
  
  negotiationStrategy: any | null;
  setNegotiationStrategy: (data: any) => void;
}

export const useNegotiationStore = create<NegotiationState>((set) => ({
  files: {
    bankStatement: null,
    resume: null,
    jobDescription: null,
  },
  setFiles: (files) => set((state) => ({ files: { ...state.files, ...files } })),
  
  isAnalyzing: false,
  setIsAnalyzing: (isAnalyzing) => set({ isAnalyzing }),
  
  salaryMode: 'auto',
  setSalaryMode: (salaryMode) => set({ salaryMode }),
  
  userSalaryExpectation: null,
  setUserSalaryExpectation: (userSalaryExpectation) => set({ userSalaryExpectation }),
  
  financialAnalysis: null,
  setFinancialAnalysis: (data) => set({ financialAnalysis: data }),
  
  careerAnalysis: null,
  setCareerAnalysis: (data) => set({ careerAnalysis: data }),
  
  negotiationStrategy: null,
  setNegotiationStrategy: (data) => set({ negotiationStrategy: data }),
}));
