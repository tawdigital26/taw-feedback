// ===== THE AGRI WORLD - EMPLOYEE PANEL JS =====
// VIEW ONLY — No edit, delete, or create permissions

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* ===== FIREBASE CONFIG ===== */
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

/* ===== STATE ===== */
let allFeedbacks = [];
let filteredFeedbacks = [];
let currentPage = 1;
const rowsPerPage = 10;

/* ===== DATE TIME ===== */
function updateDateTime() {
  const box = document.getElementById("currentDateTime");
  if (box) box.textContent = new Date().toLocaleString("en-IN");
}
setInterval(updateDateTime, 1000);
updateDateTime();

/* ===== AUTH CHECK ===== */
onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "employee-login.html";
    return;
  }

  let isEmployee = false;
  let employeeName = user.email.split("@")[0];

  try {
    const empSnap = await getDocs(collection(db, "employees"));

    empSnap.forEach(docItem => {
      const data = docItem.data();
      if (data.email === user.email) {
        isEmployee = true;
        employeeName = data.name || employeeName;
      }
    });

    if (!isEmployee) {
      alert("Access Denied. Admin cannot access Employee Panel.");
      await signOut(auth);
      window.location.href = "employee-login.html";
      return;
    }

  } catch (err) {
    console.warn("Employee check error:", err);
  }

  // Show employee name
  const welcomeEl = document.getElementById("welcomeText");
  if (welcomeEl) welcomeEl.textContent = `Welcome, ${employeeName}`;

  // 🔥 MAIN FIX — LOAD FEEDBACKS HERE
  await loadFeedbacks();
});

/* ===== LOAD FEEDBACKS ===== */
async function loadFeedbacks() {
  try {
    const snapshot = await getDocs(collection(db, "feedbacks"));

    allFeedbacks = [];
    snapshot.forEach(docItem => {
      allFeedbacks.push({ id: docItem.id, ...docItem.data() });
    });

    filteredFeedbacks = [...allFeedbacks];
    currentPage = 1;
    updateCards();
    renderTable();

  } catch (err) {
    console.error("Load feedbacks error:", err);
  }
}

/* ===== UPDATE CARDS ===== */
function updateCards() {
  const total = filteredFeedbacks.length;
  const avg = total
    ? (filteredFeedbacks.reduce((s, f) => s + Number(f.average || 0), 0) / total).toFixed(1)
    : "0";

  document.getElementById("myTotal").textContent = total;
  document.getElementById("myAvg").textContent = avg;
  document.getElementById("myTop").textContent =
    filteredFeedbacks.filter(f => Number(f.average) >= 4.5).length;
  document.getElementById("myLow").textContent =
    filteredFeedbacks.filter(f => Number(f.average) < 4).length;
}

/* ===== WHATSAPP LINK ===== */
function getWhatsAppLink(mobile) {
  if (!mobile) return "-";
  const clean = mobile.toString().replace(/\D/g, "");
  return `
    <a href="https://wa.me/91${clean}" target="_blank" onclick="event.stopPropagation()">
      ${mobile}
    </a>`;
}

/* ===== RENDER TABLE ===== */
function renderTable() {
  const tbody = document.getElementById("feedbackTable");
  tbody.innerHTML = "";

  if (filteredFeedbacks.length === 0) {
    tbody.innerHTML = `
      <tr><td colspan="10" style="text-align:center">No feedbacks found</td></tr>`;
    return;
  }

  const start = (currentPage - 1) * rowsPerPage;
  const pageData = filteredFeedbacks.slice(start, start + rowsPerPage);

  pageData.forEach(fb => {
    const d = fb.submittedAt?.toDate ? fb.submittedAt.toDate() : new Date(fb.submittedAt);
    const stars = "⭐".repeat(Math.round(fb.average || 0));

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${d ? d.toLocaleDateString("en-IN") : "-"}</td>
      <td>${fb.customerName || "-"}</td>
      <td>${getWhatsAppLink(fb.mobile)}</td>
      <td>${fb.city || "-"}</td>
      <td>${fb.equipmentType || "-"}</td>
      <td>${fb.serviceType || "-"}</td>
      <td>${stars} ${(fb.average || 0).toFixed(1)}</td>
      <td>${fb.recommend || "-"}</td>
      <td>${fb.comment || "-"}</td>
      <td>${fb.reviewSource || "-"}</td>
    `;
    tbody.appendChild(row);
  });
}
document.addEventListener("DOMContentLoaded", () => {
  const darkBtn = document.getElementById("darkModeBtn");

  if (!darkBtn) return;

  const saved = localStorage.getItem("darkMode");
  if (saved === "true") {
    document.body.classList.add("dark-mode");
    darkBtn.textContent = "☀️ Light Mode";
  }

  darkBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    darkBtn.textContent = isDark ? "☀️ Light Mode" : "🌙 Dark Mode";
    localStorage.setItem("darkMode", isDark);
  });
});


/* ===== BACK BUTTON → SESSION EXPIRE ===== */

// push dummy state when dashboard loads
window.history.pushState({ page: "dashboard" }, "", window.location.href);

window.addEventListener("popstate", async (event) => {

  // BACK button pressed
  alert("Session expired. Please login again.");

  try {
    await signOut(auth);
  } catch (e) {}

  // hard redirect (cannot come back)
  window.location.replace("employee-login.html");
});

/* ===== LOGOUT ===== */
document.getElementById("logoutBtn").addEventListener("click", async () => {
  if (confirm("Are you sure you want to logout?")) {
    await signOut(auth);
    window.location.href = "employee-login.html";
  }
});