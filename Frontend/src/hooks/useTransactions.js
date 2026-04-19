import { useEffect, useState } from 'react';
import { db } from '../services/firebase';
import { collection, query, where, orderBy, limit, onSnapshot } from 'firebase/firestore';

const DEMO_USER_ID = 'guardian_demo_user';

/**
 * useTransactions — real-time Firestore listener for the user's transactions.
 * Returns { transactions, loading, error }
 */
export function useTransactions(maxCount = 20) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, 'transactions'),
      where('user_id', '==', DEMO_USER_ID),
      orderBy('timestamp', 'desc'),
      limit(maxCount)
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const txs = snap.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
          time: doc.data().timestamp?.toDate().toLocaleTimeString('en-US', { hour12: false }) || 'Just now',
          date: doc.data().timestamp?.toDate().toLocaleDateString('en-IN') || '—',
        }));
        setTransactions(txs);
        setLoading(false);
      },
      (err) => {
        console.error('useTransactions error:', err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsub();
  }, [maxCount]);

  return { transactions, loading, error };
}
