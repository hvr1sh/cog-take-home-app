import { useState, useEffect } from 'react';
import { KYCRecord } from '../types';
import { mockKYCRecords } from '../mockData';

export function useKYCData() {
  const [data, setData] = useState<KYCRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error] = useState<Error | null>(null);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setData(mockKYCRecords);
      setLoading(false);
    }, 500);
  }, []);

  return { data, loading, error };
}
