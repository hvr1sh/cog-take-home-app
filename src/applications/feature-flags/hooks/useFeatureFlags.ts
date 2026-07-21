import { useState, useEffect } from 'react';
import { FeatureFlag } from '../types';
import { mockFeatureFlags } from '../mockData';

export function useFeatureFlags() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);
  const [error] = useState<Error | null>(null);

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setFlags(mockFeatureFlags);
      setLoading(false);
    }, 500);
  }, []);

  return { flags, loading, error };
}
