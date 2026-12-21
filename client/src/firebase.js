import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyAr8LVYW-g5C6hssbruD04XRQH_jNepxkk",
  authDomain: "quizmaster-cf3eb.firebaseapp.com",
  projectId: "quizmaster-cf3eb",
  storageBucket: "quizmaster-cf3eb.firebasestorage.app",
  messagingSenderId: "1073404975513",
  appId: "1:1073404975513:web:46a6193bcdd8cc16b8db08"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();