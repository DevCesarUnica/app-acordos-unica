import { format, parseISO } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { AgreementStatus, AgreementType, ViabilityStatus } from '../types/agreement.types';

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function formatPercentage(value: number, decimals = 1): string {
  return `${value.toFixed(decimals)}%`;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'dd/MM/yyyy', { locale: ptBR });
}

export function formatDatetime(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR });
}

export function formatMonthYear(date: Date | string): string {
  const d = typeof date === 'string' ? parseISO(date) : date;
  return format(d, 'MMMM/yyyy', { locale: ptBR });
}

export function formatInstallments(paid: number, total: number): string {
  return `${paid}/${total}`;
}

export function statusLabel(status: AgreementStatus): string {
  const labels: Record<AgreementStatus, string> = {
    active: 'Ativo',
    completed: 'Concluído',
    cancelled: 'Cancelado',
    overdue: 'Em Atraso',
  };
  return labels[status];
}

export function agreementTypeLabel(type: AgreementType): string {
  const labels: Record<AgreementType, string> = {
    production: 'Via Produção',
    pix: 'Via PIX',
  };
  return labels[type];
}

export function viabilityLabel(viability: ViabilityStatus): string {
  const labels: Record<ViabilityStatus, string> = {
    viable: 'Viável',
    not_viable: 'Não Viável',
    pending: 'Pendente',
  };
  return labels[viability];
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 3)}...`;
}

export function parseCurrencyInput(value: string): number {
  const cleaned = value.replace(/[R$\s.]/g, '').replace(',', '.');
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}
