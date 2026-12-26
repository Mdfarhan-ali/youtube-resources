// CampusDesk frontend. Update API_BASE to match your Java backend.
const API_BASE = "http://localhost:8080/api/students";

let students = [];

const $ = (id) => document.getElementById(id);

const table = $("studentTable");
const modal = $("studentModal");
const form = $("studentForm");

// Escape HTML to prevent HTML injection
function escapeHtml(value = "") {
    return String(value).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    }[c]));
}

// Generate student initials
function initials(name = "") {
    return (
        name.trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((x) => x[0] || "")
            .join("")
            .toUpperCase() || "ST"
    );
}

// Display toast notification
function showToast(message) {
    const toast = $("toast");

    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => toast.classList.remove("show"), 2600);
}

// Update backend connection status
function setConnection(connected) {
    $("connectionLabel").textContent = connected
        ? "Backend connected"
        : "Backend not connected";

    $("connectionLabel").previousElementSibling.style.background =
        connected ? "#25b887" : "#e4a13a";
}

// Normalize student data received from the backend
function normalizeStudent(s) {
    return {
        id: s.id,
        name: s.name ?? "",
        email: s.email ?? "",
        course: s.course ?? "",
        phone: s.phone ?? "",
        marks: Number(s.marks ?? 0)
    };
}

// Reusable API request function
async function request(url, options = {}) {
    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        }
    });

    if (!response.ok) {
        let message = `Request failed (${response.status})`;

        try {
            const body = await response.json();
            message = body.message || body.error || message;
        } catch { }

        throw new Error(message);
    }

    if (response.status === 204) {
        return null;
    }

    return response.json();
}

// Load all students from the backend
async function loadStudents() {
    table.innerHTML = `
        <tr>
            <td colspan="7" class="empty-cell">
                Loading student records...
            </td>
        </tr>
    `;

    try {
        const data = await request(API_BASE);

        students = (
            Array.isArray(data) ? data : data.content || []
        ).map(normalizeStudent);

        setConnection(true);

        renderStudents();
        updateStats();

    } catch (error) {
        students = [];

        setConnection(false);
        updateStats();

        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-cell">
                    Could not load records.
                    Start your Java backend and check the API URL.
                    <br>
                    <small>${escapeHtml(error.message)}</small>
                </td>
            </tr>
        `;

        $("recordCount").textContent = "API unavailable";
    }
}

// Render students in the HTML table
function renderStudents() {
    const term = $("searchInput").value.trim().toLowerCase();

    const filtered = students.filter((s) =>
        [s.name, s.email, s.course, String(s.id)].some((v) =>
            String(v).toLowerCase().includes(term)
        )
    );

    $("recordCount").textContent =
        `${filtered.length} record${filtered.length === 1 ? "" : "s"}`;

    $("tableFooterText").textContent =
        `Showing ${filtered.length} of ${students.length} students`;

    if (!filtered.length) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-cell">
                    ${
                        students.length
                            ? "No students match your search."
                            : "No student records yet. Add your first student."
                    }
                </td>
            </tr>
        `;

        return;
    }

    table.innerHTML = filtered.map((s) => `
        <tr>
            <td>
                <div class="student-cell">
                    <div class="student-avatar">
                        ${escapeHtml(initials(s.name))}
                    </div>

                    <div>
                        <div class="student-name">
                            ${escapeHtml(s.name)}
                        </div>

                        <div class="student-email">
                            ${escapeHtml(s.email)}
                        </div>
                    </div>
                </div>
            </td>

            <td>
                <span class="id-pill">
                    STU-${String(s.id).padStart(3, "0")}
                </span>
            </td>

            <td>${escapeHtml(s.course)}</td>

            <td>${escapeHtml(s.email)}</td>

            <td>
                <span class="marks">
                    ${s.marks}%
                </span>
            </td>

            <td>
                <span class="status">
                    ${s.marks >= 40 ? "Active" : "Review"}
                </span>
            </td>

            <td>
                <div class="row-actions">
                    <button class="action-btn" data-edit="${escapeHtml(s.id)}">
                        Edit
                    </button>

                    <button class="action-btn" data-delete="${escapeHtml(s.id)}">
                        Delete
                    </button>
                </div>
            </td>
        </tr>
    `).join("");
}

// Update dashboard statistics
function updateStats() {
    $("totalStudents").textContent = students.length;

    const avg = students.length
        ? students.reduce((sum, s) => sum + s.marks, 0) / students.length
        : 0;

    $("averageMarks").textContent = students.length
        ? `${avg.toFixed(1)}%`
        : "—";

    const top = students.length
        ? [...students].sort((a, b) => b.marks - a.marks)[0]
        : null;

    $("topPerformer").textContent = top ? top.name : "—";

    $("topPerformerMarks").textContent = top
        ? `${top.marks}% marks`
        : "Based on total marks";
}

// Open student modal for adding or editing
function openModal(student = null) {
    form.reset();

    $("formError").textContent = "";
    $("studentId").value = student?.id ?? "";

    $("modalTitle").textContent = student
        ? "Update student"
        : "Add new student";

    $("saveBtn").textContent = student
        ? "Update student"
        : "Save student";

    ["name", "email", "course", "phone", "marks"].forEach((key) => {
        $(key).value = student?.[key] ?? "";
    });

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");

    $("name").focus();
}

// Close student modal
function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
}

// Event listeners
$("addStudentBtn").addEventListener("click", () => openModal());

$("closeModal").addEventListener("click", closeModal);

$("cancelBtn").addEventListener("click", closeModal);

$("refreshBtn").addEventListener("click", loadStudents);

$("searchInput").addEventListener("input", renderStudents);

// Close modal when clicking outside
modal.addEventListener("click", (e) => {
    if (e.target === modal) {
        closeModal();
    }
});

// Close modal using Escape key
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
        closeModal();
    }
});

// Handle Edit and Delete button clicks
table.addEventListener("click", async (e) => {
    const editId = e.target.dataset.edit;
    const deleteId = e.target.dataset.delete;

    // Edit student
    if (editId) {
        const student = students.find(
            (s) => String(s.id) === String(editId)
        );

        if (student) {
            openModal(student);
        }
    }

    // Delete student
    if (deleteId) {
        const student = students.find(
            (s) => String(s.id) === String(deleteId)
        );

        if (
            !student ||
            !confirm(`Delete ${student.name}'s record? This cannot be undone.`)
        ) {
            return;
        }

        try {
            await request(
                `${API_BASE}/${encodeURIComponent(deleteId)}`,
                { method: "DELETE" }
            );

            showToast("Student deleted successfully.");

            await loadStudents();

        } catch (error) {
            showToast(error.message);
        }
    }
});

// Handle Add and Update student form submission
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    $("formError").textContent = "";

    const id = $("studentId").value;

    const payload = {
        name: $("name").value.trim(),
        email: $("email").value.trim(),
        course: $("course").value.trim(),
        phone: $("phone").value.trim(),
        marks: Number($("marks").value)
    };

    // Validate student marks
    if (payload.marks < 0 || payload.marks > 100) {
        $("formError").textContent =
            "Marks must be between 0 and 100.";

        return;
    }

    // Disable button while saving
    $("saveBtn").disabled = true;
    $("saveBtn").textContent = "Saving...";

    try {
        await request(
            id
                ? `${API_BASE}/${encodeURIComponent(id)}`
                : API_BASE,
            {
                method: id ? "PUT" : "POST",
                body: JSON.stringify(payload)
            }
        );

        closeModal();

        showToast(
            id
                ? "Student updated successfully."
                : "Student added successfully."
        );

        await loadStudents();

    } catch (error) {
        $("formError").textContent = error.message;

    } finally {
        $("saveBtn").disabled = false;

        $("saveBtn").textContent = id
            ? "Update student"
            : "Save student";
    }
});

// Initialize application
loadStudents();