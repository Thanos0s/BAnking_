// Import the functions you need from the SDKs you need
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

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);
const auth = getAuth(app);

export { db, auth, analytics };
