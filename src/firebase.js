import { initializeApp } from "firebase/app";
import { getAnalytics, isSupported } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore/lite";

const firebaseConfig = {
  apiKey: "AIzaSyDfLAlshiINBCasElHdiI_gd35yHkJv3uY",
  authDomain: "mansoor-portfolio-1a1cb.firebaseapp.com",
  projectId: "mansoor-portfolio-1a1cb",
  storageBucket: "mansoor-portfolio-1a1cb.firebasestorage.app",
  messagingSenderId: "920651578896",
  appId: "1:920651578896:web:a9fd9c4298713bf9da5495",
  measurementId: "G-7EKWYRNMY4",
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

export const analyticsPromise =
  typeof window !== "undefined"
    ? isSupported()
        .then((supported) => (supported ? getAnalytics(app) : null))
        .catch(() => null)
    : Promise.resolve(null);
