import {
  collection,
  doc,
  addDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  Timestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import {
  Agreement,
  AgreementSummary,
  AgreementCalculationInput,
  AgreementCalculationResult,
  PaymentRecord,
  WeeklyUpdate,
  AgreementStatus,
} from '../../types/agreement.types';
import { calculateAgreement } from '../../features/calculator/engine/agreementCalculator';
import { FIRESTORE_COLLECTIONS, PAGINATION_LIMIT, ERROR_MESSAGES } from '../../utils/constants';

function timestampToDate(value: unknown): Date {
  if (value instanceof Timestamp) return value.toDate();
  if (value instanceof Date) return value;
  return new Date();
}

function mapAgreement(id: string, data: Record<string, any>): Agreement {
  return {
    ...data,
    id,
    createdAt: timestampToDate(data.createdAt),
    updatedAt: timestampToDate(data.updatedAt),
    completedAt: data.completedAt ? timestampToDate(data.completedAt) : undefined,
    paymentHistory: (data.paymentHistory ?? []).map((p: any) => ({
      ...p,
      paidAt: timestampToDate(p.paidAt),
    })),
  } as Agreement;
}

class AgreementsService {
  async createAgreement(
    input: AgreementCalculationInput,
    result: AgreementCalculationResult,
    createdBy: string,
    installments?: number,
  ): Promise<string> {
    const totalInstallments = installments ?? result.suggestedInstallments;
    const installmentAmount = input.debitAmount / totalInstallments;

    const agreement: Omit<Agreement, 'id'> = {
      partnerId: input.partnerId,
      partnerCode: input.partnerCode,
      partnerName: input.partnerName,
      type: input.agreementType,
      status: 'active',
      debitAmount: input.debitAmount,
      totalAmount: result.totalWithInterest ?? input.debitAmount,
      paidAmount: 0,
      remainingAmount: result.totalWithInterest ?? input.debitAmount,
      commissionPercentage: input.commissionPercentage,
      retentionPercentage: result.retentionPercentage,
      averageProduction: result.averageProduction,
      averageCommission: result.averageCommission,
      totalInstallments,
      installmentAmount,
      paidInstallments: 0,
      viability: result.viability,
      pixInterestRate: input.pixInterestRate,
      productionMonths: input.productionMonths,
      paymentHistory: [],
      createdBy,
      createdAt: new Date(),
      updatedAt: new Date(),
      notes: undefined,
    };

    const ref = await addDoc(
      collection(db, FIRESTORE_COLLECTIONS.AGREEMENTS),
      {
        ...agreement,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    );

    return ref.id;
  }

  async getAgreement(id: string): Promise<Agreement> {
    const ref = doc(db, FIRESTORE_COLLECTIONS.AGREEMENTS, id);
    const snap = await getDoc(ref);
    if (!snap.exists()) throw new Error(ERROR_MESSAGES.NOT_FOUND);
    return mapAgreement(snap.id, snap.data() as Record<string, any>);
  }

  async listAgreements(
    filters?: { status?: AgreementStatus; createdBy?: string },
    pageLimit = PAGINATION_LIMIT,
  ): Promise<AgreementSummary[]> {
    let q = query(
      collection(db, FIRESTORE_COLLECTIONS.AGREEMENTS),
      orderBy('createdAt', 'desc'),
      limit(pageLimit),
    );

    if (filters?.status) {
      q = query(q, where('status', '==', filters.status));
    }

    if (filters?.createdBy) {
      q = query(q, where('createdBy', '==', filters.createdBy));
    }

    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data() as Record<string, any>;
      return {
        id: d.id,
        partnerName: data.partnerName,
        partnerCode: data.partnerCode,
        type: data.type,
        status: data.status,
        totalAmount: data.totalAmount,
        remainingAmount: data.remainingAmount,
        paidInstallments: data.paidInstallments,
        totalInstallments: data.totalInstallments,
        viability: data.viability,
        createdAt: timestampToDate(data.createdAt),
      } as AgreementSummary;
    });
  }

  subscribeToAgreements(
    callback: (agreements: AgreementSummary[]) => void,
    filters?: { status?: AgreementStatus },
  ): () => void {
    let q = query(
      collection(db, FIRESTORE_COLLECTIONS.AGREEMENTS),
      orderBy('createdAt', 'desc'),
      limit(PAGINATION_LIMIT),
    );

    if (filters?.status) {
      q = query(q, where('status', '==', filters.status));
    }

    return onSnapshot(q, (snap) => {
      const agreements: AgreementSummary[] = snap.docs.map((d) => {
        const data = d.data() as Record<string, any>;
        return {
          id: d.id,
          partnerName: data.partnerName,
          partnerCode: data.partnerCode,
          type: data.type,
          status: data.status,
          totalAmount: data.totalAmount,
          remainingAmount: data.remainingAmount,
          paidInstallments: data.paidInstallments,
          totalInstallments: data.totalInstallments,
          viability: data.viability,
          createdAt: timestampToDate(data.createdAt),
        } as AgreementSummary;
      });
      callback(agreements);
    });
  }

  async recordPayment(
    agreementId: string,
    payment: Omit<PaymentRecord, 'id' | 'agreementId'>,
    registeredBy: string,
  ): Promise<void> {
    const agreement = await this.getAgreement(agreementId);

    const newPaidAmount = agreement.paidAmount + payment.amount;
    const newRemainingAmount = agreement.totalAmount - newPaidAmount;
    const newPaidInstallments = agreement.paidInstallments + 1;
    const isCompleted = newRemainingAmount <= 0;

    const paymentRecord: PaymentRecord = {
      ...payment,
      id: `payment_${Date.now()}`,
      agreementId,
      registeredBy,
    };

    const ref = doc(db, FIRESTORE_COLLECTIONS.AGREEMENTS, agreementId);
    await updateDoc(ref, {
      paidAmount: newPaidAmount,
      remainingAmount: Math.max(0, newRemainingAmount),
      paidInstallments: newPaidInstallments,
      status: isCompleted ? 'completed' : agreement.status,
      completedAt: isCompleted ? serverTimestamp() : null,
      paymentHistory: [...agreement.paymentHistory, paymentRecord],
      updatedAt: serverTimestamp(),
    });
  }

  async updateAgreementStatus(
    id: string,
    status: AgreementStatus,
  ): Promise<void> {
    const ref = doc(db, FIRESTORE_COLLECTIONS.AGREEMENTS, id);
    await updateDoc(ref, {
      status,
      updatedAt: serverTimestamp(),
      ...(status === 'completed' ? { completedAt: serverTimestamp() } : {}),
    });
  }

  async addWeeklyUpdate(update: Omit<WeeklyUpdate, 'registeredAt'>): Promise<void> {
    await addDoc(collection(db, FIRESTORE_COLLECTIONS.WEEKLY_UPDATES), {
      ...update,
      registeredAt: serverTimestamp(),
    });
  }
}

export const agreementsService = new AgreementsService();
