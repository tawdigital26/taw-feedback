import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDHuX11F_MiWeKQA0tmmjRTWG6RwCLtaeQ",
  authDomain: "the-agri-world-feedback.firebaseapp.com",
  projectId: "the-agri-world-feedback",
  storageBucket: "the-agri-world-feedback.firebasestorage.app",
  messagingSenderId: "384852478212",
  appId: "1:384852478212:web:980d2bf00153c691942851"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

document.getElementById("loginBtn")
.addEventListener("click", async () => {

    const email =
    document.getElementById("email").value;

    const password =
    document.getElementById("password").value;

    try {

        await signInWithEmailAndPassword(
            auth,
            email,
            password
        );

        alert("Login Successful");

        window.location.href =
        "admin.html";

    } catch (error) {

        document.getElementById("error")
        .innerText =
        "Invalid Email or Password";

        console.error(error);
    }

});