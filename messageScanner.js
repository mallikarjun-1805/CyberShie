
const messageInput = document.getElementById("messageInput");
const analyzeMessageButton = document.getElementById("analyzeMessageBtn");
const messageResult = document.getElementById("messageResult");

function showMessageResult(html) {
    messageResult.innerHTML = html;
    messageResult.classList.add("show");
}

function analyzeMessage() {
    const message = messageInput.value.trim();

    if (!message) {
        showMessageResult(`
            <h3 class="risk-medium">Please enter a message.</h3>
            <p>Paste a message to check for common warning signs.</p>
        `);
        return;
    }

    if (message.length < 10) {
        showMessageResult(`
            <h3 class="risk-medium">Message is too short.</h3>
            <p>Please enter a longer message for analysis.</p>
        `);
        return;
    }

    const text = message.toLowerCase();
    const findings = [];

    const rules = [
        {
            pattern: /\b(urgent|immediately|act now|right now|within \d+ hours?)\b/i,
            description: "The message creates urgency or pressure."
        },
        {
            pattern: /\b(otp|one[- ]time password|verification code)\b/i,
            description: "The message mentions an OTP or verification code."
        },
        {
            pattern: /\b(password|pin|cvv|bank details|card details)\b/i,
            description: "The message requests or mentions sensitive account information."
        },
        {
            pattern: /\b(prize|winner|won|lottery|reward|gift)\b/i,
            description: "The message mentions an unexpected prize or reward."
        },
        {
            pattern: /\b(click here|open this link|tap here|verify your account)\b/i,
            description: "The message encourages clicking a link or verifying an account."
        },
        {
            pattern: /\b(send money|transfer money|payment required|pay now|processing fee)\b/i,
            description: "The message requests money or a payment."
        },
        {
            pattern: /\b(account blocked|account suspended|will be closed|legal action)\b/i,
            description: "The message uses threats or account-related pressure."
        },
        {
            pattern: /\b(unknown number|claim now|limited offer|free gift)\b/i,
            description: "The message uses unexpected offers or claims."
        }
    ];

    rules.forEach(function (rule) {
        if (rule.pattern.test(text)) {
            findings.push(rule.description);
        }
    });

    const links = message.match(/https?:\/\/[^\s]+|www\.[^\s]+/gi) || [];

    if (links.length > 0) {
        findings.push("The message contains one or more website links. Verify them independently before opening.");
    }

    const score = Math.min(findings.length * 15, 100);

    let risk = "Low";
    let riskClass = "risk-low";

    if (score >= 60) {
        risk = "High";
        riskClass = "risk-high";
    } else if (score >= 30) {
        risk = "Medium";
        riskClass = "risk-medium";
    }

    if (findings.length === 0) {
        findings.push("No warning signs from the basic message rules were detected.");
    }

    const findingsHTML = findings.map(item =>
        `<li>${escapeHTML(item)}</li>`
    ).join("");

    showMessageResult(`
        <h3 class="${riskClass}">${risk} Risk Indicators</h3>
        <p><strong>Analysis score:</strong> ${score}/100</p>
        <p><strong>Findings:</strong></p>
        <ul>${findingsHTML}</ul>
        <p><strong>Recommendation:</strong> Independently verify the sender. Never share an OTP, password or banking information in response to an unexpected message.</p>
        <p><strong>Important:</strong> This is a rule-based educational assessment, not a confirmed scam verdict. A low score does not guarantee that a message is genuine.</p>
    `);

    saveScan("Message", message, score, risk, findings);
}

if (analyzeMessageButton) {
    analyzeMessageButton.addEventListener("click", analyzeMessage);
}
