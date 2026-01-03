import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';

// Your Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyBcR9UTb1-43l9KDcrOsu5elwiEO-04sUY",
    authDomain: "smart-fix-f0963.firebaseapp.com",          // <- projectId + .firebaseapp.com
    projectId: "smart-fix-f0963",
    storageBucket: "smart-fix-f0963.appspot.com",           // <- projectId + .appspot.com
    messagingSenderId: "667289386135",
    appId: "1:667289386135:android:8466aa66c2bddacdf17dd2"
  };

// Initialize Firebase app only once
const app = initializeApp(firebaseConfig);

// Get Firestore instance
const db = getFirestore(app);

const generateOtp = async (id: any) => {
    const otp = Math.floor(1000 + Math.random() * 9000).toString(); // generates 4-digit OTP

  const expiry = Date.now() + 5 * 60 * 1000;

  await setDoc(doc(db, 'otp_verification', id), {
    otp,
    createdAt: Date.now(),
    expiry,
  });

  return otp;
};

export default generateOtp