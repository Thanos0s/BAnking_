import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCD1Qcah8mA4_SBIUWAQ5m31Zyq_LKMERU",
  authDomain: "banking-king-6971a.firebaseapp.com",
  projectId: "banking-king-6971a",
  storageBucket: "banking-king-6971a.firebasestorage.app",
  messagingSenderId: "684557496975",
  appId: "1:684557496975:web:695449c3639f77d908b6fa",
  measurementId: "G-T8XXTB0H82"
};

let app, analytics, db, auth;

try {
  // Initialize Firebase
  app = initializeApp(firebaseConfig);
  
  // Analytics can fail if API is blocked/disabled
  try { analytics = getAnalytics(app); } catch (e) { console.warn("Analytics disabled."); }
  
  // Firestore will fail if API is not enabled in project
  try { db = getFirestore(app); } catch (e) { console.error("Firestore API disabled. Using Backend Mock Fallback."); }
  
  // Auth usually works even if Firestore is down
  try { auth = getAuth(app); } catch (e) { console.error("Auth failed."); }

} catch (err) {
  console.error("Firebase initialization failed completely:", err);
}

export { db, auth, analytics };
