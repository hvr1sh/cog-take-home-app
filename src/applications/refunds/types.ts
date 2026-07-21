export interface RefundRequest {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: 'credit_card' | 'debit_card' | 'bank_transfer' | 'paypal' | 'stripe';
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'processed';
  createdAt: string;
  priority: 'low' | 'medium' | 'high';
  notes?: string;
}

export interface RefundStats {
  totalRequests: number;
  pendingAmount: number;
  processedAmount: number;
  averageProcessingTime: number;
}
