// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
	apiKey: "AIzaSyC_mNdQOcvuDbQtZpLKCP0NBAXfQkGkWLs",
	authDomain: "runn-io-5cf42.firebaseapp.com",
	projectId: "runn-io-5cf42",
	storageBucket: "runn-io-5cf42.firebasestorage.app",
	messagingSenderId: "759903266372",
	appId: "1:759903266372:web:150ea4040d5049f1ac3e11",
	measurementId: "G-R25NG0N1Y9"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);