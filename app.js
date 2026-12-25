
// =====================================
// CYBERSHIELD - URL SCANNER + DASHBOARD
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const urlInput = document.getElementById("urlInput");
    const scanUrlBtn = document.getElementById("scanUrlBtn");
    const urlResult = document.getElementById("urlResult");

    const STORAGE_KEY = "cybershield_scan_history";

    function getHistory() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    // UPDATE DASHBOARD FROM SAVED HISTORY
    function updateDashboard() {
        const history = getHistory();

        document.getElementById("totalScans").textContent =
            history.length;

        document.getElementById("highRisk").textContent =
            history.filter(item => item.level === "HIGH").length;

        document.getElementById("urlScans").textContent =
            history.filter(item => item.type === "URL").length;

        document.getElementById("messageScans").textContent =
            history.filter(item => item.type === "MESSAGE").length;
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

    // URL VALIDATION
    function normalizeURL(value) {
        let cleaned = value.trim();

        if (!cleaned) {
            throw new Error("Please enter a URL.");
        }

        if (/\s/.test(cleaned)) {
            throw new Error("A URL cannot contain spaces.");
        }

        if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(cleaned)) {
            cleaned = "https://" + cleaned;
        }

        let parsed;

        try {
            parsed = new URL(cleaned);
        } catch (error) {
            throw new Error("Please enter a valid URL.");
        }

        if (!["http:", "https:"].includes(parsed.protocol)) {
            throw new Error("Only HTTP and HTTPS URLs are supported.");
        }

        if (!parsed.hostname || !parsed.hostname.includes(".")) {
            throw new Error("Please enter a complete website hostname.");
        }

        if (parsed.username || parsed.password) {
            throw new Error("URLs containing embedded credentials are not accepted.");
        }

        return parsed;
    }

    // EXPLAINABLE URL RISK ANALYSIS
    function analyzeURL(parsedURL) {
        let score = 0;
        const warnings = [];

        const hostname = parsedURL.hostname.toLowerCase();
        const fullURL = parsedURL.href.toLowerCase();

        const shorteners = [
            "bit.ly",
            "tinyurl.com",
            "t.co",
            "is.gd",
            "cutt.ly",
            "shorturl.at"
        ];

        const suspiciousWords = [
            "login",
            "verify",
            "account",
            "password",
            "wallet",
            "banking",
            "update",
            "secure"
        ];

        // IPv4 address
        const ipv4Pattern =
            /^(?:\d{1,3}\.){3}\d{1,3}$/;

        if (ipv4Pattern.test(hostname)) {
            score += 25;
            warnings.push(
                "The hostname is an IP address rather than a normal domain name."
            );
        }

        // Shortened domain
        if (shorteners.includes(hostname)) {
            score += 20;
            warnings.push(
                "The URL uses a known link-shortening domain."
            );
        }

        // Punycode
        if (hostname.includes("xn--")) {
            score += 20;
            warnings.push(
                "The hostname contains Punycode, which can be used in misleading domain names."
            );
        }

        // Many hostname labels
        if (hostname.split(".").length > 4) {
            score += 15;
            warnings.push(
                "The hostname contains many domain labels or subdomains."
            );
        }

        // Long URL
        if (fullURL.length > 100) {
            score += 10;
            warnings.push("The URL is unusually long.");
        }

        // Multiple hyphens
        const hyphens = (hostname.match(/-/g) || []).length;

        if (hyphens >= 3) {
            score += 10;
            warnings.push("The hostname contains several hyphens.");
        }

        // Account-related keywords
        if (suspiciousWords.some(word => fullURL.includes(word))) {
            score += 10;
            warnings.push(
                "The URL contains words commonly used in account-related lures."
            );
        }

        // Unencrypted HTTP
        if (parsedURL.protocol === "http:") {
            score += 10;
            warnings.push(
                "The website uses HTTP instead of encrypted HTTPS."
            );
        }

        score = Math.min(score, 100);

        let level = "LOW";

        if (score >= 50) {
            level = "HIGH";
        } else if (score >= 25) {
            level = "MEDIUM";
        }

        return { score, level, warnings };
    }

    function getRecommendations(level) {
        if (level === "HIGH") {
            return [
                "Avoid opening this link unless you can independently verify it.",
                "Do not enter passwords, OTPs or banking information.",
                "Check the domain through an official source."
            ];
        }

        if (level === "MEDIUM") {
            return [
                "Check the complete domain name carefully.",
                "Verify the destination through an official website.",
                "Avoid entering sensitive information until verified."
            ];
        }

        return [
            "No selected warning signs were detected by this basic scanner.",
            "Check the website address and sender independently.",
            "A low score does not guarantee safety."
        ];
    }

    // DISPLAY URL RESULT
    function showResult(url, analysis) {
        const badgeClass =
            analysis.level === "HIGH" ? "risk-high" :
            analysis.level === "MEDIUM" ? "risk-medium" :
            "risk-low";

        const warningHTML = analysis.warnings.length
            ? analysis.warnings.map(item =>
                `<li>${escapeHTML(item)}</li>`
            ).join("")
            : "<li>No selected warning patterns were detected.</li>";

        const recommendationHTML =
            getRecommendations(analysis.level).map(item =>
                `<li>${escapeHTML(item)}</li>`
            ).join("");

        urlResult.innerHTML = `
            <span class="risk-badge ${badgeClass}">
                ${analysis.level} RISK
            </span>

            <h3>URL Analysis Report</h3>

            <p><strong>URL:</strong> ${escapeHTML(url)}</p>

            <p><strong>Risk Score:</strong> ${analysis.score}/100</p>

            <div class="score-track">
                <div class="score-fill"
                    style="width:${analysis.score}%"></div>
            </div>

            <h3>Detected Warning Signs</h3>
            <ul class="result-list">${warningHTML}</ul>

            <h3>Recommendations</h3>
            <ul class="result-list">${recommendationHTML}</ul>

            <p class="result-warning">
                Educational rule-based assessment only. This is not
                a live malware, phishing or reputation check.
            </p>
        `;

        urlResult.classList.add("show");
    }

    // RUN URL SCAN
    function scanURL() {
        try {
            const parsedURL = normalizeURL(urlInput.value);
            const analysis = analyzeURL(parsedURL);

            showResult(parsedURL.href, analysis);

            document.dispatchEvent(
                new CustomEvent("cybershield:scan-completed", {
                    detail: {
                        type: "URL",
                        input: parsedURL.href,
                        score: analysis.score,
                        level: analysis.level
                    }
                })
            );

        } catch (error) {
            urlResult.textContent = error.message;
            urlResult.classList.add("show");
        }
    }

    scanUrlBtn.addEventListener("click", scanURL);

    urlInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            scanURL();
        }
    });

    // REFRESH DASHBOARD WHEN HISTORY CHANGES
    document.addEventListener(
        "cybershield:history-updated",
        updateDashboard
    );

    // INITIAL DASHBOARD
    updateDashboard();

});
