import { Agreement } from '../../types/agreement.types';

export interface StormAgreementPayload {
  externalPartnerId: string;
  partnerName: string;
  totalDebit: number;
  installments: number;
  installmentAmount: number;
  agreementType: 'PRODUCAO' | 'PIX';
  createdAt: string;
}

export interface StormSyncResult {
  success: boolean;
  externalId?: string;
  error?: string;
}

export interface ExternalSystemAdapter {
  syncAgreement(agreement: Agreement): Promise<StormSyncResult>;
  fetchPartner(partnerCode: string): Promise<{ name: string; id: string } | null>;
}

class StormAdapter implements ExternalSystemAdapter {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  async syncAgreement(agreement: Agreement): Promise<StormSyncResult> {
    const payload = this.mapToStormPayload(agreement);

    try {
      const response = await fetch(`${this.baseUrl}/agreements`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const error = await response.text();
        return { success: false, error };
      }

      const data = await response.json();
      return { success: true, externalId: data.id };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  }

  async fetchPartner(partnerCode: string): Promise<{ name: string; id: string } | null> {
    try {
      const response = await fetch(`${this.baseUrl}/partners/${partnerCode}`, {
        headers: { Authorization: `Bearer ${this.apiKey}` },
      });

      if (!response.ok) return null;

      const data = await response.json();
      return { name: data.name, id: data.id };
    } catch {
      return null;
    }
  }

  private mapToStormPayload(agreement: Agreement): StormAgreementPayload {
    return {
      externalPartnerId: agreement.partnerCode,
      partnerName: agreement.partnerName,
      totalDebit: agreement.totalAmount,
      installments: agreement.totalInstallments,
      installmentAmount: agreement.installmentAmount,
      agreementType: agreement.type === 'pix' ? 'PIX' : 'PRODUCAO',
      createdAt: agreement.createdAt.toISOString(),
    };
  }
}

// Factory — swap baseUrl/apiKey from env when ready
export function createStormAdapter(): ExternalSystemAdapter {
  const baseUrl = process.env.STORM_API_URL ?? 'https://api.storm.placeholder.com/v1';
  const apiKey = process.env.STORM_API_KEY ?? '';
  return new StormAdapter(baseUrl, apiKey);
}
