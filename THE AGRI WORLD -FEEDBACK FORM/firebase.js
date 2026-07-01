// Firebase SDK
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getFirestore,
  collection,
  addDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDHuX11F_MiWeKQA0tmmjRTWG6RwCLtaeQ",
  authDomain: "the-agri-world-feedback.firebaseapp.com",
  projectId: "the-agri-world-feedback",
  storageBucket: "the-agri-world-feedback.firebasestorage.app",
  messagingSenderId: "384852478212",
  appId: "1:384852478212:web:980d2bf00153c691942851",
  measurementId: "G-0EF756LX2N"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db, collection, addDoc };