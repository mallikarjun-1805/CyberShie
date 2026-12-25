
const urlInput = document.getElementById("urlInput");
const scanUrlButton = document.getElementById("scanUrlBtn");
const urlResult = document.getElementById("urlResult");

function showUrlResult(html) {
    urlResult.innerHTML = html;
    urlResult.classList.add("show");
}

function analyzeURL() {
    const rawInput = urlInput.value.trim();

    if (!rawInput) {
        showUrlResult(`
            <h3 class="risk-medium">Please enter a URL.</h3>
            <p>Example: https://example.com</p>
        `);
        return;
    }

    let parsedURL;

    try {
        const preparedInput = /^https?:\/\//i.test(rawInput)
            ? rawInput
            : "https://" + rawInput;

        parsedURL = new URL(preparedInput);

        if (!["http:", "https:"].includes(parsedURL.protocol)) {
            throw new Error("Unsupported protocol");
        }

        if (!parsedURL.hostname || !parsedURL.hostname.includes(".")) {
            throw new Error("Invalid hostname");
        }
    } catch (error) {
        showUrlResult(`
            <h3 class="risk-medium">Invalid URL</h3>
            <p>Please enter a valid website address, such as example.com.</p>
        `);
        return;
    }

    const hostname = parsedURL.hostname.toLowerCase();
    const fullURL = parsedURL.href.toLowerCase();
    const findings = [];

    if (parsedURL.protocol === "http:") {
        findings.push("The website uses HTTP instead of HTTPS.");
    }

    if (/^\d{1,3}(\.\d{1,3}){3}$/.test(hostname)) {
        findings.push("The address uses an IP address instead of a typical domain name.");
    }

    if (hostname.includes("xn--")) {
        findings.push("The domain contains encoded international characters.");
    }

    if (hostname.split(".").length > 4) {
        findings.push("The domain contains an unusually large number of subdomains.");
    }

    if (fullURL.includes("@")) {
        findings.push("The URL contains an @ character, which can make addresses misleading.");
    }

    const suspiciousWords = [
        "login", "verify", "secure", "account",
        "update", "password", "free", "prize",
        "claim", "urgent", "wallet"
    ];

    const matchedWords = suspiciousWords.filter(word => fullURL.includes(word));

    if (matchedWords.length > 0) {
        findings.push("The URL contains words sometimes used in deceptive links: " + matchedWords.join(", ") + ".");
    }

    if (hostname.split(".").length >= 3 && hostname.length > 35) {
        findings.push("The domain name is unusually long or complex.");
    }

    if (parsedURL.port && !["80", "443"].includes(parsedURL.port)) {
        findings.push("The URL uses a non-standard web port.");
    }

    let score = Math.min(findings.length * 20, 100);

    let risk = "Low";
    let riskClass = "risk-low";

    if (score >= 60) {
        risk = "High";
        riskClass = "risk-high";
    } else if (score >= 20) {
        risk = "Medium";
        riskClass = "risk-medium";
    }

    if (findings.length === 0) {
        findings.push("No warning signs from this basic rule-based check were detected.");
    }

    const findingsHTML = findings.map(item =>
        `<li>${escapeHTML(item)}</li>`
    ).join("");

    showUrlResult(`
        <h3 class="${riskClass}">${risk} Risk Indicators</h3>
        <p><strong>Analysis score:</strong> ${score}/100</p>
        <p><strong>Website:</strong> ${escapeHTML(parsedURL.href)}</p>
        <p><strong>Findings:</strong></p>
        <ul>${findingsHTML}</ul>
        <p><strong>Recommendation:</strong> Check the domain carefully. Do not enter passwords, OTPs or banking details on unfamiliar websites.</p>
        <p><strong>Important:</strong> This is a basic educational check, not a verified security verdict. A low score does not prove a website is safe.</p>
    `);

    saveScan("URL", parsedURL.href, score, risk, findings);
}

if (scanUrlButton) {
    scanUrlButton.addEventListener("click", analyzeURL);
}

if (urlInput) {
    urlInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            analyzeURL();
        }
    });
}
