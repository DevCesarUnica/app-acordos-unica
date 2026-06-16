export type AgreementType = 'production' | 'pix';
export type AgreementStatus = 'active' | 'completed' | 'cancelled' | 'overdue';
export type ViabilityStatus = 'viable' | 'not_viable' | 'pending';

export interface Partner {
  id: string;
  code: string;
  name: string;
}

export interface ProductionMonth {
  month: string;
  value: number;
}

export interface AgreementCalculationInput {
  partnerId: string;
  partnerCode: string;
  partnerName: string;
  productionMonths: ProductionMonth[];
  commissionPercentage: number;
  debitAmount: number;
  agreementType: AgreementType;
  pixInterestRate?: number;
}

export interface InstallmentPlan {
  totalInstallments: number;
  installmentAmount: number;
  firstDueDate: Date;
}

export interface AgreementCalculationResult {
  averageProduction: number;
  averageCommission: number;
  retentionAmount: number;
  retentionPercentage: number;
  suggestedInstallments: number;
  installmentAmount: number;
  viability: ViabilityStatus;
  viabilityReason: string;
  pixInterestApplied?: number;
  totalWithInterest?: number;
}

export interface PaymentRecord {
  id: string;
  agreementId: string;
  installmentNumber: number;
  amount: number;
  paidAt: Date;
  productionOnWeek: number;
  registeredBy: string;
  notes?: string;
}

export interface Agreement {
  id: string;
  partnerId: string;
  partnerCode: string;
  partnerName: string;
  type: AgreementType;
  status: AgreementStatus;
  debitAmount: number;
  totalAmount: number;
  paidAmount: number;
  remainingAmount: number;
  commissionPercentage: number;
  retentionPercentage: number;
  averageProduction: number;
  averageCommission: number;
  totalInstallments: number;
  installmentAmount: number;
  paidInstallments: number;
  viability: ViabilityStatus;
  pixInterestRate?: number;
  productionMonths: ProductionMonth[];
  paymentHistory: PaymentRecord[];
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  completedAt?: Date;
  notes?: string;
}

export interface AgreementSummary {
  id: string;
  partnerName: string;
  partnerCode: string;
  type: AgreementType;
  status: AgreementStatus;
  totalAmount: number;
  remainingAmount: number;
  paidInstallments: number;
  totalInstallments: number;
  viability: ViabilityStatus;
  createdAt: Date;
}

export interface WeeklyUpdate {
  agreementId: string;
  weekProduction: number;
  expectedInstallment: number;
  difference: number;
  performanceStatus: 'above' | 'on_target' | 'below';
  registeredAt: Date;
  registeredBy: string;
}
