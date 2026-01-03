import { getFirestore, doc, getDoc, updateDoc } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBcR9UTb1-43l9KDcrOsu5elwiEO-04sUY",
  authDomain: "smart-fix-f0963.firebaseapp.com",
  projectId: "smart-fix-f0963",
  storageBucket: "smart-fix-f0963.appspot.com",
  messagingSenderId: "667289386135",
  appId: "1:667289386135:android:8466aa66c2bddacdf17dd2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/**
 * Verifies the OTP for a given user ID.
 * @param uid - The user ID associated with the OTP
 * @param enteredOtp - The OTP entered by the user
 */
const verifyOtp = async (uid: string, enteredOtp: string) => {
  try {
    const docRef = doc(db, 'otp_verification', uid);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return { success: false, message: 'OTP not found' };
    }

    const data = docSnap.data();
    const currentTime = Date.now();

    if (currentTime > data.expiry) {
      return { success: false, message: 'OTP expired' };
    }

    if (data.otp !== enteredOtp) {
      return { success: false, message: 'Invalid OTP' };
    }

    await updateDoc(docRef, { otp: '', used: true });

    return { success: true, message: 'OTP verified successfully' };
  } catch (error) {
    console.error('verifyOtp error:', error);
    return { success: false, message: 'Verification failed. Please try again.' };
  }
};

export default verifyOtp;
