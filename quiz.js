
const quizQuestions = [
    {
        question: "What should you do before opening an unfamiliar link?",
        options: [
            "Open it immediately",
            "Check the website address carefully",
            "Share it with everyone",
            "Enter your password"
        ],
        answer: 1,
        explanation: "Always inspect unfamiliar links before opening them."
    },
    {
        question: "Should you share your OTP with someone who calls unexpectedly?",
        options: [
            "Yes",
            "Only with strangers",
            "No",
            "Only if they sound official"
        ],
        answer: 2,
        explanation: "Never share your OTP with another person."
    },
    {
        question: "Which is a common warning sign of a scam?",
        options: [
            "An unexpected prize with an urgent payment request",
            "A known school website",
            "A saved contact",
            "A normal news article"
        ],
        answer: 0,
        explanation: "Unexpected prizes combined with payment pressure can be suspicious."
    },
    {
        question: "What does HTTPS indicate?",
        options: [
            "The website is always genuine",
            "The connection is encrypted",
            "The website cannot be hacked",
            "The website is government approved"
        ],
        answer: 1,
        explanation: "HTTPS encrypts the connection, but it does not guarantee that a website is trustworthy."
    },
    {
        question: "What should you do if a message asks for your banking password?",
        options: [
            "Reply with the password",
            "Click its link",
            "Ignore the request and verify through official channels",
            "Forward the message"
        ],
        answer: 2,
        explanation: "Never provide banking passwords through unexpected messages."
    }
];

let currentQuestion = 0;
let quizScore = 0;
let answered = false;

const quizQuestionElement = document.getElementById("quizQuestion");
const quizOptionsElement = document.getElementById("quizOptions");
const quizProgressElement = document.getElementById("quizProgress");
const quizScoreElement = document.getElementById("quizScore");
const quizProgressBar = document.getElementById("quizProgressBar");
const quizFeedback = document.getElementById("quizFeedback");
const nextQuestionButton = document.getElementById("nextQuestionBtn");
const restartQuizButton = document.getElementById("restartQuizBtn");

function loadQuestion() {
    const item = quizQuestions[currentQuestion];

    answered = false;

    quizQuestionElement.textContent = item.question;
    quizProgressElement.textContent =
        `Question ${currentQuestion + 1} of ${quizQuestions.length}`;

    quizScoreElement.textContent = `Score: ${quizScore}`;
    quizProgressBar.style.width =
        `${((currentQuestion + 1) / quizQuestions.length) * 100}%`;

    quizFeedback.textContent = "";
    nextQuestionButton.hidden = true;
    restartQuizButton.hidden = true;

    quizOptionsElement.innerHTML = "";

    item.options.forEach(function (option, index) {
        const button = document.createElement("button");

        button.className = "quiz-option";
        button.textContent = option;

        button.addEventListener("click", function () {
            selectAnswer(index);
        });

        quizOptionsElement.appendChild(button);
    });
}

function selectAnswer(selectedIndex) {
    if (answered) return;

    answered = true;

    const item = quizQuestions[currentQuestion];
    const buttons = quizOptionsElement.querySelectorAll("button");

    buttons.forEach(function (button, index) {
        button.disabled = true;

        if (index === item.answer) {
            button.classList.add("correct");
        }

        if (index === selectedIndex && selectedIndex !== item.answer) {
            button.classList.add("incorrect");
        }
    });

    if (selectedIndex === item.answer) {
        quizScore++;
        quizFeedback.textContent = "Correct! " + item.explanation;
    } else {
        quizFeedback.textContent = "Not quite. " + item.explanation;
    }

    quizScoreElement.textContent = `Score: ${quizScore}`;

    if (currentQuestion < quizQuestions.length - 1) {
        nextQuestionButton.hidden = false;
    } else {
        showFinalScore();
    }
}

function showFinalScore() {
    quizQuestionElement.textContent = "Quiz Completed!";

    quizProgressElement.textContent = "All questions completed";

    quizProgressBar.style.width = "100%";

    quizFeedback.textContent =
        `Your final score is ${quizScore} out of ${quizQuestions.length}.`;

    nextQuestionButton.hidden = true;
    restartQuizButton.hidden = false;
}

function nextQuestion() {
    if (currentQuestion < quizQuestions.length - 1) {
        currentQuestion++;
        loadQuestion();
    }
}

function restartQuiz() {
    currentQuestion = 0;
    quizScore = 0;
    answered = false;
    loadQuestion();
}

if (nextQuestionButton) {
    nextQuestionButton.addEventListener("click", nextQuestion);
}

if (restartQuizButton) {
    restartQuizButton.addEventListener("click", restartQuiz);
}

loadQuestion();
