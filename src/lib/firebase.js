// // Import the functions you need from the SDKs you need
// import { initializeApp } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
// // TODO: Add SDKs for Firebase products that you want to use
// // https://firebase.google.com/docs/web/setup#available-libraries

// // Your web app's Firebase configuration
// // For Firebase JS SDK v7.20.0 and later, measurementId is optional
// const firebaseConfig = {
//   apiKey: "AIzaSyApirYnlF0augHvBA3sv4ho_6V-VGpPY4U",
//   authDomain: "farmer-query-system-1a090.firebaseapp.com",
//   projectId: "farmer-query-system-1a090",
//   storageBucket: "farmer-query-system-1a090.firebasestorage.app",
//   messagingSenderId: "710430474193",
//   appId: "1:710430474193:web:e32056332e2fd31730eaf0",
//   measurementId: "G-RF3G0M43W6"
// };

// // Initialize Firebase
// const app = initializeApp(firebaseConfig);
// const analytics = getAnalytics(app);



import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyApirYnlF0augHvBA3sv4ho_6V-VGpPY4U",
  authDomain: "farmer-query-system-1a090.firebaseapp.com",
  projectId: "farmer-query-system-1a090",
  storageBucket: "farmer-query-system-1a090.firebasestorage.app",
  messagingSenderId: "710430474193",
  appId: "1:710430474193:web:e32056332e2fd31730eaf0"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);