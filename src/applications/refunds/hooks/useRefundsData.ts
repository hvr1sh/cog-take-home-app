import { useState, useEffect } from 'react';
import { RefundRequest, RefundStats } from '../types';
import { mockRefundRequests, mockRefundStats } from '../mockData';

export function useRefundsData() {
  const [requests, setRequests] = useState<RefundRequest[]>([]);
  const [stats] = useState<RefundStats>(mockRefundStats);
  const [loading, setLoading] = useState(true);
  const [error] = useState<Error | null>(null);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setRequests(mockRefundRequests);
      setLoading(false);
    }, 500);
  }, []);

  return { requests, stats, loading, error };
}
