// Game State
let gameState = {
    score: 0,
    timeLeft: 60,
    streak: 0,
    bestStreak: 0,
    correctAnswers: 0,
    totalAnswers: 0,
    currentAnswer: 0,
    timerInterval: null,
    isPlaying: false
};

// DOM Elements
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');
const endScreen = document.getElementById('end-screen');
const startBtn = document.getElementById('start-btn');
const submitBtn = document.getElementById('submit-btn');
const restartBtn = document.getElementById('restart-btn');
const homeBtn = document.getElementById('home-btn');
const questionEl = document.getElementById('question');
const answerInput = document.getElementById('answer-input');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const streakEl = document.getElementById('streak');
const feedbackEl = document.getElementById('feedback');
const finalScoreEl = document.getElementById('final-score');
const correctAnswersEl = document.getElementById('correct-answers');
const accuracyEl = document.getElementById('accuracy');
const bestStreakEl = document.getElementById('best-streak');
const operationSelect = document.getElementById('operation');
const difficultySelect = document.getElementById('difficulty');
const timeLimitSelect = document.getElementById('time-limit');

// Initialize
function init() {
    startBtn.addEventListener('click', startGame);
    submitBtn.addEventListener('click', checkAnswer);
    restartBtn.addEventListener('click', startGame);
    homeBtn.addEventListener('click', showHome);
    answerInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            checkAnswer();
        }
    });
}

// Show specific screen
function showScreen(screen) {
    startScreen.classList.remove('active');
    gameScreen.classList.remove('active');
    endScreen.classList.remove('active');
    screen.classList.add('active');
}

// Show home screen
function showHome() {
    showScreen(startScreen);
}

// Start game
function startGame() {
    // Reset game state
    gameState.score = 0;
    gameState.streak = 0;
    gameState.bestStreak = 0;
    gameState.correctAnswers = 0;
    gameState.totalAnswers = 0;
    gameState.timeLeft = parseInt(timeLimitSelect.value);
    gameState.isPlaying = true;

    // Update UI
    scoreEl.textContent = '0';
    streakEl.textContent = '0🔥';
    timerEl.textContent = gameState.timeLeft;
    feedbackEl.textContent = '';
    feedbackEl.className = 'feedback';

    // Show game screen
    showScreen(gameScreen);

    // Generate first question
    generateQuestion();

    // Focus on input
    answerInput.value = '';
    answerInput.focus();

    // Start timer
    startTimer();
}

// Timer function
function startTimer() {
    clearInterval(gameState.timerInterval);
    gameState.timerInterval = setInterval(() => {
        gameState.timeLeft--;
        timerEl.textContent = gameState.timeLeft;

        if (gameState.timeLeft <= 0) {
            endGame();
        }
    }, 1000);
}

// Generate random number based on difficulty
function getRandomNumber(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Get difficulty ranges
function getDifficultyRanges() {
    const difficulty = difficultySelect.value;
    switch (difficulty) {
        case 'easy':
            return { min: 1, max: 10 };
        case 'medium':
            return { min: 5, max: 20 };
        case 'hard':
            return { min: 10, max: 50 };
        default:
            return { min: 5, max: 20 };
    }
}

// Generate question
function generateQuestion() {
    const operation = operationSelect.value;
    const { min, max } = getDifficultyRanges();
    
    let num1, num2, operator, answer;
    let operations = [];

    if (operation === 'all') {
        operations = ['addition', 'subtraction', 'multiplication', 'division'];
    } else {
        operations = [operation];
    }

    const selectedOperation = operations[getRandomNumber(0, operations.length - 1)];

    switch (selectedOperation) {
        case 'addition':
            num1 = getRandomNumber(min, max);
            num2 = getRandomNumber(min, max);
            answer = num1 + num2;
            operator = '+';
            break;
        case 'subtraction':
            num1 = getRandomNumber(min, max);
            num2 = getRandomNumber(min, num1); // Ensure positive result
            answer = num1 - num2;
            operator = '-';
            break;
        case 'multiplication':
            num1 = getRandomNumber(min, Math.min(max, 12)); // Keep multiplication manageable
            num2 = getRandomNumber(min, Math.min(max, 12));
            answer = num1 * num2;
            operator = '×';
            break;
        case 'division':
            num2 = getRandomNumber(min, Math.min(max, 10));
            answer = getRandomNumber(min, Math.min(max, 10));
            num1 = num2 * answer; // Ensure clean division
            operator = '÷';
            break;
    }

    gameState.currentAnswer = answer;
    questionEl.textContent = `${num1} ${operator} ${num2} = ?`;
    
    // Add animation
    questionEl.classList.remove('pulse');
    void questionEl.offsetWidth; // Trigger reflow
    questionEl.classList.add('pulse');
}

// Check answer
function checkAnswer() {
    if (!gameState.isPlaying) return;

    const userAnswer = parseFloat(answerInput.value);
    
    if (isNaN(userAnswer)) {
        feedbackEl.textContent = 'Please enter a number!';
        feedbackEl.className = 'feedback incorrect';
        return;
    }

    gameState.totalAnswers++;
    
    if (userAnswer === gameState.currentAnswer) {
        // Correct answer
        gameState.correctAnswers++;
        gameState.streak++;
        if (gameState.streak > gameState.bestStreak) {
            gameState.bestStreak = gameState.streak;
        }
        
        // Calculate score with streak bonus
        const basePoints = 10;
        const streakBonus = Math.min(gameState.streak, 5) * 2;
        gameState.score += basePoints + streakBonus;
        
        feedbackEl.textContent = `✓ Correct! +${basePoints + streakBonus} points`;
        feedbackEl.className = 'feedback correct';
    } else {
        // Incorrect answer
        gameState.streak = 0;
        feedbackEl.textContent = `✗ Wrong! The answer was ${gameState.currentAnswer}`;
        feedbackEl.className = 'feedback incorrect';
        
        // Shake animation
        answerInput.classList.add('shake');
        setTimeout(() => {
            answerInput.classList.remove('shake');
        }, 300);
    }

    // Update UI
    scoreEl.textContent = gameState.score;
    streakEl.textContent = `${gameState.streak}🔥`;

    // Clear input and generate new question
    answerInput.value = '';
    setTimeout(() => {
        if (gameState.isPlaying) {
            generateQuestion();
            answerInput.focus();
        }
    }, 1000);
}

// End game
function endGame() {
    gameState.isPlaying = false;
    clearInterval(gameState.timerInterval);

    // Calculate accuracy
    const accuracy = gameState.totalAnswers > 0 
        ? Math.round((gameState.correctAnswers / gameState.totalAnswers) * 100) 
        : 0;

    // Update final stats
    finalScoreEl.textContent = gameState.score;
    correctAnswersEl.textContent = `${gameState.correctAnswers}/${gameState.totalAnswers}`;
    accuracyEl.textContent = `${accuracy}%`;
    bestStreakEl.textContent = gameState.bestStreak;

    // Show end screen
    showScreen(endScreen);
}

// Initialize the game when page loads
document.addEventListener('DOMContentLoaded', init);
