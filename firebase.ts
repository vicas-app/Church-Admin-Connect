import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBrJpAmBRhQcqGFmvb5XnDmPl_v57E9KfI",
  authDomain: "morpheus-74ec5.firebaseapp.com",
  databaseURL: "https://morpheus-74ec5-default-rtdb.firebaseio.com",
  projectId: "morpheus-74ec5",
  storageBucket: "morpheus-74ec5.appspot.com",
  messagingSenderId: "581078758434",
  appId: "1:581078758434:web:d68a5d8a70dfecd72d067b",
  measurementId: "G-Y1Y85W93ZJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const database = getDatabase(app);
