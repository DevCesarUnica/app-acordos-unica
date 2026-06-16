export const FIRESTORE_COLLECTIONS = {
  USERS: 'users',
  AGREEMENTS: 'agreements',
  PAYMENT_RECORDS: 'paymentRecords',
  WEEKLY_UPDATES: 'weeklyUpdates',
  AUDIT_LOGS: 'auditLogs',
} as const;

export const RETENTION_PERCENTAGE = 20;

export const INSTALLMENT_THRESHOLDS = {
  SINGLE: 500,
  FOUR: 5000,
  SIX: 10000,
} as const;

export const MAX_INSTALLMENTS = {
  SINGLE: 1,
  FOUR: 4,
  SIX: 6,
  TEN: 10,
} as const;

export const AGREEMENT_STATUS_COLORS = {
  active: '#22C55E',
  completed: '#3B82F6',
  cancelled: '#EF4444',
  overdue: '#F59E0B',
} as const;

export const PAGINATION_LIMIT = 20;

export const ASYNC_STORAGE_KEYS = {
  THEME_MODE: '@acordos_univa:theme_mode',
  USER_PREFERENCES: '@acordos_univa:user_preferences',
} as const;

export const ERROR_MESSAGES = {
  NETWORK: 'Erro de conexão. Verifique sua internet.',
  PERMISSION: 'Você não tem permissão para realizar esta ação.',
  NOT_FOUND: 'Registro não encontrado.',
  GENERIC: 'Ocorreu um erro inesperado. Tente novamente.',
  AUTH_INVALID: 'E-mail ou senha inválidos.',
  AUTH_EMAIL_IN_USE: 'Este e-mail já está em uso.',
  AUTH_WEAK_PASSWORD: 'Senha muito fraca.',
} as const;
