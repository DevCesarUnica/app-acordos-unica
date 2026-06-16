import {
  AgreementCalculationInput,
  AgreementCalculationResult,
  ViabilityStatus,
  ProductionMonth,
} from '../../../types/agreement.types';

const RETENTION_PERCENTAGE = 0.20;

const INSTALLMENT_RULES = [
  { maxAmount: 500, maxInstallments: 1 },
  { maxAmount: 5000, maxInstallments: 4 },
  { maxAmount: 10000, maxInstallments: 6 },
  { maxAmount: Infinity, maxInstallments: 10 },
] as const;

export function calculateAverageProduction(months: ProductionMonth[]): number {
  if (months.length === 0) return 0;
  const total = months.reduce((sum, m) => sum + m.value, 0);
  return total / months.length;
}

export function calculateAverageCommission(
  averageProduction: number,
  commissionPercentage: number,
): number {
  return averageProduction * (commissionPercentage / 100);
}

export function calculateRetentionAmount(averageCommission: number): number {
  return averageCommission * RETENTION_PERCENTAGE;
}

export function getMaxInstallments(debitAmount: number): number {
  for (const rule of INSTALLMENT_RULES) {
    if (debitAmount <= rule.maxAmount) {
      return rule.maxInstallments;
    }
  }
  return 10;
}

export function calculateInstallmentAmount(
  totalAmount: number,
  installments: number,
): number {
  if (installments <= 0) return totalAmount;
  return totalAmount / installments;
}

export function applyPixInterest(
  debitAmount: number,
  interestRate: number,
  installments: number,
): number {
  if (interestRate <= 0 || installments <= 1) return debitAmount;
  const monthlyRate = interestRate / 100;
  return debitAmount * Math.pow(1 + monthlyRate, installments);
}

export function assessViability(
  retentionAmount: number,
  installmentAmount: number,
): { status: ViabilityStatus; reason: string } {
  if (retentionAmount >= installmentAmount) {
    const surplus = retentionAmount - installmentAmount;
    return {
      status: 'viable',
      reason: `Retenção (${formatCurrency(retentionAmount)}) cobre a parcela (${formatCurrency(installmentAmount)}). Superávit de ${formatCurrency(surplus)}.`,
    };
  }

  const deficit = installmentAmount - retentionAmount;
  return {
    status: 'not_viable',
    reason: `Retenção (${formatCurrency(retentionAmount)}) insuficiente para a parcela (${formatCurrency(installmentAmount)}). Déficit de ${formatCurrency(deficit)}.`,
  };
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function calculateAgreement(
  input: AgreementCalculationInput,
): AgreementCalculationResult {
  const averageProduction = calculateAverageProduction(input.productionMonths);
  const averageCommission = calculateAverageCommission(
    averageProduction,
    input.commissionPercentage,
  );
  const retentionAmount = calculateRetentionAmount(averageCommission);

  const maxInstallments = getMaxInstallments(input.debitAmount);

  let totalAmount = input.debitAmount;
  let pixInterestApplied: number | undefined;
  let totalWithInterest: number | undefined;

  if (input.agreementType === 'pix' && input.pixInterestRate) {
    totalWithInterest = applyPixInterest(
      input.debitAmount,
      input.pixInterestRate,
      maxInstallments,
    );
    pixInterestApplied = totalWithInterest - input.debitAmount;
    totalAmount = totalWithInterest;
  }

  const installmentAmount = calculateInstallmentAmount(totalAmount, maxInstallments);
  const viabilityAssessment = assessViability(retentionAmount, installmentAmount);

  return {
    averageProduction,
    averageCommission,
    retentionAmount,
    retentionPercentage: RETENTION_PERCENTAGE * 100,
    suggestedInstallments: maxInstallments,
    installmentAmount,
    viability: viabilityAssessment.status,
    viabilityReason: viabilityAssessment.reason,
    pixInterestApplied,
    totalWithInterest,
  };
}

export function recalculateWithCustomInstallments(
  input: AgreementCalculationInput,
  customInstallments: number,
): AgreementCalculationResult {
  const base = calculateAgreement(input);
  const maxInstallments = getMaxInstallments(input.debitAmount);

  const clampedInstallments = Math.min(
    Math.max(1, customInstallments),
    maxInstallments,
  );

  const totalAmount = base.totalWithInterest ?? input.debitAmount;
  const installmentAmount = calculateInstallmentAmount(totalAmount, clampedInstallments);
  const viabilityAssessment = assessViability(base.retentionAmount, installmentAmount);

  return {
    ...base,
    suggestedInstallments: clampedInstallments,
    installmentAmount,
    viability: viabilityAssessment.status,
    viabilityReason: viabilityAssessment.reason,
  };
}
