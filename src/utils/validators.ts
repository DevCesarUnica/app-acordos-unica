import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'E-mail é obrigatório')
    .email('E-mail inválido'),
  password: z
    .string()
    .min(6, 'Senha deve ter no mínimo 6 caracteres'),
});

export const registerSchema = z.object({
  name: z
    .string()
    .min(2, 'Nome deve ter no mínimo 2 caracteres')
    .max(100, 'Nome muito longo'),
  email: z
    .string()
    .min(1, 'E-mail é obrigatório')
    .email('E-mail inválido'),
  password: z
    .string()
    .min(8, 'Senha deve ter no mínimo 8 caracteres')
    .regex(/[A-Z]/, 'Senha deve ter pelo menos uma letra maiúscula')
    .regex(/[0-9]/, 'Senha deve ter pelo menos um número'),
  confirmPassword: z.string(),
  role: z.enum(['admin', 'manager', 'operator']),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Senhas não coincidem',
  path: ['confirmPassword'],
});

export const agreementFormSchema = z.object({
  partnerCode: z
    .string()
    .min(1, 'Código do parceiro é obrigatório')
    .max(20, 'Código muito longo'),
  partnerName: z
    .string()
    .min(2, 'Nome do parceiro é obrigatório')
    .max(100, 'Nome muito longo'),
  commissionPercentage: z
    .number()
    .min(0.01, 'Comissão deve ser maior que 0')
    .max(100, 'Comissão não pode exceder 100%'),
  debitAmount: z
    .number()
    .min(1, 'Valor do débito deve ser maior que 0'),
  agreementType: z.enum(['production', 'pix']),
  pixInterestRate: z.number().min(0).max(100).optional(),
  productionMonth1: z
    .number()
    .min(0, 'Produção não pode ser negativa'),
  productionMonth2: z
    .number()
    .min(0, 'Produção não pode ser negativa'),
  productionMonth3: z
    .number()
    .min(0, 'Produção não pode ser negativa'),
});

export const paymentUpdateSchema = z.object({
  weekProduction: z
    .number()
    .min(0, 'Produção semanal não pode ser negativa'),
  paidAmount: z
    .number()
    .min(0.01, 'Valor pago deve ser maior que 0'),
  notes: z.string().max(500, 'Observações muito longas').optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type AgreementFormData = z.infer<typeof agreementFormSchema>;
export type PaymentUpdateFormData = z.infer<typeof paymentUpdateSchema>;
