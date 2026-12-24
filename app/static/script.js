let currentPage = 1;
const recordsPerPage = 5;

let allHistoryRecords = [];
let currentSort = "newest";
let searchQuery = "";

async function loadDashboard() {
    try {

document.getElementById("records-info").textContent =
    "Loading dashboard...";

document.getElementById("records-info").classList.add("loading");

        const response = await fetch("/dashboard-data");

        if (!response.ok) {
            throw new Error("Failed to load dashboard data");
        }

        const data = await response.json();

document.getElementById("last-updated").textContent =
    "Last Updated: " + new Date().toLocaleString();

        allHistoryRecords = data.recent_history;

        // Update dashboard statistics
        document.getElementById("total-comparisons").textContent =
            data.total_comparisons;

        document.getElementById("breaking-changes").textContent =
            data.breaking_comparisons;

        document.getElementById("compatible-comparisons").textContent =
            data.compatible_comparisons;

// Calculate Overall Compatibility Percentage
const compatibilityPercentage =
    data.total_comparisons > 0
        ? (data.compatible_comparisons / data.total_comparisons) * 100
        : 0;

document.getElementById("compatibility-percentage").textContent =
    compatibilityPercentage.toFixed(1) + "%";

// Update Comparison Statistics Chart
const total = data.total_comparisons;
const breaking = data.breaking_comparisons;
const compatible = data.compatible_comparisons;

const breakingPercentage =
    total > 0 ? (breaking / total) * 100 : 0;

const compatiblePercentage =
    total > 0 ? (compatible / total) * 100 : 0;

document.getElementById("breaking-chart-bar").style.width =
    breakingPercentage + "%";

document.getElementById("compatible-chart-bar").style.width =
    compatiblePercentage + "%";

document.getElementById("breaking-chart-value").textContent =
    `${breaking} (${breakingPercentage.toFixed(1)}%)`;

document.getElementById("compatible-chart-value").textContent =
    `${compatible} (${compatiblePercentage.toFixed(1)}%)`;

// Update comparison history table
        const table = document.getElementById("history-table");

        table.innerHTML = "";

        // Filter records using the search query
let filteredRecords = allHistoryRecords.filter(record => {
    const searchText = searchQuery.toLowerCase();

    return (
        String(record.id).includes(searchText) ||
        String(record.old_version).toLowerCase().includes(searchText) ||
        String(record.new_version).toLowerCase().includes(searchText) ||
        String(record.compatibility_status).toLowerCase().includes(searchText)
    );
});

// Sort filtered records
filteredRecords.sort((a, b) => {
    if (currentSort === "newest") return b.id - a.id;
    if (currentSort === "oldest") return a.id - b.id;

    if (currentSort === "breaking") {
        return a.compatibility_status === "BREAKING"
            ? -1 : b.compatibility_status === "BREAKING" ? 1 : b.id - a.id;
    }

    if (currentSort === "compatible") {
        return a.compatibility_status === "COMPATIBLE"
            ? -1 : b.compatibility_status === "COMPATIBLE" ? 1 : b.id - a.id;
    }

    return 0;
});

// Display records for the current page
const startIndex = (currentPage - 1) * recordsPerPage;
const endIndex = startIndex + recordsPerPage;

const pageRecords = filteredRecords.slice(startIndex, endIndex);

pageRecords.forEach(record => {
            const row = document.createElement("tr");
            row.style.cursor = "pointer";

row.addEventListener("click", function () {

    document.querySelectorAll("#history-table tr").forEach(
        previousRow => previousRow.classList.remove("selected-row")
    );

    row.classList.add("selected-row");

    document.getElementById("selected-record-message").textContent =
        `You selected Comparison #${record.id} (${record.old_version} → ${record.new_version})`;

    loadComparisonDetails(record.id);
});

            row.innerHTML = `
                <td>${record.id}</td>
                <td>${record.old_version}</td>
                <td>${record.new_version}</td>
                <td>
    ${record.compatibility_status === "BREAKING"
        ? '<span class="status-badge breaking">BREAKING</span>'
        : '<span class="status-badge compatible">COMPATIBLE</span>'}
</td>
                <td>${new Date(record.created_at).toLocaleString()}</td>
            `;

                        table.appendChild(row);
        });

        // Update pagination information
        const totalPages = Math.max(
    1,
    Math.ceil(filteredRecords.length / recordsPerPage)
);

if (currentPage > totalPages) {
    currentPage = totalPages;
}

        document.getElementById("page-info").textContent =
            `Page ${currentPage} of ${totalPages}`;

        document.getElementById("previous-page").disabled =
            currentPage === 1;

        document.getElementById("next-page").disabled =
            currentPage >= totalPages;

        // Update records information
const displayedStart = filteredRecords.length === 0
    ? 0
    : startIndex + 1;

const displayedEnd = Math.min(
    endIndex,
    filteredRecords.length
);

document.getElementById("records-info").textContent =
    `Showing ${displayedStart}–${displayedEnd} of ${filteredRecords.length} comparisons`;

document.getElementById("records-info").classList.remove("loading");

// Update no-results message
document.getElementById("no-search-results").style.display =
    filteredRecords.length === 0 ? "block" : "none";

    } catch (error) {
    console.error("Dashboard loading error:", error);

    const table = document.getElementById("history-table");

    table.innerHTML = `
    <tr>
        <td colspan="5" style="text-align: center; padding: 25px;">
            <p style="color: #dc2626; font-weight: bold; margin-bottom: 15px;">
                Unable to load dashboard data. Please try again.
            </p>
            <button onclick="loadDashboard()"
                style="background-color: #172554; color: white; border: none; padding: 10px 22px; border-radius: 6px; cursor: pointer;">
                Retry
            </button>
        </td>
    </tr>
`;

    document.getElementById("records-info").textContent =
        "Dashboard data unavailable";

    document.getElementById("page-info").textContent =
        "Unable to load";
}
}

// Load and display comparison details
async function loadComparisonDetails(historyId) {

    try {
        const response = await fetch(`/history/${historyId}`);

        if (!response.ok) {
            throw new Error("Failed to load comparison details");
        }

        const data = await response.json();

        const details = data.comparison_result;

        const detailsContent = document.getElementById("details-content");

        detailsContent.innerHTML = `
            <div class="detail-card">
                <h3>Version Information</h3>
                <p><strong>History ID:</strong> ${data.id}</p>
                <p><strong>Old Version:</strong> ${data.old_version}</p>
                <p><strong>New Version:</strong> ${data.new_version}</p>
                <p><strong>Status:</strong> ${data.compatibility_status}</p>
                <p><strong>Created At:</strong> ${new Date(data.created_at).toLocaleString()}</p>
            </div>

            <div class="detail-card">
                <h3>Field Changes</h3>
                <p><strong>Removed Fields:</strong> ${details.removed_fields.join(", ") || "None"}</p>
                <p><strong>Added Fields:</strong> ${details.added_fields.join(", ") || "None"}</p>
                <p><strong>Type Changes:</strong> ${details.type_changes.length}</p>
            </div>

            <div class="detail-card">
                <h3>Required Field Changes</h3>
                <p><strong>Newly Required:</strong> ${details.newly_required.join(", ") || "None"}</p>
                <p><strong>Removed Required:</strong> ${details.removed_required.join(", ") || "None"}</p>
                <p><strong>No Longer Required:</strong> ${details.no_longer_required.join(", ") || "None"}</p>
            </div>

            <div class="detail-card">
                <h3>Breaking Changes</h3>
                ${
                    details.breaking_changes.length
                    ? details.breaking_changes.map(change =>
                        `<p><strong>${change.field}:</strong> ${change.reason}</p>`
                    ).join("")
                    : "<p>None</p>"
                }
            </div>

            <div class="detail-card">
                <h3>Non-Breaking Changes</h3>
                ${
                    details.non_breaking_changes.length
                    ? details.non_breaking_changes.map(change =>
                        `<p><strong>${change.field}:</strong> ${change.reason}</p>`
                    ).join("")
                    : "<p>None</p>"
                }
            </div>
        `;

        document.getElementById("comparison-details").style.display = "block";
        const detailsSection = document.getElementById("comparison-details");

detailsSection.classList.remove("show-details");

// Restart the animation
void detailsSection.offsetWidth;

detailsSection.classList.add("show-details");

        document.getElementById("comparison-details").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error("Comparison details error:", error);
        alert("Unable to load comparison details. Please try again.");
    }
}

// Load and display comparison details
async function loadComparisonDetails(historyId) {
    try {
        document.getElementById("details-content").innerHTML = `
            <div class="details-loading">
                <div class="loading-spinner"></div>
                <p>Loading comparison details...</p>
            </div>
        `;

        document.getElementById("comparison-details").style.display = "block";

        const response = await fetch(`/history/${historyId}`);

        if (!response.ok) {
            throw new Error("Failed to load comparison details");
        }

        const data = await response.json();
        const details = data.comparison_result;

// Download Comparison Report
document.getElementById("download-report").onclick = function () {

    const report = JSON.stringify(data, null, 4);

    const blob = new Blob([report], {
        type: "application/json"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = `comparison-report-${data.id}.json`;

    link.click();

    URL.revokeObjectURL(url);
};

// Download PDF Report
document.getElementById("download-pdf").onclick = function () {

    const reportWindow = window.open("", "_blank");

    reportWindow.document.write(`
<html>
<head>
    <title>API Contract Guardian Report</title>

    <style>
        @page {
            margin: 25mm;
        }

        body {
            font-family: Arial, sans-serif;
            color: #1e293b;
            margin: 0;
            line-height: 1.6;
        }

        .header {
            background: #172554;
            color: white;
            padding: 25px;
            text-align: center;
        }

        .header h1 {
            margin: 0;
            font-size: 25px;
        }

        .header p {
            margin: 5px 0 0;
            color: #dbeafe;
        }

        .content {
            padding: 25px;
        }

        .summary {
            display: flex;
            gap: 15px;
            margin: 20px 0;
        }

        .summary-card {
            flex: 1;
            padding: 15px;
            background: #eff6ff;
            border: 1px solid #bfdbfe;
            border-radius: 8px;
            text-align: center;
        }

        .summary-card h3 {
            font-size: 13px;
            margin: 0;
            color: #475569;
        }

        .summary-card p {
            font-size: 22px;
            font-weight: bold;
            margin: 8px 0 0;
        }

        .section {
            margin-top: 25px;
            page-break-inside: avoid;
        }

        .section h2 {
            color: #1d4ed8;
            border-bottom: 2px solid #bfdbfe;
            padding-bottom: 7px;
        }

        .status {
            font-weight: bold;
            color: ${data.compatibility_status === "BREAKING" ? "#dc2626" : "#16a34a"};
        }

        .footer {
            border-top: 1px solid #cbd5e1;
            margin-top: 35px;
            padding-top: 12px;
            text-align: center;
            font-size: 12px;
            color: #64748b;
        }
    </style>
</head>

<body>

    <div class="header">
        <h1>API Contract Guardian</h1>
        <p>API Schema Drift & Breaking Change Detection</p>
        <p>Comparison Report</p>
    </div>

    <div class="content">

        <div class="section">
            <h2>Report Overview</h2>
            <p>Comparison ID: ${data.id}</p>
            <p>Old Version: ${data.old_version}</p>
            <p>New Version: ${data.new_version}</p>
            <p>Compatibility Status:
                <span class="status">${data.compatibility_status}</span>
            </p>
            <p>Generated On: ${new Date(data.created_at).toLocaleString()}</p>
        </div>

        <div class="summary">
            <div class="summary-card">
                <h3>Breaking Changes</h3>
                <p>${details.breaking_changes.length}</p>
            </div>

            <div class="summary-card">
                <h3>Non-Breaking Changes</h3>
                <p>${details.non_breaking_changes.length}</p>
            </div>
        </div>

        <div class="section">
            <h2>Field Changes</h2>
            <p><strong>Removed Fields:</strong> ${details.removed_fields.join(", ") || "None"}</p>
            <p><strong>Added Fields:</strong> ${details.added_fields.join(", ") || "None"}</p>
            <p><strong>Type Changes:</strong> ${details.type_changes.length}</p>
        </div>

        <div class="section">
            <h2>Breaking Changes</h2>
            ${details.breaking_changes.map(change =>
                `<p><strong>${change.field}:</strong> ${change.reason}</p>`
            ).join("") || "<p>None</p>"}
        </div>

        <div class="section">
            <h2>Non-Breaking Changes</h2>
            ${details.non_breaking_changes.map(change =>
                `<p><strong>${change.field}:</strong> ${change.reason}</p>`
            ).join("") || "<p>None</p>"}
        </div>

        <div class="footer">
            Generated by API Contract Guardian
        </div>

    </div>

</body>
</html>
`);

    reportWindow.document.close();

    reportWindow.onload = function () {
        reportWindow.print();
    };
};

        const detailsContent = document.getElementById("details-content");

        detailsContent.innerHTML = `
            <div class="detail-card">
                <h3>Version Information</h3>
                <p><strong>History ID:</strong> ${data.id}</p>
                <p><strong>Old Version:</strong> ${data.old_version}</p>
                <p><strong>New Version:</strong> ${data.new_version}</p>
                <p><strong>Status:</strong> ${data.compatibility_status}</p>
                <p><strong>Created At:</strong> ${new Date(data.created_at).toLocaleString()}</p>
            </div>

            <div class="detail-card">
                <h3>Field Changes</h3>
                <p><strong>Removed Fields:</strong> ${details.removed_fields.join(", ") || "None"}</p>
                <p><strong>Added Fields:</strong> ${details.added_fields.join(", ") || "None"}</p>
                <p><strong>Type Changes:</strong> ${details.type_changes.length}</p>
            </div>

            <div class="detail-card">
                <h3>Required Field Changes</h3>
                <p><strong>Newly Required:</strong> ${details.newly_required.join(", ") || "None"}</p>
                <p><strong>Removed Required:</strong> ${details.removed_required.join(", ") || "None"}</p>
                <p><strong>No Longer Required:</strong> ${details.no_longer_required.join(", ") || "None"}</p>
            </div>

            <div class="detail-card">
                <h3>Breaking Changes</h3>
                ${
                    details.breaking_changes.length
                    ? details.breaking_changes.map(change =>
                        `<p><strong>${change.field}:</strong> ${change.reason}</p>`
                    ).join("")
                    : "<p>None</p>"
                }
            </div>

            <div class="detail-card">
                <h3>Non-Breaking Changes</h3>
                ${
                    details.non_breaking_changes.length
                    ? details.non_breaking_changes.map(change =>
                        `<p><strong>${change.field}:</strong> ${change.reason}</p>`
                    ).join("")
                    : "<p>None</p>"
                }
            </div>
        `;

        const detailsSection = document.getElementById("comparison-details");

        detailsSection.classList.remove("show-details");
        void detailsSection.offsetWidth;
        detailsSection.classList.add("show-details");

        detailsSection.scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        console.error("Comparison details error:", error);
        alert("Unable to load comparison details. Please try again.");
    }
}

// Close Comparison Details
document.getElementById("close-details").addEventListener("click", function () {
    document.getElementById("comparison-details").style.display = "none";
});

// Load dashboard when the page opens
loadDashboard();

// Search Comparison History
document.getElementById("history-search").addEventListener("input", function () {
    searchQuery = this.value.trim();
    currentPage = 1;
    loadDashboard();
});

// Sort Comparison History
document.getElementById("history-sort").addEventListener("change", function () {
    currentSort = this.value;
    currentPage = 1;
    loadDashboard();
});

// Pagination - Previous Page
document.getElementById("previous-page").addEventListener("click", function () {
    if (currentPage > 1) {
        currentPage--;
        loadDashboard();
    }
});

// Pagination - Next Page
document.getElementById("next-page").addEventListener("click", function () {
    currentPage++;
    loadDashboard();
});

// Initial dashboard load
loadDashboard();

// Automatically refresh dashboard every 30 seconds
setInterval(loadDashboard, 30000);

// Dark Mode Toggle with Theme Memory

const themeToggle = document.getElementById("theme-toggle");

// Load saved theme
const savedTheme = localStorage.getItem("theme");

if (savedTheme === "dark") {
    document.body.classList.add("dark-mode");
    themeToggle.textContent = "☀️ Light Mode";
}

// Change and save theme when button is clicked
themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("dark-mode");

    if (document.body.classList.contains("dark-mode")) {
        localStorage.setItem("theme", "dark");
        this.textContent = "☀️ Light Mode";
    } else {
        localStorage.setItem("theme", "light");
        this.textContent = "🌙 Dark Mode";
    }
});
