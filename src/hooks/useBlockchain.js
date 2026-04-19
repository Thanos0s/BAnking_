import { useState, useCallback } from 'react';
import { approveBeneficiary } from '../services/api';

const DEMO_USER_ID = 'guardian_demo_user';

/**
 * useBlockchain — wraps the approveBeneficiary function with state management.
 * Returns { result, loading, error, registerBeneficiary }
 */
export function useBlockchain() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const registerBeneficiary = useCallback(async (accountNo, name) => {
    setLoading(true);
    setResult(null);
    setError(null);
    try {
      const res = await approveBeneficiary(DEMO_USER_ID, accountNo, name);
      setResult(res);
      return res;
    } catch (err) {
      setError('Blockchain write failed.');
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, registerBeneficiary };
}
