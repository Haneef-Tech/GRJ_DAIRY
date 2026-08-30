// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCV8Qam7NKLHKQOhpZTNDRlmMPLRdr3JNU",
  authDomain: "grj-dairy.firebaseapp.com",
  projectId: "grj-dairy",
  storageBucket: "grj-dairy.firebasestorage.app",
  messagingSenderId: "608701607267",
  appId: "1:608701607267:web:ae3218c1b865c574897756"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export default app;