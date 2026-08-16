/* =====================================================
   DIU BUSCARE
   BUS SERVICE COMPLAINT MANAGEMENT SYSTEM
===================================================== */

const STORAGE_KEY = "diuBusCareComplaints";
const ADMIN_SESSION = "diuBusCareAdmin";


/* =====================================================
   BASIC STORAGE FUNCTIONS
===================================================== */

function getComplaints() {

    try {

        return JSON.parse(
            localStorage.getItem(STORAGE_KEY) || "[]"
        );

    } catch (error) {

        return [];

    }
}


function saveComplaints(complaints) {

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(complaints)
    );

}


/* =====================================================
   COMPLAINT ID
===================================================== */

function generateComplaintId() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    const day = String(
        date.getDate()
    ).padStart(2, "0");

    const random = Math.floor(
        100 + Math.random() * 900
    );

    return `DIU-BC-${year}${month}${day}-${random}`;

}


/* =====================================================
   DATE FORMAT
===================================================== */

function formatDate(date) {

    if (!date) {
        return "N/A";
    }

    const d = new Date(date);

    if (isNaN(d.getTime())) {
        return date;
    }

    return d.toLocaleDateString(
        "en-GB",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


/* =====================================================
   STATUS CLASS
===================================================== */

function getStatusClass(status) {

    if (status === "Pending") {
        return "pending";
    }

    if (status === "Under Review") {
        return "review";
    }

    if (status === "Action Taken") {
        return "action";
    }

    if (status === "Resolved") {
        return "resolved";
    }

    return "pending";

}


/* =====================================================
   STUDENT COMPLAINT SUBMISSION
===================================================== */

function setupComplaintForm() {

    const form = document.getElementById(
        "complaintForm"
    );

    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const complaint = {

                id: generateComplaintId(),

                studentName:
                    document.getElementById(
                        "studentName"
                    ).value.trim(),

                studentId:
                    document.getElementById(
                        "studentId"
                    ).value.trim(),

                email:
                    document.getElementById(
                        "studentEmail"
                    ).value.trim(),

                phone:
                    document.getElementById(
                        "studentPhone"
                    ).value.trim(),

                route:
                    document.getElementById(
                        "busRoute"
                    ).value,

                busNumber:
                    document.getElementById(
                        "busNumber"
                    ).value.trim(),

                type:
                    document.getElementById(
                        "complaintType"
                    ).value,

                incidentDate:
                    document.getElementById(
                        "incidentDate"
                    ).value,

                description:
                    document.getElementById(
                        "complaintDescription"
                    ).value.trim(),

                status:
                    "Pending",

                createdAt:
                    new Date().toISOString()

            };


            /* Get previous complaints */

            const complaints =
                getComplaints();


            /* Add new complaint */

            complaints.unshift(
                complaint
            );


            /* Save to browser */

            saveComplaints(
                complaints
            );


            /* Show success */

            showSuccessMessage(
                complaint
            );


            /* Clear form */

            form.reset();

        }
    );

}


/* =====================================================
   SUCCESS MESSAGE
===================================================== */

function showSuccessMessage(
    complaint
) {

    const box =
        document.getElementById(
            "complaintSuccess"
        );

    if (!box) {
        return;
    }


    box.classList.remove(
        "hidden"
    );


    box.innerHTML = `

        <div
            class="complaint-card resolved"
        >

            <div class="complaint-top">

                <div>

                    <div
                        style="
                            color:#079b52;
                            font-weight:800;
                            font-size:16px;
                        "
                    >
                        ✅ Complaint Submitted Successfully
                    </div>


                    <div
                        class="complaint-id"
                        style="margin-top:8px;"
                    >
                        ${complaint.id}
                    </div>

                </div>


                <span class="status pending">
                    Pending
                </span>

            </div>


            <p
                style="
                    margin-top:15px;
                    color:#667085;
                    font-size:14px;
                "
            >
                Your complaint has been submitted successfully.
                Please save the Complaint ID to track its progress.
            </p>


            <button
                type="button"
                onclick="copyComplaintId('${complaint.id}')"
                style="
                    margin-top:15px;
                    border:none;
                    background:#1266d6;
                    color:white;
                    padding:10px 15px;
                    border-radius:7px;
                    cursor:pointer;
                    font-weight:700;
                "
            >
                📋 Copy Complaint ID
            </button>

        </div>

    `;


    box.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* =====================================================
   COPY ID
===================================================== */

function copyComplaintId(id) {

    if (
        navigator.clipboard &&
        navigator.clipboard.writeText
    ) {

        navigator.clipboard.writeText(id);

        alert(
            "Complaint ID copied successfully!"
        );

    } else {

        alert(
            "Your Complaint ID is: " + id
        );

    }

}


/* =====================================================
   STUDENT TRACKING
===================================================== */

function setupTracking() {

    const button =
        document.getElementById(
            "trackButton"
        );

    const input =
        document.getElementById(
            "trackComplaintId"
        );


    if (!button || !input) {
        return;
    }


    button.addEventListener(
        "click",
        function () {

            trackComplaint(
                input.value.trim()
            );

        }
    );


    input.addEventListener(
        "keypress",
        function (event) {

            if (event.key === "Enter") {

                trackComplaint(
                    input.value.trim()
                );

            }

        }
    );


    /* Track ID from URL */

    const params =
        new URLSearchParams(
            window.location.search
        );

    const id =
        params.get("id");


    if (id) {

        input.value = id;

        trackComplaint(id);

    }

}


/* =====================================================
   TRACK COMPLAINT
===================================================== */

function trackComplaint(id) {

    const result =
        document.getElementById(
            "trackingResult"
        );


    if (!result) {
        return;
    }


    if (!id) {

        result.innerHTML = `

            <div
                style="
                    background:#fff4e5;
                    color:#8a6200;
                    padding:15px;
                    border-radius:8px;
                    text-align:center;
                "
            >
                Please enter your Complaint ID.
            </div>

        `;

        return;

    }


    const complaints =
        getComplaints();


    const complaint =
        complaints.find(
            function (item) {

                return (
                    item.id.toLowerCase() ===
                    id.toLowerCase()
                );

            }
        );


    if (!complaint) {

        result.innerHTML = `

            <div
                style="
                    background:#ffe7e9;
                    color:#b42318;
                    padding:15px;
                    border-radius:8px;
                    text-align:center;
                "
            >

                ❌ Complaint not found.

                <br>

                Please check your Complaint ID.

            </div>

        `;

        return;

    }


    displayTracking(
        complaint
    );

}


/* =====================================================
   TRACKING DISPLAY
===================================================== */

function displayTracking(
    complaint
) {

    const result =
        document.getElementById(
            "trackingResult"
        );


    const statuses = [
        "Pending",
        "Under Review",
        "Action Taken",
        "Resolved"
    ];


    const currentIndex =
        statuses.indexOf(
            complaint.status
        );


    let timeline = "";


    statuses.forEach(
        function (status, index) {

            const completed =
                index <= currentIndex;


            timeline += `

                <div
                    style="
                        text-align:center;
                    "
                >

                    <div
                        style="
                            width:35px;
                            height:35px;
                            margin:auto;
                            border-radius:50%;
                            display:flex;
                            align-items:center;
                            justify-content:center;

                            background:
                            ${
                                completed
                                ? "#1266d6"
                                : "#e5eaf0"
                            };

                            color:
                            ${
                                completed
                                ? "#ffffff"
                                : "#667085"
                            };

                            font-weight:800;
                        "
                    >
                        ${completed ? "✓" : index + 1}
                    </div>


                    <small
                        style="
                            display:block;
                            margin-top:6px;

                            color:
                            ${
                                completed
                                ? "#1266d6"
                                : "#667085"
                            };

                            font-weight:
                            ${
                                completed
                                ? "700"
                                : "400"
                            };
                        "
                    >
                        ${status}
                    </small>

                </div>

            `;

        }
    );


    result.innerHTML = `

        <div
            class="
                complaint-card
                ${
                    complaint.status === "Resolved"
                    ? "resolved"
                    : ""
                }
            "
        >

            <div class="complaint-top">

                <div>

                    <div class="complaint-id">
                        ${complaint.id}
                    </div>

                    <h3
                        style="
                            color:#082b57;
                            margin-top:5px;
                        "
                    >
                        ${complaint.type}
                    </h3>

                </div>


                <span
                    class="
                        status
                        ${getStatusClass(
                            complaint.status
                        )}
                    "
                >
                    ${complaint.status}
                </span>

            </div>


            <div
                style="
                    display:grid;
                    grid-template-columns:
                        repeat(3,1fr);
                    gap:15px;
                    margin-top:20px;
                "
            >

                <div>

                    <small style="color:#667085;">
                        Student
                    </small>

                    <strong style="display:block;">
                        ${complaint.studentName}
                    </strong>

                </div>


                <div>

                    <small style="color:#667085;">
                        Student ID
                    </small>

                    <strong style="display:block;">
                        ${complaint.studentId}
                    </strong>

                </div>


                <div>

                    <small style="color:#667085;">
                        Bus Route
                    </small>

                    <strong style="display:block;">
                        ${complaint.route}
                    </strong>

                </div>


                <div>

                    <small style="color:#667085;">
                        Bus Number
                    </small>

                    <strong style="display:block;">
                        ${complaint.busNumber}
                    </strong>

                </div>


                <div>

                    <small style="color:#667085;">
                        Incident Date
                    </small>

                    <strong style="display:block;">
                        ${formatDate(
                            complaint.incidentDate
                        )}
                    </strong>

                </div>


                <div>

                    <small style="color:#667085;">
                        Complaint Type
                    </small>

                    <strong style="display:block;">
                        ${complaint.type}
                    </strong>

                </div>

            </div>


            <div
                style="
                    margin-top:20px;
                    padding:15px;
                    background:#f6f8fb;
                    border-radius:7px;
                "
            >

                <small style="color:#667085;">
                    Complaint Description
                </small>

                <p style="margin-top:5px;">
                    ${complaint.description}
                </p>

            </div>


            <div
                style="
                    margin-top:25px;
                "
            >

                <strong
                    style="color:#082b57;"
                >
                    Complaint Progress
                </strong>


                <div
                    style="
                        display:grid;
                        grid-template-columns:
                            repeat(4,1fr);
                        gap:10px;
                        margin-top:15px;
                    "
                >

                    ${timeline}

                </div>

            </div>

        </div>

    `;

}


/* =====================================================
   ADMIN LOGIN
===================================================== */

function setupAdminLogin() {

    const form =
        document.getElementById(
            "adminLoginForm"
        );


    if (!form) {
        return;
    }


    form.addEventListener(
        "submit",
        function (event) {

            event.preventDefault();


            const username =
                document.getElementById(
                    "adminUsername"
                ).value.trim();


            const password =
                document.getElementById(
                    "adminPassword"
                ).value;


            const error =
                document.getElementById(
                    "loginError"
                );


            if (
                username === "admin" &&
                password === "admin123"
            ) {

                sessionStorage.setItem(
                    ADMIN_SESSION,
                    "true"
                );


                if (error) {

                    error.classList.add(
                        "hidden"
                    );

                }


                showDashboard();

            } else {

                if (error) {

                    error.classList.remove(
                        "hidden"
                    );

                }

            }

        }
    );

}


/* =====================================================
   SHOW ADMIN DASHBOARD
===================================================== */

function showDashboard() {

    const login =
        document.getElementById(
            "adminLogin"
        );

    const dashboard =
        document.getElementById(
            "adminDashboard"
        );


    if (!login || !dashboard) {
        return;
    }


    login.classList.add(
        "hidden"
    );


    dashboard.classList.remove(
        "hidden"
    );


    renderAdmin();

}


/* =====================================================
   ADMIN LOGOUT
===================================================== */

function setupLogout() {

    const button =
        document.getElementById(
            "logoutButton"
        );


    if (!button) {
        return;
    }


    button.addEventListener(
        "click",
        function () {

            sessionStorage.removeItem(
                ADMIN_SESSION
            );

            window.location.reload();

        }
    );

}


/* =====================================================
   CHECK ADMIN SESSION
===================================================== */

function checkAdminSession() {

    const dashboard =
        document.getElementById(
            "adminDashboard"
        );


    if (!dashboard) {
        return;
    }


    if (
        sessionStorage.getItem(
            ADMIN_SESSION
        ) === "true"
    ) {

        showDashboard();

    }

}


/* =====================================================
   ADMIN FILTERS
===================================================== */

function setupAdminFilters() {

    const search =
        document.getElementById(
            "adminSearch"
        );

    const status =
        document.getElementById(
            "statusFilter"
        );

    const route =
        document.getElementById(
            "routeFilter"
        );


    if (search) {

        search.addEventListener(
            "input",
            renderAdmin
        );

    }


    if (status) {

        status.addEventListener(
            "change",
            renderAdmin
        );

    }


    if (route) {

        route.addEventListener(
            "change",
            renderAdmin
        );

    }

}


/* =====================================================
   RENDER ADMIN
===================================================== */

function renderAdmin() {

    const list =
        document.getElementById(
            "adminComplaintList"
        );


    if (!list) {
        return;
    }


    const complaints =
        getComplaints();


    updateStats(
        complaints
    );


    const search =
        (
            document.getElementById(
                "adminSearch"
            )?.value || ""
        )
        .toLowerCase()
        .trim();


    const status =
        document.getElementById(
            "statusFilter"
        )?.value || "all";


    const route =
        document.getElementById(
            "routeFilter"
        )?.value || "all";


    const filtered =
        complaints.filter(
            function (item) {

                const text = `

                    ${item.id}
                    ${item.studentName}
                    ${item.studentId}
                    ${item.route}
                    ${item.busNumber}
                    ${item.type}

                `.toLowerCase();


                const searchMatch =
                    !search ||
                    text.includes(search);


                const statusMatch =
                    status === "all" ||
                    item.status === status;


                const routeMatch =
                    route === "all" ||
                    item.route === route;


                return (
                    searchMatch &&
                    statusMatch &&
                    routeMatch
                );

            }
        );


    if (
        filtered.length === 0
    ) {

        list.innerHTML = `

            <div
                style="
                    text-align:center;
                    padding:50px;
                    background:white;
                    border:1px solid #dce4ef;
                    border-radius:10px;
                    color:#667085;
                "
            >

                🔎

                <br><br>

                No complaints found.

            </div>

        `;

        return;

    }


    list.innerHTML =
        filtered.map(
            createAdminCard
        ).join("");

}


/* =====================================================
   ADMIN STATISTICS
===================================================== */

function updateStats(
    complaints
) {

    const total =
        complaints.length;


    const pending =
        complaints.filter(
            item =>
                item.status === "Pending"
        ).length;


    const review =
        complaints.filter(
            item =>
                item.status === "Under Review"
        ).length;


    const resolved =
        complaints.filter(
            item =>
                item.status === "Resolved"
        ).length;


    const totalBox =
        document.getElementById(
            "totalComplaints"
        );

    const pendingBox =
        document.getElementById(
            "pendingComplaints"
        );

    const reviewBox =
        document.getElementById(
            "reviewComplaints"
        );

    const resolvedBox =
        document.getElementById(
            "resolvedComplaints"
        );


    if (totalBox)
        totalBox.textContent = total;

    if (pendingBox)
        pendingBox.textContent = pending;

    if (reviewBox)
        reviewBox.textContent = review;

    if (resolvedBox)
        resolvedBox.textContent = resolved;

}


/* =====================================================
   ADMIN COMPLAINT CARD
===================================================== */

function createAdminCard(
    complaint
) {

    return `

        <div
            class="
                admin-complaint
                ${getStatusClass(
                    complaint.status
                )}
            "
        >

            <div class="admin-top">

                <div>

                    <strong
                        style="
                            color:#1266d6;
                        "
                    >
                        #${complaint.id}
                    </strong>


                    <span
                        class="
                            status
                            ${getStatusClass(
                                complaint.status
                            )}
                        "
                        style="
                            margin-left:8px;
                        "
                    >
                        ${complaint.status}
                    </span>

                </div>


                <small
                    style="
                        color:#667085;
                    "
                >
                    ${formatDate(
                        complaint.incidentDate
                    )}
                </small>

            </div>


            <div class="admin-meta">


                <div class="meta-box">

                    <small>
                        Student
                    </small>

                    <strong>
                        ${complaint.studentName}
                    </strong>

                </div>


                <div class="meta-box">

                    <small>
                        Student ID
                    </small>

                    <strong>
                        ${complaint.studentId}
                    </strong>

                </div>


                <div class="meta-box">

                    <small>
                        Complaint
                    </small>

                    <strong>
                        ${complaint.type}
                    </strong>

                </div>


                <div class="meta-box">

                    <small>
                        Route
                    </small>

                    <strong>
                        ${complaint.route}
                    </strong>

                </div>

            </div>


            <div
                style="
                    background:#f6f8fb;
                    padding:13px;
                    border-radius:7px;
                    color:#475467;
                    font-size:13px;
                "
            >

                ${complaint.description}

            </div>


            <div class="admin-actions">

                <label
                    style="
                        font-size:12px;
                        font-weight:700;
                    "
                >
                    Update Status:
                </label>


                <select
                    onchange="
                        updateStatus(
                            '${complaint.id}',
                            this.value
                        )
                    "
                >

                    <option
                        value="Pending"
                        ${
                            complaint.status === "Pending"
                            ? "selected"
                            : ""
                        }
                    >
                        Pending
                    </option>


                    <option
                        value="Under Review"
                        ${
                            complaint.status === "Under Review"
                            ? "selected"
                            : ""
                        }
                    >
                        Under Review
                    </option>


                    <option
                        value="Action Taken"
                        ${
                            complaint.status === "Action Taken"
                            ? "selected"
                            : ""
                        }
                    >
                        Action Taken
                    </option>


                    <option
                        value="Resolved"
                        ${
                            complaint.status === "Resolved"
                            ? "selected"
                            : ""
                        }
                    >
                        Resolved
                    </option>

                </select>


                <button
                    type="button"
                    class="delete-btn"
                    onclick="
                        deleteComplaint(
                            '${complaint.id}'
                        )
                    "
                >
                    🗑 Delete
                </button>


                <button
                    type="button"
                    onclick="
                        viewComplaint(
                            '${complaint.id}'
                        )
                    "
                    style="
                        border:none;
                        background:#e8f2ff;
                        color:#1266d6;
                        padding:9px 13px;
                        border-radius:6px;
                        font-weight:700;
                        cursor:pointer;
                    "
                >
                    👁 View
                </button>

            </div>

        </div>

    `;

}


/* =====================================================
   UPDATE STATUS
===================================================== */

function updateStatus(
    id,
    newStatus
) {

    const complaints =
        getComplaints();


    const complaint =
        complaints.find(
            item => item.id === id
        );


    if (!complaint) {
        return;
    }


    complaint.status =
        newStatus;


    complaint.updatedAt =
        new Date().toISOString();


    saveComplaints(
        complaints
    );


    renderAdmin();

}


/* =====================================================
   DELETE
===================================================== */

function deleteComplaint(
    id
) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this complaint?"
        );


    if (!confirmDelete) {
        return;
    }


    const complaints =
        getComplaints().filter(
            item => item.id !== id
        );


    saveComplaints(
        complaints
    );


    renderAdmin();

}


/* =====================================================
   VIEW
===================================================== */

function viewComplaint(
    id
) {

    const complaint =
        getComplaints().find(
            item => item.id === id
        );


    if (!complaint) {
        return;
    }


    alert(

        "COMPLAINT DETAILS\n\n" +

        "Complaint ID: " +
        complaint.id +

        "\n\nStudent: " +
        complaint.studentName +

        "\nStudent ID: " +
        complaint.studentId +

        "\nEmail: " +
        complaint.email +

        "\nPhone: " +
        complaint.phone +

        "\n\nRoute: " +
        complaint.route +

        "\nBus: " +
        complaint.busNumber +

        "\nType: " +
        complaint.type +

        "\nStatus: " +
        complaint.status +

        "\n\nDescription:\n" +
        complaint.description

    );

}


/* =====================================================
   START APPLICATION
===================================================== */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        setupComplaintForm();

        setupTracking();

        setupAdminLogin();

        setupLogout();

        setupAdminFilters();

        checkAdminSession();

    }
);