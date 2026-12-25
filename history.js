
// =====================================
// CYBERSHIELD - SCAN HISTORY
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const historyList = document.getElementById("historyList");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");

    const STORAGE_KEY = "cybershield_scan_history";

    function getHistory() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            const parsed = saved ? JSON.parse(saved) : [];

            return Array.isArray(parsed) ? parsed : [];
        } catch (error) {
            return [];
        }
    }

    function saveHistory(history) {
        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(history.slice(0, 50))
            );
        } catch (error) {
            console.error("Could not save scan history:", error);
        }
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[char];
        });
    }

    // DISPLAY HISTORY
    function displayHistory() {
        const history = getHistory();

        if (history.length === 0) {
            historyList.innerHTML =
                '<p class="empty-history">No scans yet.</p>';
        } else {
            historyList.innerHTML = history.map(item => {

                const badgeClass =
                    item.level === "HIGH" ? "risk-high" :
                    item.level === "MEDIUM" ? "risk-medium" :
                    "risk-low";

                const safeScore = Math.min(
                    100,
                    Math.max(0, Number(item.score) || 0)
                );

                return `
                    <div class="history-item">
                        <div>
                            <p><strong>${escapeHTML(item.type)} Scan</strong></p>
                            <p>${escapeHTML(item.input)}</p>
                            <p class="history-meta">
                                ${escapeHTML(item.date)}
                            </p>
                        </div>

                        <div>
                            <span class="risk-badge ${badgeClass}">
                                ${escapeHTML(item.level)}
                            </span>
                            <p class="history-meta">
                                Score: ${safeScore}/100
                            </p>
                        </div>
                    </div>
                `;
            }).join("");
        }

        // Tell dashboard that saved history changed.
        document.dispatchEvent(
            new Event("cybershield:history-updated")
        );
    }

    // ADD NEW SCAN
    function addHistory(record) {
        if (
            !record ||
            !["URL", "MESSAGE"].includes(record.type) ||
            !["LOW", "MEDIUM", "HIGH"].includes(record.level)
        ) {
            return;
        }

        const history = getHistory();

        history.unshift({
            type: record.type,
            input: String(record.input).slice(0, 500),
            score: Math.min(100, Math.max(0, Number(record.score) || 0)),
            level: record.level,
            date: new Date().toLocaleString()
        });

        saveHistory(history);
        displayHistory();
    }

    // LISTEN FOR COMPLETED SCANS
    document.addEventListener(
        "cybershield:scan-completed",
        function (event) {
            addHistory(event.detail);
        }
    );

    // CLEAR HISTORY
    clearHistoryBtn.addEventListener("click", function () {
        const confirmed = confirm(
            "Are you sure you want to clear all scan history?"
        );

        if (!confirmed) return;

        localStorage.removeItem(STORAGE_KEY);
        displayHistory();
    });

    // INITIAL DISPLAY
    displayHistory();

});
