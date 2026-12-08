
// Get HTML elements
const sidebar = document.getElementById("sidebar");
const menuToggle = document.getElementById("menuToggle");

const issueModal = document.getElementById("issueModal");
const openModal = document.getElementById("openModal");
const quickReport = document.getElementById("quickReport");
const closeModal = document.getElementById("closeModal");

const issueForm = document.getElementById("issueForm");
const issueTable = document.getElementById("issueTable");

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");

const toast = document.getElementById("toast");

// Mobile sidebar
menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
});

// Close sidebar when clicking a navigation link
document.querySelectorAll(".nav-link").forEach(link => {
    link.addEventListener("click", () => {
        sidebar.classList.remove("open");
    });
});

// Modal open
function showModal() {
    issueModal.classList.add("show");
}

openModal.addEventListener("click", showModal);
quickReport.addEventListener("click", showModal);

// Modal close
closeModal.addEventListener("click", () => {
    issueModal.classList.remove("show");
});

issueModal.addEventListener("click", (event) => {
    if (event.target === issueModal) {
        issueModal.classList.remove("show");
    }
});

// Toast message
function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// Get status from table
function getStatus(row) {
    return row.querySelector("td:last-child").textContent.trim();
}

// Search and filter
function filterIssues() {
    const searchValue = searchInput.value.toLowerCase();
    const selectedStatus = statusFilter.value;

    const rows = issueTable.querySelectorAll("tr");
    let visibleCount = 0;

    rows.forEach(row => {
        const rowText = row.textContent.toLowerCase();
        const rowStatus = getStatus(row);

        const matchesSearch = rowText.includes(searchValue);

        const matchesStatus =
            selectedStatus === "All" ||
            rowStatus === selectedStatus;

        if (matchesSearch && matchesStatus) {
            row.style.display = "";
            visibleCount++;
        } else {
            row.style.display = "none";
        }
    });

    document.getElementById("tableCount").textContent =
        `Showing ${visibleCount} issues`;
}

searchInput.addEventListener("input", filterIssues);
statusFilter.addEventListener("change", filterIssues);

// Quick filter buttons
function filterStatus(status) {
    statusFilter.value = status;
    filterIssues();

    document.getElementById("issues").scrollIntoView({
        behavior: "smooth"
    });
}

// Add new issue
issueForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const title = document.getElementById("issueTitle").value.trim();
    const building = document.getElementById("buildingSelect").value;
    const reportedBy = document.getElementById("reportedBy").value.trim();
    const priority = document.getElementById("prioritySelect").value;

    if (!title || !building || !reportedBy) {
        showToast("Please complete all required fields.");
        return;
    }

    const issueId = "#SB" +
        String(issueTable.rows.length + 1).padStart(3, "0");

    const currentDate = new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });

    const priorityClass = priority.toLowerCase();

    // Create a new table row safely
    const row = document.createElement("tr");

    const values = [
        issueId,
        title,
        building,
        reportedBy,
        currentDate
    ];

    values.forEach(value => {
        const cell = document.createElement("td");
        cell.textContent = value;
        row.appendChild(cell);
    });

    const priorityCell = document.createElement("td");
    const priorityBadge = document.createElement("span");

    priorityBadge.className = `priority ${priorityClass}`;
    priorityBadge.textContent = priority;

    priorityCell.appendChild(priorityBadge);
    row.appendChild(priorityCell);

    const statusCell = document.createElement("td");
    const statusBadge = document.createElement("span");

    statusBadge.className = "status pending";
    statusBadge.textContent = "Pending";

    statusCell.appendChild(statusBadge);
    row.appendChild(statusCell);

    issueTable.prepend(row);

    // Update dashboard
    updateStatistics();

    // Reset and close form
    issueForm.reset();
    issueModal.classList.remove("show");

    // Reset filters and search
    searchInput.value = "";
    statusFilter.value = "All";

    filterIssues();

    showToast("New issue reported successfully!");
});

// Update statistics
function updateStatistics() {
    const rows = Array.from(issueTable.querySelectorAll("tr"));

    let pending = 0;
    let resolved = 0;

    rows.forEach(row => {
        const status = getStatus(row);

        if (status === "Pending") {
            pending++;
        }

        if (status === "Resolved") {
            resolved++;
        }
    });

    document.getElementById("totalIssues").textContent = rows.length + 44;
    document.getElementById("pendingIssues").textContent = pending;
    document.getElementById("resolvedIssues").textContent = resolved;
}

// Initialize
filterIssues();
