import { initializeApp }
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
    getAuth,
    onAuthStateChanged,
    signOut,
    createUserWithEmailAndPassword
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    getFirestore,
    collection,
    getDocs,
    doc,
    deleteDoc,
    updateDoc,
    addDoc
}
from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

/* =========================
   FIREBASE CONFIG
========================= */

const firebaseConfig = {

    apiKey:  "AIzaSyDHuX11F_MiWeKQA0tmmjRTWG6RwCLtaeQ",
    authDomain: "the-agri-world-feedback.firebaseapp.com",
    projectId: "the-agri-world-feedback",
    storageBucket: "the-agri-world-feedback.firebasestorage.app",
    messagingSenderId: "384852478212",
    appId: "1:384852478212:web:980d2bf00153c691942851"

};

const app = initializeApp(firebaseConfig);

const db = getFirestore(app);

const auth = getAuth(app);

/* =========================
   AUTH PROTECTION
========================= */

onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.href = "admin-login.html";

    }

});

window.addEventListener("beforeunload", async () => {

    try {

        await signOut(auth);

    } catch (error) {

        console.log(error);

    }

});

/* =========================
   LOGOUT
========================= */

document
.getElementById("logoutBtn")
?.addEventListener("click", async () => {

    await signOut(auth);

    window.location.href =
    "admin-login.html";

});

/* =========================
   LIVE DATE TIME
========================= */

function updateDateTime() {

    const now = new Date();

    const box =
    document.getElementById(
        "currentDateTime"
    );

    if (box) {

        box.textContent =
        now.toLocaleString("en-IN");

    }

}

updateDateTime();

setInterval(
    updateDateTime,
    1000
);

/* =========================
   GLOBAL VARIABLES
========================= */

const tableBody =
document.getElementById(
    "feedbackTable"
);

let allFeedbacks = [];

let filteredFeedbacks = [];

let currentPage = 1;

const rowsPerPage = 10;

let sourceChart = null;

let ratingChart = null;

/* =========================
   LOAD FEEDBACKS
========================= */

async function loadFeedbacks() {

    try {

        const snapshot =
        await getDocs(
            collection(
                db,
                "feedbacks"
            )
        );

        allFeedbacks = [];

        let totalCount = 0;
        let totalRating = 0;

        let googleCount = 0;
        let whatsappCount = 0;

        let topRatedCount = 0;
        let lowRatedCount = 0;

        snapshot.forEach((docItem) => {

            const data =
            docItem.data();

            allFeedbacks.push({

                id: docItem.id,

                ...data

            });

            totalCount++;

            totalRating +=
            Number(
                data.average || 0
            );

            if (
                data.reviewSource ===
                "Google"
            ) {

                googleCount++;

            }

            if (
                data.reviewSource ===
                "WhatsApp"
            ) {

                whatsappCount++;

            }

            if (
                Number(data.average) >= 4.5
            ) {

                topRatedCount++;

            }

            if (
                Number(data.average) < 4
            ) {

                lowRatedCount++;

            }

        });

        /* SORT LATEST FIRST */

        allFeedbacks.sort(
            (a, b) => {

                const dateA =
                a.submittedAt
                ? (
                    a.submittedAt.toDate
                    ? a.submittedAt.toDate()
                    : new Date(a.submittedAt)
                )
                : new Date(0);

                const dateB =
                b.submittedAt
                ? (
                    b.submittedAt.toDate
                    ? b.submittedAt.toDate()
                    : new Date(b.submittedAt)
                )
                : new Date(0);

                return dateB - dateA;

            }
        );

        document.getElementById(
            "totalFeedbacks"
        ).textContent =
        totalCount;

        document.getElementById(
            "avgRating"
        ).textContent =
        totalCount > 0
        ? (
            totalRating /
            totalCount
        ).toFixed(1)
        : "0";

        document.getElementById(
            "googleCount"
        ).textContent =
        googleCount;

        document.getElementById(
            "whatsappCount"
        ).textContent =
        whatsappCount;

        document.getElementById(
            "topRatedCount"
        ).textContent =
        topRatedCount;

        document.getElementById(
            "lowRatedCount"
        ).textContent =
        lowRatedCount;

        filteredFeedbacks =
        [...allFeedbacks];

        currentPage = 1;

        renderCurrentPage();

        drawSourceChart(
            googleCount,
            whatsappCount
        );

        drawRatingChart();

    }
    catch (error) {

        console.error(
            "Load Feedback Error:",
            error
        );

    }

}

/* =========================
   SOURCE CHART
========================= */

function drawSourceChart(
    googleCount,
    whatsappCount
) {

    const canvas =
    document.getElementById(
        "sourceChart"
    );

    if (
        !canvas ||
        typeof Chart ===
        "undefined"
    ) return;

    if (sourceChart) {

        sourceChart.destroy();

    }

    sourceChart =
    new Chart(canvas, {

        type: "doughnut",

        data: {

            labels: [
                "Google",
                "WhatsApp"
            ],

            datasets: [{

                data: [
                    googleCount,
                    whatsappCount
                ],

                backgroundColor: [
                    "#2E7D32",
                    "#66BB6A"
                ]

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false

        }

    });

}

/* =========================
   RATING CHART
========================= */

function drawRatingChart() {

    const canvas =
    document.getElementById(
        "ratingChart"
    );

    if (
        !canvas ||
        typeof Chart ===
        "undefined"
    ) return;

    if (ratingChart) {

        ratingChart.destroy();

    }

    let rating1 = 0;
    let rating2 = 0;
    let rating3 = 0;
    let rating4 = 0;
    let rating5 = 0;

    allFeedbacks.forEach((item) => {

        const r =
        Math.round(
            Number(
                item.average || 0
            )
        );

        if (r === 1) rating1++;
        if (r === 2) rating2++;
        if (r === 3) rating3++;
        if (r === 4) rating4++;
        if (r === 5) rating5++;

    });

    ratingChart =
    new Chart(canvas, {

        type: "bar",

        data: {

            labels: [
                "1 Star",
                "2 Star",
                "3 Star",
                "4 Star",
                "5 Star"
            ],

            datasets: [{

                label: "Feedbacks",

                data: [
                    rating1,
                    rating2,
                    rating3,
                    rating4,
                    rating5
                ],

                backgroundColor:
                "#2E7D32"

            }]

        },

        options: {

            responsive: true,

            maintainAspectRatio: false

        }

    });

}

/* =========================
   PAGINATION
========================= */

function updatePagination() {

    const totalPages =
    Math.ceil(
        filteredFeedbacks.length /
        rowsPerPage
    );

    document.getElementById(
        "pageInfo"
    ).textContent =
    `Page ${currentPage} of ${totalPages || 1}`;

}

function renderCurrentPage() {

    const start =
    (currentPage - 1) *
    rowsPerPage;

    const end =
    start + rowsPerPage;

    const pageData =
    filteredFeedbacks.slice(
        start,
        end
    );

    renderTable(pageData);

    updatePagination();

}

/* =========================
   TABLE RENDER
========================= */

function renderTable(list) {

    if (!tableBody) return;

    tableBody.innerHTML = "";

    list.forEach((data) => {

        let feedbackDate = "";

        if (data.submittedAt) {

            const date =
            data.submittedAt.toDate
            ? data.submittedAt.toDate()
            : new Date(
                data.submittedAt
            );

            feedbackDate =
            date.toLocaleDateString(
                "en-IN"
            );

        }

        tableBody.innerHTML += `

        <tr>

            <td>${feedbackDate}</td>

            <td>${data.customerName || ""}</td>

            <td>
                <a
                href="https://wa.me/91${data.mobile || ""}"
                target="_blank">
                ${data.mobile || ""}
                </a>
            </td>

            <td>${data.city || ""}</td>

            <td>${data.equipmentType || ""}</td>

            <td>${data.serviceType || ""}</td>

            <td
            style="
            color:${Number(data.average) < 4 ? 'red' : 'green'};
            font-weight:bold;
            ">
            ${data.average || ""}
            </td>

            <td>${data.recommend || ""}</td>

            <td>
            ${
                (data.comment || "").length > 40
                ? (data.comment || "").substring(0,40) + "..."
                : (data.comment || "")
            }
            </td>

            <td>${data.reviewSource || ""}</td>

            <td>

                <button
                onclick="viewFeedback('${data.id}')"
                class="edit-btn">
                View
                </button>

                <button
                onclick="editFeedback('${data.id}')"
                class="edit-btn">
                Edit
                </button>

                <button
                onclick="deleteFeedback('${data.id}')"
                class="delete-btn">
                Delete
                </button>

            </td>

        </tr>

        `;

    });

}

/* =========================
   PREVIOUS PAGE
========================= */

document
.getElementById("prevPage")
?.addEventListener(
"click",
() => {

    if (currentPage > 1) {

        currentPage--;

        renderCurrentPage();

    }

});

/* =========================
   NEXT PAGE
========================= */

document
.getElementById("nextPage")
?.addEventListener(
"click",
() => {

    const totalPages =
    Math.ceil(
        filteredFeedbacks.length /
        rowsPerPage
    );

    if (currentPage < totalPages) {

        currentPage++;

        renderCurrentPage();

    }

});

/* =========================
   MODAL
========================= */

const modal =
document.getElementById(
    "feedbackModal"
);

const modalBody =
document.getElementById(
    "modalBody"
);

document
.getElementById("closeModal")
?.addEventListener(
"click",
() => {

    modal.style.display =
    "none";

});

window.addEventListener(
"click",
(event) => {

    if (
        event.target === modal
    ) {

        modal.style.display =
        "none";

    }

});

/* =========================
   VIEW FEEDBACK
========================= */

window.viewFeedback =
function(id) {

    const feedback =
    allFeedbacks.find(
        item => item.id === id
    );

    if (!feedback) return;

    modalBody.innerHTML = `

    <p><b>Name:</b> ${feedback.customerName || ""}</p><br>

    <p><b>Mobile:</b> ${feedback.mobile || ""}</p><br>

    <p><b>City:</b> ${feedback.city || ""}</p><br>

    <p><b>Equipment:</b> ${feedback.equipmentType || ""}</p><br>

    <p><b>Service:</b> ${feedback.serviceType || ""}</p><br>

    <p><b>Rating:</b> ${feedback.average || ""}</p><br>

    <p><b>Recommend:</b> ${feedback.recommend || ""}</p><br>

    <p><b>Comment:</b> ${feedback.comment || ""}</p>

    `;

    modal.style.display =
    "block";

};

/* =========================
   EDIT FEEDBACK
========================= */

window.editFeedback =
async function(id) {

    const feedback =
    allFeedbacks.find(
        item => item.id === id
    );

    if (!feedback) return;

    const newComment =
    prompt(
        "Edit Comment",
        feedback.comment || ""
    );

    if (
        newComment === null
    ) return;

    try {

        await updateDoc(

            doc(
                db,
                "feedbacks",
                id
            ),

            {
                comment:
                newComment
            }

        );

        alert(
            "Feedback Updated Successfully"
        );

        loadFeedbacks();

    }
    catch(error) {

        console.error(error);

        alert(
            "Update Failed"
        );

    }

};

/* =========================
   DELETE FEEDBACK
========================= */

window.deleteFeedback =
async function(id) {

    const confirmDelete =
    confirm(
        "Delete this feedback?"
    );

    if (!confirmDelete) return;

    try {

        await deleteDoc(

            doc(
                db,
                "feedbacks",
                id
            )

        );

        alert(
            "Feedback Deleted Successfully"
        );

        loadFeedbacks();

    }
    catch(error) {

        console.error(error);

        alert(
            "Delete Failed"
        );

    }

};

/* =========================
   SEARCH
========================= */

const searchInput =
document.getElementById(
    "searchInput"
);

searchInput?.addEventListener(
"keyup",
function(){

    const value =
    this.value
    .toLowerCase()
    .trim();

    filteredFeedbacks =
    allFeedbacks.filter(item => {

        return (

            (item.customerName || "")
            .toLowerCase()
            .includes(value)

            ||

            (item.mobile || "")
            .toString()
            .includes(value)

        );

    });

    currentPage = 1;

    renderCurrentPage();

});

/* =========================
   RATING FILTER
========================= */

document
.getElementById(
    "ratingFilter"
)
?.addEventListener(
"change",
function(){

    const rating =
    Number(this.value);

    if(!rating){

        filteredFeedbacks =
        [...allFeedbacks];

    }
    else{

        filteredFeedbacks =
        allFeedbacks.filter(item =>

            Number(item.average)
            >= rating

        );

    }

    currentPage = 1;

    renderCurrentPage();

});

/* =========================
   DATE FILTER
========================= */

document
.getElementById(
    "filterBtn"
)

?.addEventListener(
"click",
()=>{
    const searchBtn =
document.getElementById("searchBtn");

    const fromDate =
    document.getElementById(
        "fromDate"
    ).value;

    const toDate =
    document.getElementById(
        "toDate"
    ).value;

    if(
        !fromDate ||
        !toDate
    ){

        alert(
            "Please Select Date Range"
        );

        return;

    }

    const start =
    new Date(fromDate);

    const end =
    new Date(toDate);

    end.setHours(
        23,
        59,
        59,
        999
    );

    filteredFeedbacks =
    allFeedbacks.filter(item => {

        if(
            !item.submittedAt
        ) return false;

        const itemDate =
        item.submittedAt.toDate
        ? item.submittedAt.toDate()
        : new Date(
            item.submittedAt
        );

        return (

            itemDate >= start

            &&

            itemDate <= end

        );

    });

    currentPage = 1;

    renderCurrentPage();

});

/* =========================
   RESET FILTER
========================= */

document
.getElementById(
    "resetBtn"
)
?.addEventListener(
"click",
()=>{

    document.getElementById(
        "searchInput"
    ).value = "";

    document.getElementById(
        "ratingFilter"
    ).value = "";

    document.getElementById(
        "fromDate"
    ).value = "";

    document.getElementById(
        "toDate"
    ).value = "";

    filteredFeedbacks =
    [...allFeedbacks];

    currentPage = 1;

    renderCurrentPage();

});

/* =========================
   ALL FEEDBACKS
========================= */

document
.getElementById(
    "allBtn"
)
?.addEventListener(
"click",
()=>{

    filteredFeedbacks =
    [...allFeedbacks];

    currentPage = 1;

    renderCurrentPage();

});

/* =========================
   TOP RATED
========================= */

document
.getElementById(
    "topRatedBtn"
)
?.addEventListener(
"click",
()=>{

    filteredFeedbacks =
    allFeedbacks.filter(item =>

        Number(item.average)
        >= 4.5

    );

    currentPage = 1;

    renderCurrentPage();

});

/* =========================
   LOW RATED
========================= */

document
.getElementById(
    "lowRatedBtn"
)
?.addEventListener(
"click",
()=>{

    filteredFeedbacks =
    allFeedbacks.filter(item =>

        Number(item.average)
        < 4

    );

    currentPage = 1;

    renderCurrentPage();

});

/* =========================
   EXPORT CSV
========================= */

document
.getElementById(
    "exportBtn"
)
?.addEventListener(
"click",
()=>{

    let csv =
`Date,Name,Mobile,City,Equipment,Service,Rating,Recommend,Comment,Source
`;

    allFeedbacks.forEach(item => {

        let feedbackDate = "";

        if(item.submittedAt){

            const date =
            item.submittedAt.toDate
            ? item.submittedAt.toDate()
            : new Date(
                item.submittedAt
            );

            feedbackDate =
            date.toLocaleDateString(
                "en-IN"
            );

        }

        csv +=
`"${feedbackDate}",
"${item.customerName || ""}",
"${item.mobile || ""}",
"${item.city || ""}",
"${item.equipmentType || ""}",
"${item.serviceType || ""}",
"${item.average || ""}",
"${item.recommend || ""}",
"${item.comment || ""}",
"${item.reviewSource || ""}"
\n`;

    });

    const blob =
    new Blob(
        [csv],
        {
            type:
            "text/csv"
        }
    );

    const url =
    URL.createObjectURL(
        blob
    );

    const a =
    document.createElement(
        "a"
    );

    a.href = url;

    a.download =
    "AgriWorld_Feedbacks.csv";

    a.click();

    URL.revokeObjectURL(
        url
    );

});

/* =========================
   DARK MODE
========================= */

const darkBtn =
document.getElementById(
    "darkModeBtn"
);

darkBtn?.addEventListener(
"click",
()=>{

    document.body.classList.toggle(
        "dark-mode"
    );

});

/* =========================
   EMPLOYEE TABLE
========================= */

const employeeTable =
document.getElementById("employeeTable");

/* =========================
   EMPLOYEE MODAL
========================= */

const employeeModal =
document.getElementById("employeeModal");

document
.getElementById("createEmployeeBtn")
?.addEventListener("click", () => {
    if (!employeeModal) return;
    employeeModal.style.display = "block";
});

document
.getElementById("closeEmployeeModal")
?.addEventListener("click", () => {
    if (!employeeModal) return;
    employeeModal.style.display = "none";
});

window.addEventListener("click", (e) => {
    if (e.target === employeeModal) {
        employeeModal.style.display = "none";
    }
});

/* =========================
   LOAD EMPLOYEES
========================= */

async function loadEmployees() {

    try {

        const snapshot =
        await getDocs(
            collection(db, "employees")
        );

        if (!employeeTable) return;

        employeeTable.innerHTML = "";

        snapshot.forEach((docItem) => {

            const emp = docItem.data();

            // ✅ SHOW ONLY ACTIVE
            if (emp.status !== "active") return;

            employeeTable.innerHTML += `
            <tr>
                <td>${emp.name}</td>
                <td>${emp.email}</td>
                <td>${emp.role}</td>
                <td style="color:green;font-weight:bold">
                    ${emp.status}
                </td>
                <td>
                    <button class="edit-btn"
                        onclick="editEmployee('${docItem.id}')">
                        Edit
                    </button>

                    <button class="delete-btn"
                        onclick="deleteEmployee('${docItem.id}')">
                        Delete
                    </button>
                </td>
            </tr>
            `;
        });

    } catch (error) {
        console.error("Load Employee Error:", error);
    }
}

/* =========================
   CREATE EMPLOYEE
========================= */

document
.getElementById("saveEmployeeBtn")
?.addEventListener("click", async () => {

    const name =
    document.getElementById("employeeName").value.trim();

    const email =
    document.getElementById("employeeEmail").value.trim();

    const password =
    document.getElementById("employeePassword").value.trim();

    if (!name || !email || !password) {
        alert("Please fill all fields");
        return;
    }

    try {

        const userCredential =
        await createUserWithEmailAndPassword(
            auth, email, password
        );

        await addDoc(
            collection(db, "employees"),
            {
                uid: userCredential.user.uid,
                name,
                email,
                role: "employee",
                status: "active",
                createdAt: new Date()
            }
        );

        alert("Employee Created");

        employeeModal.style.display = "none";

        document.getElementById("employeeName").value = "";
        document.getElementById("employeeEmail").value = "";
        document.getElementById("employeePassword").value = "";

        loadEmployees();

    } catch (error) {
        console.error(error);
        alert(error.message);
    }
});

/* =========================
   DELETE EMPLOYEE
========================= */

window.deleteEmployee = async function(id) {

    const confirmDelete =
    confirm("Deactivate this employee?");

    if (!confirmDelete) return;

    try {

        await updateDoc(
            doc(db, "employees", id),
            { status: "inactive" }
        );

        alert("Employee set to inactive");

        loadEmployees();

    } catch (error) {
        console.error(error);
        alert("Failed to update");
    }
};

/* =========================
   EDIT EMPLOYEE
========================= */

window.editEmployee = async function(id) {

    try {

        const docRef =
        doc(db, "employees", id);

        const snapshot =
        await getDocs(
            collection(db, "employees")
        );

        let emp = null;

        snapshot.forEach(d => {
            if (d.id === id) emp = d.data();
        });

        if (!emp) return;

        const name =
        prompt("Edit Name", emp.name);

        if (name === null) return;

        const role =
        prompt("Edit Role (admin / employee)", emp.role);

        if (role === null) return;

        const status =
        prompt("Status (active / inactive)", emp.status);

        if (status === null) return;

        await updateDoc(docRef, {
            name: name.trim(),
            role: role.trim(),
            status: status.trim()
        });

        alert("Employee Updated");

        loadEmployees();

    } catch (error) {
        console.error(error);
        alert("Update Failed");
    }
};


/* =========================
   PAGE NAVIGATION
========================= */

const dashboardBtn =
document.getElementById("dashboardBtn");

const employeeBtn =
document.getElementById("employeeBtn");

employeeBtn.onclick = function(){

    alert("Employee Click Working");

};

console.log(employeeBtn);

const allBtn =
document.getElementById("allBtn");

const analyticsSection =
document.getElementById("analyticsSection");

const employeeSection =
document.getElementById("employeeSection");

const feedbackSection =
document.getElementById("feedbackSection");

employeeBtn?.addEventListener("click",()=>{

    analyticsSection.style.display = "none";

    employeeSection.style.display = "block";

    feedbackSection.style.display = "none";

});

employeeBtn?.addEventListener("click",()=>{

    analyticsSection.style.display = "none";

    employeeSection.style.display = "block";

    feedbackSection.style.display = "none";

});

/* DEFAULT */

dashboardCards.style.display = "grid";
analyticsSection.style.display = "block";
employeeSection.style.display = "none";
feedbackSection.style.display = "none";

/* DASHBOARD */

dashboardBtn?.addEventListener("click",()=>{

    dashboardCards.style.display = "grid";

    analyticsSection.style.display = "block";

    employeeSection.style.display = "none";

    feedbackSection.style.display = "none";

});

/* EMPLOYEES */

employeeBtn?.addEventListener("click",()=>{

    dashboardCards.style.display = "none";

    analyticsSection.style.display = "none";

    employeeSection.style.display = "block";

    feedbackSection.style.display = "none";

});

/* ALL FEEDBACKS */

allBtn?.addEventListener("click",()=>{

    dashboardCards.style.display = "none";

    analyticsSection.style.display = "none";

    employeeSection.style.display = "none";

    feedbackSection.style.display = "block";

});


/* =========================
   INITIAL LOAD
========================= */

window.addEventListener(
"DOMContentLoaded",
()=>{

    loadFeedbacks();
    loadEmployees();

});