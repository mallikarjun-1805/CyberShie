
document.addEventListener("DOMContentLoaded", () => {
    const questions = [
        {
            question: "What should you do before opening an unfamiliar link?",
            options: [
                "Open it immediately",
                "Check the website address",
                "Share it with friends",
                "Enter your password"
            ],
            answer: 1,
            explanation: "Always inspect unfamiliar links before opening them."
        },
        {
            question: "Should you share an OTP with someone claiming to be bank staff?",
            options: [
                "Yes, if they ask politely",
                "Only during the day",
                "No, never share an OTP",
                "Only through a phone call"
            ],
            answer: 2,
            explanation: "Never disclose your OTP to anyone."
        },
        {
            question: "Which is a common warning sign of a phishing message?",
            options: [
                "Unexpected urgent account warning",
                "A normal school announcement",
                "A message from a known friend",
                "A regular weather update"
            ],
            answer: 0,
            explanation: "Unexpected urgency and account threats are common warning signs."
        },
        {
            question: "What does HTTPS indicate?",
            options: [
                "The website is guaranteed safe",
                "The connection is encrypted",
                "The website cannot be hacked",
                "The website is government-owned"
            ],
            answer: 1,
            explanation: "HTTPS encrypts the connection but does not guarantee that a website is trustworthy."
        },
        {
            question: "What should you do if a message asks for an unexpected payment?",
            options: [
                "Pay immediately",
                "Click the message link",
                "Verify through an official channel",
                "Share your banking details"
            ],
            answer: 2,
            explanation: "Verify payment requests independently through official channels."
        }
    ];

    let current = 0;
    let score = 0;
    let answered = false;

    const questionElement = document.getElementById("quizQuestion");
    const optionsElement = document.getElementById("quizOptions");
    const feedbackElement = document.getElementById("quizFeedback");
    const progressElement = document.getElementById("quizProgress");
    const scoreElement = document.getElementById("quizScore");
    const progressBar = document.getElementById("quizProgressBar");
    const nextButton = document.getElementById("nextQuestionBtn");
    const restartButton = document.getElementById("restartQuizBtn");

    function showQuestion() {
        answered = false;

        const question = questions[current];

        progressElement.textContent =
            `Question ${current + 1} of ${questions.length}`;

        scoreElement.textContent = `Score: ${score}`;

        progressBar.style.width =
            `${((current + 1) / questions.length) * 100}%`;

        questionElement.textContent = question.question;
        feedbackElement.textContent = "";

        nextButton.hidden = true;
        restartButton.hidden = true;

        optionsElement.innerHTML = "";

        question.options.forEach((option, index) => {
            const button = document.createElement("button");

            button.className = "quiz-option";
            button.textContent = option;

            button.addEventListener("click", () => {
                selectAnswer(index);
            });

            optionsElement.appendChild(button);
        });
    }

    function selectAnswer(index) {
        if (answered) return;

        answered = true;

        const question = questions[current];
        const buttons = optionsElement.querySelectorAll("button");

        buttons.forEach((button, i) => {
            button.disabled = true;

            if (i === question.answer) {
                button.classList.add("correct");
            }

            if (i === index && index !== question.answer) {
                button.classList.add("incorrect");
            }
        });

        if (index === question.answer) {
            score++;
            feedbackElement.textContent =
                "Correct! " + question.explanation;
        } else {
            feedbackElement.textContent =
                "Not quite. " + question.explanation;
        }

        scoreElement.textContent = `Score: ${score}`;

        if (current === questions.length - 1) {
            nextButton.hidden = true;
            restartButton.hidden = false;

            questionElement.textContent = "Quiz completed!";

            feedbackElement.textContent +=
                ` Final score: ${score}/${questions.length}.`;
        } else {
            nextButton.hidden = false;
        }
    }

    nextButton.addEventListener("click", () => {
        if (current < questions.length - 1) {
            current++;
            showQuestion();
        }
    });

    restartButton.addEventListener("click", () => {
        current = 0;
        score = 0;
        showQuestion();
    });

    showQuestion();
});
