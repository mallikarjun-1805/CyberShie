
// =====================================
// CYBERSHIELD - MESSAGE ANALYZER
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const messageInput = document.getElementById("messageInput");
    const scanMessageBtn = document.getElementById("scanMessageBtn");
    const messageResult = document.getElementById("messageResult");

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

    // MESSAGE RISK ANALYSIS
    function analyzeMessage(message) {
        const text = message.toLowerCase();

        let score = 0;
        const warnings = [];

        const urgencyWords = [
            "urgent", "immediately", "act now",
            "within 24 hours", "limited time", "right now"
        ];

        if (urgencyWords.some(word => text.includes(word))) {
            score += 15;
            warnings.push(
                "The message uses urgent or pressure-based language."
            );
        }

        const sensitiveWords = [
            "otp", "password", "pin number",
            "bank details", "card number", "cvv",
            "login credentials"
        ];

        if (sensitiveWords.some(word => text.includes(word))) {
            score += 25;
            warnings.push(
                "The message mentions sensitive account or financial information."
            );
        }

        const paymentWords = [
            "send money", "pay immediately",
            "transfer money", "payment required",
            "processing fee", "gift card"
        ];

        if (paymentWords.some(word => text.includes(word))) {
            score += 20;
            warnings.push(
                "The message contains a payment-related request."
            );
        }

        const linkPattern = /https?:\/\/[^\s]+|www\.[^\s]+/i;

        if (linkPattern.test(message)) {
            score += 15;
            warnings.push("The message contains an external link.");
        }

        const shortLinkPattern =
            /(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|is\.gd)/i;

        if (shortLinkPattern.test(message)) {
            score += 15;
            warnings.push("The message contains a shortened link.");
        }

        const rewardWords = [
            "you won", "winner", "congratulations",
            "prize", "lottery", "reward", "free gift"
        ];

        if (rewardWords.some(word => text.includes(word))) {
            score += 15;
            warnings.push(
                "The message makes an unexpected reward or prize claim."
            );
        }

        const threatWords = [
            "account blocked", "account suspended",
            "legal action", "arrest warrant",
            "account will be closed"
        ];

        if (threatWords.some(word => text.includes(word))) {
            score += 15;
            warnings.push("The message uses threatening language.");
        }

        const downloadWords = [
            "download this apk", "install this app",
            "open this attachment", "download the file"
        ];

        if (downloadWords.some(word => text.includes(word))) {
            score += 15;
            warnings.push(
                "The message encourages an unexpected download or installation."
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
                "Do not follow payment or account instructions in the message.",
                "Never share passwords, OTPs or banking information.",
                "Verify claims directly through an official website or contact."
            ];
        }

        if (level === "MEDIUM") {
            return [
                "Check who sent the message.",
                "Verify links and claims independently.",
                "Be careful before sharing personal information."
            ];
        }

        return [
            "No selected warning patterns were detected.",
            "Still verify unexpected requests independently.",
            "Do not share passwords or OTPs."
        ];
    }

    // DISPLAY RESULT
    function displayResult(analysis) {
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

        messageResult.innerHTML = `
            <span class="risk-badge ${badgeClass}">
                ${analysis.level} RISK
            </span>

            <h3>Message Analysis Report</h3>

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
                Educational rule-based assessment only. This scanner
                cannot confirm whether a message is genuine or fraudulent.
            </p>
        `;

        messageResult.classList.add("show");
    }

    // RUN MESSAGE SCAN
    function scanMessage() {
        const message = messageInput.value.trim();

        if (!message) {
            messageResult.textContent =
                "Please enter a message to analyze.";
            messageResult.classList.add("show");
            return;
        }

        if (message.length < 15) {
            messageResult.textContent =
                "Please enter a message containing at least 15 characters.";
            messageResult.classList.add("show");
            return;
        }

        if (message.length > 5000) {
            messageResult.textContent =
                "The message is too long. Maximum length is 5000 characters.";
            messageResult.classList.add("show");
            return;
        }

        const analysis = analyzeMessage(message);

        displayResult(analysis);

        document.dispatchEvent(
            new CustomEvent("cybershield:scan-completed", {
                detail: {
                    type: "MESSAGE",
                    input: message,
                    score: analysis.score,
                    level: analysis.level
                }
            })
        );
    }

    scanMessageBtn.addEventListener("click", scanMessage);

});
