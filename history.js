
const HISTORY_KEY = "cybershield_history";

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (char) {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };
        return entities[char];
    });
}

function getHistory() {
    try {
        const saved = localStorage.getItem(HISTORY_KEY);
        const data = saved ? JSON.parse(saved) : [];
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error("Could not read scan history:", error);
        return [];
    }
}

function saveScan(type, input, score, risk, findings) {
    const history = getHistory();

    const record = {
        type: type,
        input: String(input).slice(0, 500),
        score: score,
        risk: risk,
        findings: Array.isArray(findings) ? findings : [],
        date: new Date().toLocaleString()
    };

    history.unshift(record);

    try {
        localStorage.setItem(HISTORY_KEY, JSON.stringify(history.slice(0, 50)));
    } catch (error) {
        console.error("Could not save scan:", error);
    }

    renderHistory();
    updateDashboard();
}

function renderHistory() {
    const container = document.getElementById("historyList");
    if (!container) return;

    const history = getHistory();

    if (history.length === 0) {
        container.innerHTML = '<p class="empty-state">No scans yet. Try the URL scanner or message analyzer.</p>';
        return;
    }

    container.innerHTML = history.map(function (item) {
        const riskClass =
            item.risk === "High" ? "badge-high" :
            item.risk === "Medium" ? "badge-medium" : "badge-low";

        return `
            <div class="history-item">
                <div>
                    <p><strong>${escapeHTML(item.type)}</strong> — ${escapeHTML(item.input)}</p>
                    <p class="history-meta">${escapeHTML(item.date || "")} · Score: ${Number(item.score) || 0}/100</p>
                </div>
                <span class="history-badge ${riskClass}">
                    ${escapeHTML(item.risk || "Unknown")}
                </span>
            </div>
        `;
    }).join("");
}

function updateDashboard() {
    const history = getHistory();

    const total = history.length;
    const high = history.filter(item => item.risk === "High").length;
    const urls = history.filter(item => item.type === "URL").length;
    const messages = history.filter(item => item.type === "Message").length;

    const totalElement = document.getElementById("totalScans");
    const highElement = document.getElementById("highRisk");
    const urlElement = document.getElementById("urlScans");
    const messageElement = document.getElementById("messageScans");

    if (totalElement) totalElement.textContent = total;
    if (highElement) highElement.textContent = high;
    if (urlElement) urlElement.textContent = urls;
    if (messageElement) messageElement.textContent = messages;
}

function clearHistory() {
    const confirmed = window.confirm("Are you sure you want to clear all scan history?");
    if (!confirmed) return;

    try {
        localStorage.removeItem(HISTORY_KEY);
    } catch (error) {
        console.error("Could not clear history:", error);
    }

    renderHistory();
    updateDashboard();
}

const clearHistoryButton = document.getElementById("clearHistoryBtn");

if (clearHistoryButton) {
    clearHistoryButton.addEventListener("click", clearHistory);
}

renderHistory();
updateDashboard();
