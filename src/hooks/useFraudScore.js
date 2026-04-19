import { useState, useCallback } from 'react';
import { explainScore } from '../services/api';

const DEMO_USER_ID = 'guardian_demo_user';

/**
 * useFraudScore — fetches AI explanation for a given transaction.
 * Returns { explanation, loading, error, fetchExplanation }
 */
export function useFraudScore() {
  const [explanation, setExplanation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchExplanation = useCallback(async (txId) => {
    setLoading(true);
    setError(null);
    setExplanation(null);
    try {
      const res = await explainScore(DEMO_USER_ID, txId);
      setExplanation(res.explanation);
    } catch (err) {
      setError('Failed to fetch AI explanation.');
    } finally {
      setLoading(false);
    }
  }, []);

  return { explanation, loading, error, fetchExplanation };
}
