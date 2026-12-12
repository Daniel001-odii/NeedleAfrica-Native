import axiosInstance from '../lib/axios';

export interface PaygBundle {
  id: string;
  bundleId: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  customers: number;
  orders: number;
  invoices: number;
  templates: number;
  catalogue: number;
  isActive: boolean;
  isPopular: boolean;
  sortOrder: number;
}

export interface PaygCreditSummary {
  isPro: boolean;
  plan: string;
  balances: {
    customers: number;
    orders: number;
    invoices: number;
    templates: number;
    catalogue: number;
  };
  currentCounts: {
    customers: number;
    orders: number;
    invoices: number;
    templates: number;
    catalogue: number;
  };
  lifetimeCreated: {
    customers: number;
    orders: number;
    invoices: number;
    templates: number;
    catalogue: number;
  };
}

export interface InitiatePaygResponse {
  authorizationUrl: string;
  reference: string;
  accessCode: string;
  bundle: PaygBundle;
}

export interface VerifyPaygResponse {
  status: 'success' | 'failed';
  reference: string;
  bundleName: string;
  amount: number;
  credits: {
    customers: number;
    orders: number;
    invoices: number;
    templates: number;
    catalogue: number;
  };
}

export interface PaygTransaction {
  id: string;
  bundleId: string;
  bundleName?: string;
  paystackReference: string;
  amount: number;
  currency: string;
  status: string;
  channel?: string;
  paidAt?: string;
  createdAt: string;
}

class PaygService {
  /**
   * Fetch all available PAYG bundles
   */
  async getBundles(): Promise<PaygBundle[]> {
    const response = await axiosInstance.get('/payg/bundles');
    return response.data.data;
  }

  /**
   * Fetch user's current credit balance & usage
   */
  async getBalance(): Promise<PaygCreditSummary> {
    const response = await axiosInstance.get('/payg/balance');
    return response.data.data;
  }

  /**
   * Initialize a Paystack payment for a bundle
   */
  async initialize(
    bundleId: string,
    callbackUrl?: string
  ): Promise<InitiatePaygResponse> {
    const response = await axiosInstance.post('/payg/initialize', {
      bundleId,
      callbackUrl,
    });
    return response.data.data;
  }

  /**
   * Verify a Paystack transaction after completion
   */
  async verify(reference: string): Promise<VerifyPaygResponse> {
    const response = await axiosInstance.post('/payg/verify', {
      reference,
    });
    return response.data.data;
  }

  /**
   * Get transaction history for current user
   */
  async getTransactions(): Promise<PaygTransaction[]> {
    const response = await axiosInstance.get('/payg/transactions');
    return response.data.data;
  }
}

export const paygService = new PaygService();

