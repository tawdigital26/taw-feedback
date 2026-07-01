import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDHuX11F_MiWeKQA0tmmjRTWG6RwCLtaeQ",
  authDomain: "the-agri-world-feedback.firebaseapp.com",
  projectId: "the-agri-world-feedback",
  storageBucket: "the-agri-world-feedback.firebasestorage.app",
  messagingSenderId: "384852478212",
  appId: "1:384852478212:web:980d2bf00153c691942851"
};

const app  = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db   = getFirestore(app);

document.getElementById('loginBtn').addEventListener('click', async () => {
  const email    = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value.trim();
  const errorEl  = document.getElementById('error');

  errorEl.textContent = '';

  if (!email || !password) {
    errorEl.textContent = 'Please enter email and password.';
    return;
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Check if this email is in "employees" collection
    const empSnap = await getDocs(collection(db, 'employees'));
    let isEmployee = false;

    empSnap.forEach(docItem => {
      if (docItem.data().email === user.email) isEmployee = true;
    });

    if (!isEmployee) {
      // Admin trying to login via employee page → redirect them
      errorEl.textContent = 'This is employee portal. Admins please use Admin Login.';
      return;
    }

    // Employee confirmed → go to employee dashboard
    window.location.href = 'employee.html';

  } catch (error) {
    console.error(error);
    errorEl.textContent = 'Invalid Email or Password.';
  }
});
