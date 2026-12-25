
const HISTORY_KEY = "cybershield_scan_history";

function getHistory() {
    try {
        const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
        return Array.isArray(saved) ? saved : [];
    } catch {
        return [];
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

function saveScan(record) {
    const history = getHistory();

    history.unshift({
        id: Date.now() + Math.random(),
        type: record.type,
        input: String(record.input).slice(0, 500),
        score: record.score,
        level: record.level,
        date: new Date().toLocaleString()
    });

    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
    } catch {
        alert("Your browser could not save scan history. Check your browser storage settings.");
    }

    renderHistory();
    updateDashboard();
}

function renderHistory() {
    const container = document.getElementById("historyList");
    if (!container) return;

    const history = getHistory();

    if (history.length === 0) {
        container.innerHTML = '<p class="empty-state">No scans yet. Start by analyzing a URL or message.</p>';
        return;
    }

    container.innerHTML = history.map(item => {
        const badgeClass = item.level === "HIGH" ? "badge-high" :
            item.level === "MEDIUM" ? "badge-medium" : "badge-low";

        return `
            <div class="history-item">
                <div>
                    <p><strong>${escapeHTML(item.type)}</strong> — ${escapeHTML(item.input)}</p>
                    <div class="history-meta">
                        ${escapeHTML(item.date)} · Risk score: ${Number(item.score)}/100
                    </div>
                </div>
                <span class="history-badge ${badgeClass}">
                    ${escapeHTML(item.level)}
                </span>
            </div>
        `;
    }).join("");
}

function updateDashboard() {
    const history = getHistory();

    document.getElementById("totalScans").textContent = history.length;

    document.getElementById("highRisk").textContent =
        history.filter(item => item.level === "HIGH").length;

    document.getElementById("urlScans").textContent =
        history.filter(item => item.type === "URL").length;

    document.getElementById("messageScans").textContent =
        history.filter(item => item.type === "MESSAGE").length;
}

document.addEventListener("DOMContentLoaded", () => {
    renderHistory();
    updateDashboard();

    document.getElementById("clearHistoryBtn").addEventListener("click", () => {
        if (confirm("Are you sure you want to clear all scan history?")) {
            localStorage.removeItem(HISTORY_KEY);
            renderHistory();
            updateDashboard();
        }
    });
});
