import { useEffect, useState } from 'react';
import { getTransactionHistory } from '../services/api';

const DEMO_USER_ID = 'guardian_demo_user';

/**
 * useTransactions — real-time polling for the user's transactions (Backend Fallback version).
 * Returns { transactions, loading, error }
 */
export function useTransactions(maxCount = 20) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchTxs() {
      try {
        const data = await getTransactionHistory(DEMO_USER_ID, maxCount);
        if (isMounted) {
          if (data.success) {
            const txs = (data.transactions || []).map((tx) => ({
              ...tx,
              // Backend preserves original data, we just format dates for UI
              time: tx.timestamp ? new Date(tx.timestamp).toLocaleTimeString('en-US', { hour12: false }) : 'Just now',
              date: tx.timestamp ? new Date(tx.timestamp).toLocaleDateString('en-IN') : '—',
            }));
            setTransactions(txs);
          } else {
            setError(data.error);
          }
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          console.error('useTransactions error:', err);
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchTxs();
    const interval = setInterval(fetchTxs, 5000); // Poll every 5s for the demo

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [maxCount]);

  return { transactions, loading, error };
}
