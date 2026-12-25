
document.addEventListener("DOMContentLoaded", () => {
    const urlInput = document.getElementById("urlInput");
    const scanButton = document.getElementById("scanUrlBtn");
    const resultBox = document.getElementById("urlResult");

    scanButton.addEventListener("click", scanURL);

    urlInput.addEventListener("keydown", event => {
        if (event.key === "Enter") scanURL();
    });

    function scanURL() {
        let input = urlInput.value.trim();

        resultBox.className = "result-box show";

        if (!input) {
            resultBox.innerHTML =
                "<h3>Input Required</h3><p>Please enter a website URL.</p>";
            return;
        }

        if (/\s/.test(input)) {
            resultBox.innerHTML =
                "<h3>Invalid URL</h3><p>Spaces are not allowed in a URL.</p>";
            return;
        }

        if (!/^https?:\/\//i.test(input)) {
            input = "https://" + input;
        }

        let parsed;

        try {
            parsed = new URL(input);
        } catch {
            resultBox.innerHTML =
                "<h3>Invalid URL</h3><p>Please enter a valid website address.</p>";
            return;
        }

        if (
            !["http:", "https:"].includes(parsed.protocol) ||
            !parsed.hostname ||
            parsed.username ||
            parsed.password
        ) {
            resultBox.innerHTML =
                "<h3>Unsupported URL</h3><p>Enter a valid HTTP or HTTPS website address.</p>";
            return;
        }

        const hostname = parsed.hostname.toLowerCase();
        const fullURL = parsed.href;

        const findings = [];
        let score = 0;

        function addFinding(points, explanation) {
            score += points;
            findings.push(explanation);
        }

        if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
            addFinding(25, "The website uses an IP address instead of a normal domain name.");
        }

        const shorteners = [
            "bit.ly",
            "tinyurl.com",
            "t.co",
            "is.gd",
            "cutt.ly",
            "shorturl.at",
            "rb.gy"
        ];

        if (shorteners.includes(hostname)) {
            addFinding(20, "The URL uses a known link-shortening service.");
        }

        if (hostname.includes("xn--")) {
            addFinding(20, "The domain contains encoded international characters.");
        }

        if (hostname.split(".").length > 4) {
            addFinding(15, "The domain has an unusually large number of subdomains.");
        }

        if (fullURL.length > 100) {
            addFinding(10, "The URL is unusually long.");
        }

        if ((hostname.match(/-/g) || []).length >= 3) {
            addFinding(10, "The domain contains several hyphens.");
        }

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

        if (suspiciousWords.some(word => fullURL.toLowerCase().includes(word))) {
            addFinding(10, "The URL contains words frequently used in deceptive links.");
        }

        if (parsed.protocol === "http:") {
            addFinding(10, "The website uses HTTP instead of encrypted HTTPS.");
        }

        score = Math.min(score, 100);

        const level = score >= 50 ? "HIGH" :
            score >= 25 ? "MEDIUM" : "LOW";

        const levelClass = "risk-" + level.toLowerCase();

        const recommendations = level === "HIGH"
            ? [
                "Avoid opening this link.",
                "Do not enter personal or financial information.",
                "Verify the website through its official source."
            ]
            : level === "MEDIUM"
            ? [
                "Check the domain name carefully.",
                "Verify the sender and website independently.",
                "Avoid entering sensitive information until verified."
            ]
            : [
                "No major warning signs were detected by these rules.",
                "Still verify the website before sharing sensitive information."
            ];

        const findingHTML = findings.length
            ? findings.map(item => `<li>${escapeHTML(item)}</li>`).join("")
            : "<li>No suspicious characteristics were detected by the current rules.</li>";

        resultBox.innerHTML = `
            <h3 class="${levelClass}">${level} RISK · ${score}/100</h3>
            <p><strong>Analyzed URL:</strong> ${escapeHTML(fullURL)}</p>
            <p><strong>Why this result?</strong></p>
            <ul>${findingHTML}</ul>
            <p><strong>Recommendations</strong></p>
            <ul>
                ${recommendations.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
            </ul>
            <p>Educational rule-based result. This does not confirm whether a website is safe or malicious.</p>
        `;

        saveScan({
            type: "URL",
            input: fullURL,
            score: score,
            level: level
        });
    }
});
