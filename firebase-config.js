import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCtb9i-vTz2W8g2nbfJqxYGEphmeJ32w7Y",
  authDomain: "bwrwsai.firebaseapp.com",
  projectId: "bwrwsai",
  storageBucket: "bwrwsai.appspot.com",
  messagingSenderId: "782123757031",
  appId: "1:782123757031:web:9165b772993f8441fba142"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);