
// =====================================
// CYBERSHIELD - CYBER SAFETY QUIZ
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    const questions = [
        {
            question: "You receive a message saying you won a prize. It asks you to pay a fee to claim it. What should you do?",
            options: [
                "Pay the fee immediately",
                "Share your bank details",
                "Treat it as suspicious and verify independently",
                "Forward it to everyone"
            ],
            answer: 2,
            explanation: "Unexpected prizes that require payment are a common warning sign. Verify the offer through an official source."
        },
        {
            question: "Which password is generally the strongest?",
            options: [
                "12345678",
                "password123",
                "Your date of birth",
                "A long, unique passphrase"
            ],
            answer: 3,
            explanation: "Long, unique passwords or passphrases are harder to guess. Use a different password for every important account."
        },
        {
            question: "A website asks for your OTP through an unexpected phone call. What should you do?",
            options: [
                "Share the OTP",
                "Never share it and end the interaction",
                "Send it through a message",
                "Share it if the caller sounds professional"
            ],
            answer: 1,
            explanation: "Never share your OTP with another person. Genuine support staff should not ask you to disclose it."
        },
        {
            question: "What does HTTPS indicate?",
            options: [
                "The website is guaranteed to be safe",
                "The website has no viruses",
                "The connection is encrypted",
                "The website is officially verified"
            ],
            answer: 2,
            explanation: "HTTPS encrypts the connection, but it does not prove that a website is trustworthy."
        },
        {
            question: "You receive an unexpected attachment from an unknown sender. What is the safest action?",
            options: [
                "Open it immediately",
                "Download and share it",
                "Disable your security software",
                "Avoid opening it and verify the sender"
            ],
            answer: 3,
            explanation: "Unexpected attachments may contain harmful content. Verify the sender through a trusted channel before opening anything."
        }
    ];

    let currentQuestion = 0;
    let score = 0;
    let answered = false;

    const questionElement = document.getElementById("quizQuestion");
    const optionsElement = document.getElementById("quizOptions");
    const progressElement = document.getElementById("quizProgress");
    const progressBar = document.getElementById("quizProgressBar");
    const scoreElement = document.getElementById("quizScore");
    const feedbackElement = document.getElementById("quizFeedback");
    const nextButton = document.getElementById("nextQuestionBtn");
    const finalElement = document.getElementById("quizFinal");
    const finalScore = document.getElementById("quizFinalScore");
    const finalMessage = document.getElementById("quizFinalMessage");
    const restartButton = document.getElementById("restartQuizBtn");

    function loadQuestion() {
        answered = false;

        const question = questions[currentQuestion];

        questionElement.textContent = question.question;
        optionsElement.replaceChildren();

        progressElement.textContent =
            `Question ${currentQuestion + 1} of ${questions.length}`;

        progressBar.style.width =
            `${((currentQuestion + 1) / questions.length) * 100}%`;

        scoreElement.textContent = `Score: ${score}`;
        feedbackElement.textContent = "";
        nextButton.disabled = true;
        nextButton.textContent = "Next Question";

        question.options.forEach((option, index) => {
            const button = document.createElement("button");

            button.type = "button";
            button.className = "quiz-option";
            button.textContent = option;

            button.addEventListener("click", function () {
                checkAnswer(index);
            });

            optionsElement.appendChild(button);
        });
    }

    function checkAnswer(selectedIndex) {
        if (answered) return;

        answered = true;

        const question = questions[currentQuestion];
        const buttons = optionsElement.querySelectorAll(".quiz-option");

        buttons.forEach((button, index) => {
            button.disabled = true;

            if (index === question.answer) {
                button.classList.add("correct");
            }

            if (
                index === selectedIndex &&
                selectedIndex !== question.answer
            ) {
                button.classList.add("incorrect");
            }
        });

        if (selectedIndex === question.answer) {
            score++;

            feedbackElement.textContent =
                "Correct! " + question.explanation;
        } else {
            feedbackElement.textContent =
                "Not quite. " + question.explanation;
        }

        scoreElement.textContent = `Score: ${score}`;
        nextButton.disabled = false;

        if (currentQuestion === questions.length - 1) {
            nextButton.textContent = "View Results";
        }
    }

    function showResults() {
        questionElement.hidden = true;
        optionsElement.hidden = true;
        feedbackElement.hidden = true;
        nextButton.hidden = true;

        finalElement.hidden = false;

        progressElement.textContent = "Quiz Completed";
        progressBar.style.width = "100%";

        finalScore.textContent =
            `Your score: ${score} / ${questions.length}`;

        if (score === 5) {
            finalMessage.textContent =
                "Excellent! You have a strong understanding of these cyber safety basics.";
        } else if (score >= 3) {
            finalMessage.textContent =
                "Good work! Review the explanations to strengthen your knowledge.";
        } else {
            finalMessage.textContent =
                "Keep learning! Review the explanations and try again.";
        }
    }

    nextButton.addEventListener("click", function () {
        if (!answered) return;

        if (currentQuestion < questions.length - 1) {
            currentQuestion++;
            loadQuestion();
        } else {
            showResults();
        }
    });

    restartButton.addEventListener("click", function () {
        currentQuestion = 0;
        score = 0;

        questionElement.hidden = false;
        optionsElement.hidden = false;
        feedbackElement.hidden = false;
        nextButton.hidden = false;
        finalElement.hidden = true;

        loadQuestion();
    });

    loadQuestion();

});
