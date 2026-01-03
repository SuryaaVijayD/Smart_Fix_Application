import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBcR9UTb1-43l9KDcrOsu5elwiEO-04sUY",
  authDomain: "smart-fix-f0963.firebaseapp.com",          // <- projectId + .firebaseapp.com
  projectId: "smart-fix-f0963",
  storageBucket: "smart-fix-f0963.appspot.com",           // <- projectId + .appspot.com
  messagingSenderId: "667289386135",
  appId: "1:667289386135:android:8466aa66c2bddacdf17dd2"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
