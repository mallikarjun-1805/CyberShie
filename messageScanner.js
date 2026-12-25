
document.addEventListener("DOMContentLoaded", () => {
    const messageInput = document.getElementById("messageInput");
    const analyzeButton = document.getElementById("analyzeMessageBtn");
    const resultBox = document.getElementById("messageResult");

    analyzeButton.addEventListener("click", analyzeMessage);

    function analyzeMessage() {
        const message = messageInput.value.trim();

        resultBox.className = "result-box show";

        if (!message) {
            resultBox.innerHTML =
                "<h3>Input Required</h3><p>Please enter a message to analyze.</p>";
            return;
        }

        if (message.length < 15) {
            resultBox.innerHTML =
                "<h3>Message Too Short</h3><p>Please enter at least 15 characters for analysis.</p>";
            return;
        }

        if (message.length > 5000) {
            resultBox.innerHTML =
                "<h3>Message Too Long</h3><p>Please keep the message under 5000 characters.</p>";
            return;
        }

        const text = message.toLowerCase();
        let score = 0;
        const findings = [];

        function addFinding(points, explanation) {
            score += points;
            findings.push(explanation);
        }

        const urgency = [
            "urgent",
            "immediately",
            "act now",
            "limited time",
            "within 24 hours",
            "expires today",
            "final warning"
        ];

        const sensitive = [
            "password",
            "otp",
            "one time password",
            "pin number",
            "cvv",
            "bank details"
        ];

        const payments = [
            "send money",
            "transfer money",
            "pay now",
            "payment required",
            "processing fee",
            "pay immediately"
        ];

        const rewards = [
            "you won",
            "congratulations",
            "free gift",
            "claim your prize",
            "lottery winner",
            "cash reward"
        ];

        const threats = [
            "account suspended",
            "account blocked",
            "legal action",
            "police case",
            "account will be closed"
        ];

        if (urgency.some(word => text.includes(word))) {
            addFinding(15, "Urgent or pressure-based language was detected.");
        }

        if (sensitive.some(word => text.includes(word))) {
            addFinding(25, "The message refers to sensitive information such as passwords or OTPs.");
        }

        if (payments.some(word => text.includes(word))) {
            addFinding(20, "The message contains a payment or money-transfer request.");
        }

        if (/https?:\/\/|www\./i.test(message)) {
            addFinding(15, "The message contains a web link.");
        }

        if (/bit\.ly|tinyurl\.com|t\.co|cutt\.ly|rb\.gy/i.test(text)) {
            addFinding(15, "A known shortened link was detected.");
        }

        if (rewards.some(word => text.includes(word))) {
            addFinding(15, "Unexpected reward or prize language was detected.");
        }

        if (threats.some(word => text.includes(word))) {
            addFinding(15, "Threatening or account-suspension language was detected.");
        }

        if (/download|install this app|open attachment/i.test(text)) {
            addFinding(10, "The message encourages downloading or installing something.");
        }

        score = Math.min(score, 100);

        const level = score >= 50 ? "HIGH" :
            score >= 25 ? "MEDIUM" : "LOW";

        const levelClass = "risk-" + level.toLowerCase();

        const recommendations = level === "HIGH"
            ? [
                "Do not respond or follow the instructions.",
                "Never share OTPs, passwords or banking information.",
                "Verify the message through the official organization."
            ]
            : level === "MEDIUM"
            ? [
                "Check the sender's identity.",
                "Avoid clicking unfamiliar links.",
                "Verify any payment or account-related request independently."
            ]
            : [
                "No major warning signs were detected by these rules.",
                "Unexpected messages should still be verified independently."
            ];

        const findingHTML = findings.length
            ? findings.map(item => `<li>${escapeHTML(item)}</li>`).join("")
            : "<li>No suspicious characteristics were detected by the current rules.</li>";

        resultBox.innerHTML = `
            <h3 class="${levelClass}">${level} RISK · ${score}/100</h3>
            <p><strong>Analysis completed.</strong></p>
            <p><strong>Detected warning signs:</strong></p>
            <ul>${findingHTML}</ul>
            <p><strong>Recommendations:</strong></p>
            <ul>
                ${recommendations.map(item => `<li>${escapeHTML(item)}</li>`).join("")}
            </ul>
            <p>This is an educational rule-based assessment, not a verified scam detection result.</p>
        `;

        saveScan({
            type: "MESSAGE",
            input: message,
            score: score,
            level: level
        });
    }
});
