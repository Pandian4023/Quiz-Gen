/* ══════════════════════════════════════════════
   BrainBurst Quiz App — JavaScript
   File: app.js
   ══════════════════════════════════════════════ */

/* ── Questions Data ────────────────────────────────────────────────────── */
var QUESTIONS = [
  {
    question: "What is the capital city of Japan?",
    options: ["Beijing", "Seoul", "Tokyo", "Bangkok"],
    answer: 2
  },
  {
    question: "Which planet is known as the Red Planet?",
    options: ["Venus", "Mars", "Jupiter", "Saturn"],
    answer: 1
  },
  {
    question: "How many sides does a hexagon have?",
    options: ["5", "6", "7", "8"],
    answer: 1
  },
  {
    question: "Who painted the Mona Lisa?",
    options: ["Vincent van Gogh", "Pablo Picasso", "Michelangelo", "Leonardo da Vinci"],
    answer: 3
  },
  {
    question: "What is the largest ocean on Earth?",
    options: ["Atlantic Ocean", "Indian Ocean", "Arctic Ocean", "Pacific Ocean"],
    answer: 3
  },
  {
    question: "Which element has the chemical symbol 'O'?",
    options: ["Gold", "Oxygen", "Osmium", "Oxide"],
    answer: 1
  },
  {
    question: "In which year did World War II end?",
    options: ["1943", "1944", "1945", "1946"],
    answer: 2
  },
  {
    question: "What is the fastest land animal?",
    options: ["Lion", "Horse", "Cheetah", "Leopard"],
    answer: 2
  },
  {
    question: "Which language is known as the language of the web?",
    options: ["Python", "Java", "C++", "JavaScript"],
    answer: 3
  },
  {
    question: "How many continents are there on Earth?",
    options: ["5", "6", "7", "8"],
    answer: 2
  }
];

/* ── State Variables ───────────────────────────────────────────────────── */
var TOTAL_TIME    = 20;   // seconds per question
var currentIndex  = 0;
var score         = 0;
var correctCount  = 0;
var wrongCount    = 0;
var skippedCount  = 0;
var timerInterval = null;
var timeLeft      = TOTAL_TIME;
var answered      = false;
var userAnswers   = [];   // stores { chosen: index|null, correct: index }

/* ── DOM References (declared here, assigned after DOM loads) ──────────── */
var startScreen, quizScreen, resultScreen, reviewScreen;
var startBtn, nextBtn, restartBtn, reviewBtn, backBtn;
var qCounter, liveScore, progressFill, timerBar, timerText;
var questionText, optionsGrid, feedback;

/* ── Wait for DOM before doing anything ────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {

  // Assign DOM references
  startScreen  = document.getElementById('start-screen');
  quizScreen   = document.getElementById('quiz-screen');
  resultScreen = document.getElementById('result-screen');
  reviewScreen = document.getElementById('review-screen');

  startBtn   = document.getElementById('start-btn');
  nextBtn    = document.getElementById('next-btn');
  restartBtn = document.getElementById('restart-btn');
  reviewBtn  = document.getElementById('review-btn');
  backBtn    = document.getElementById('back-btn');

  qCounter     = document.getElementById('q-counter');
  liveScore    = document.getElementById('live-score');
  progressFill = document.getElementById('progress-fill');
  timerBar     = document.getElementById('timer-bar');
  timerText    = document.getElementById('timer-text');
  questionText = document.getElementById('question-text');
  optionsGrid  = document.getElementById('options-grid');
  feedback     = document.getElementById('feedback');

  // Attach event listeners
  startBtn.addEventListener('click', startQuiz);
  nextBtn.addEventListener('click', nextQuestion);
  restartBtn.addEventListener('click', restartQuiz);
  reviewBtn.addEventListener('click', showReview);
  backBtn.addEventListener('click', function () { showScreen(resultScreen); });

}); // end DOMContentLoaded

/* ══════════════════════════════════════════════
   CORE FUNCTIONS
   ══════════════════════════════════════════════ */

/* ── Start Quiz ─────────────────────────────────────────────────────────── */
function startQuiz() {
  currentIndex = 0;
  score        = 0;
  correctCount = 0;
  wrongCount   = 0;
  skippedCount = 0;
  userAnswers  = [];

  showScreen(quizScreen);
  loadQuestion();
}

/* ── Load a Question ────────────────────────────────────────────────────── */
function loadQuestion() {
  answered = false;
  timeLeft = TOTAL_TIME;

  var q = QUESTIONS[currentIndex];

  // Update counter, score and progress
  qCounter.textContent     = 'Question ' + (currentIndex + 1) + ' of ' + QUESTIONS.length;
  liveScore.textContent    = score;
  progressFill.style.width = ((currentIndex / QUESTIONS.length) * 100) + '%';

  // Set question text
  questionText.textContent = q.question;

  // Build option buttons
  var letters = ['A', 'B', 'C', 'D'];
  optionsGrid.innerHTML = q.options.map(function (opt, i) {
    return (
      '<button class="option-btn" data-index="' + i + '">' +
        '<span class="opt-letter">' + letters[i] + '</span>' +
        '<span>' + opt + '</span>' +
      '</button>'
    );
  }).join('');

  // Attach click handlers
  optionsGrid.querySelectorAll('.option-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectAnswer(parseInt(btn.getAttribute('data-index')));
    });
  });

  // Reset UI state
  hideFeedback();
  nextBtn.classList.add('hidden');

  timerBar.style.width = '100%';
  timerBar.classList.remove('warning', 'danger');
  timerText.textContent = TOTAL_TIME;

  startTimer();
}

/* ══════════════════════════════════════════════
   TIMER
   ══════════════════════════════════════════════ */

function startTimer() {
  clearInterval(timerInterval);

  timerInterval = setInterval(function () {
    timeLeft--;
    timerText.textContent = timeLeft;
    timerBar.style.width  = ((timeLeft / TOTAL_TIME) * 100) + '%';

    // Change colour based on urgency
    if (timeLeft <= 5) {
      timerBar.classList.add('danger');
      timerBar.classList.remove('warning');
    } else if (timeLeft <= 10) {
      timerBar.classList.add('warning');
    }

    // Timer expired
    if (timeLeft <= 0) {
      clearInterval(timerInterval);
      timeOut();
    }
  }, 1000);
}

function stopTimer() {
  clearInterval(timerInterval);
}

/* ── Time Out (no answer selected) ─────────────────────────────────────── */
function timeOut() {
  answered = true;
  skippedCount++;
  userAnswers.push({ chosen: null, correct: QUESTIONS[currentIndex].answer });

  revealCorrect();
  showFeedback('time-fb', "⏱ Time's up! The correct answer is highlighted.");
  nextBtn.classList.remove('hidden');
}

/* ══════════════════════════════════════════════
   ANSWER SELECTION
   ══════════════════════════════════════════════ */

function selectAnswer(chosenIndex) {
  if (answered) return;   // prevent double-click
  answered = true;
  stopTimer();

  var correctIndex = QUESTIONS[currentIndex].answer;
  var buttons      = optionsGrid.querySelectorAll('.option-btn');

  // Disable all options
  buttons.forEach(function (b) { b.classList.add('answered'); });

  // Record the user's choice
  userAnswers.push({ chosen: chosenIndex, correct: correctIndex });

  if (chosenIndex === correctIndex) {
    // ✅ Correct
    correctCount++;
    score += 10;
    liveScore.textContent = score;
    buttons[chosenIndex].classList.add('correct');
    showFeedback('correct-fb', '✅ Correct! Well done!');
  } else {
    // ❌ Wrong
    wrongCount++;
    buttons[chosenIndex].classList.add('wrong');
    revealCorrect();
    showFeedback('wrong-fb', '❌ Wrong! The correct answer is highlighted.');
  }

  nextBtn.classList.remove('hidden');
}

/* Highlight the correct option green */
function revealCorrect() {
  var idx     = QUESTIONS[currentIndex].answer;
  var buttons = optionsGrid.querySelectorAll('.option-btn');
  buttons.forEach(function (b) { b.classList.add('answered'); });
  buttons[idx].classList.add('correct');
}

/* ══════════════════════════════════════════════
   FEEDBACK BANNER
   ══════════════════════════════════════════════ */

function showFeedback(type, message) {
  feedback.textContent = message;
  feedback.className   = 'feedback ' + type;
}

function hideFeedback() {
  feedback.textContent = '';
  feedback.className   = 'feedback hidden';
}

/* ══════════════════════════════════════════════
   NAVIGATION
   ══════════════════════════════════════════════ */

function nextQuestion() {
  currentIndex++;
  if (currentIndex >= QUESTIONS.length) {
    showResults();
  } else {
    loadQuestion();
  }
}

/* ══════════════════════════════════════════════
   RESULTS SCREEN
   ══════════════════════════════════════════════ */

function showResults() {
  stopTimer();

  // Safety tally for skipped
  skippedCount = QUESTIONS.length - correctCount - wrongCount;

  showScreen(resultScreen);

  // Dynamic emoji + title based on score
  var emoji = document.getElementById('result-emoji');
  var title = document.getElementById('result-title');
  var sub   = document.getElementById('result-sub');

  if (correctCount === 10) {
    emoji.textContent = '🏆';
    title.textContent = 'Perfect Score!';
    sub.textContent   = 'Outstanding! You got every question right!';
  } else if (correctCount >= 7) {
    emoji.textContent = '🎉';
    title.textContent = 'Great Job!';
    sub.textContent   = 'You know your stuff! Almost perfect!';
  } else if (correctCount >= 4) {
    emoji.textContent = '👏';
    title.textContent = 'Not Bad!';
    sub.textContent   = 'Solid effort! Keep practising to improve!';
  } else {
    emoji.textContent = '💪';
    title.textContent = 'Keep Going!';
    sub.textContent   = "Don't give up — try again and beat your score!";
  }

  // Fill in stats
  document.getElementById('score-big').textContent   = correctCount;
  document.getElementById('bk-correct').textContent  = correctCount;
  document.getElementById('bk-wrong').textContent    = wrongCount;
  document.getElementById('bk-skipped').textContent  = skippedCount;

  // Animate the SVG score ring
  var circumference = 326.7;
  var offset = circumference - (correctCount / QUESTIONS.length) * circumference;
  setTimeout(function () {
    document.getElementById('score-ring').style.strokeDashoffset = offset;
  }, 200);
}

/* ══════════════════════════════════════════════
   REVIEW SCREEN
   ══════════════════════════════════════════════ */

function showReview() {
  showScreen(reviewScreen);

  var letters = ['A', 'B', 'C', 'D'];

  document.getElementById('review-list').innerHTML = QUESTIONS.map(function (q, i) {
    var ua          = userAnswers[i];
    var chosenIdx   = ua ? ua.chosen : null;
    var correctIdx  = q.answer;
    var correctText = letters[correctIdx] + '. ' + q.options[correctIdx];
    var answerHTML  = '';

    if (chosenIdx === null) {
      // Skipped / timed out
      answerHTML =
        '<div class="review-answer skipped-ans">⏱ Skipped — Correct: ' + correctText + '</div>';
    } else if (chosenIdx === correctIdx) {
      // Correct
      answerHTML =
        '<div class="review-answer correct-ans">✅ Your answer: ' +
          letters[chosenIdx] + '. ' + q.options[chosenIdx] +
        '</div>';
    } else {
      // Wrong
      answerHTML =
        '<div class="review-answer wrong-ans">❌ Your answer: ' +
          letters[chosenIdx] + '. ' + q.options[chosenIdx] +
        '</div>' +
        '<div class="review-answer correct-ans">✅ Correct: ' + correctText + '</div>';
    }

    return (
      '<div class="review-item">' +
        '<div class="review-q">Q' + (i + 1) + '. ' + q.question + '</div>' +
        '<div class="review-row">' + answerHTML + '</div>' +
      '</div>'
    );
  }).join('');
}

/* ══════════════════════════════════════════════
   RESTART
   ══════════════════════════════════════════════ */

function restartQuiz() {
  // Reset the ring animation before starting
  document.getElementById('score-ring').style.strokeDashoffset = '326.7';
  startQuiz();
}

/* ══════════════════════════════════════════════
   SCREEN SWITCHER
   ══════════════════════════════════════════════ */

function showScreen(targetScreen) {
  var allScreens = [startScreen, quizScreen, resultScreen, reviewScreen];

  allScreens.forEach(function (s) {
    s.classList.add('hidden');
  });

  targetScreen.classList.remove('hidden');

  // Re-trigger the fade-up entrance animation
  targetScreen.style.animation = 'none';
  targetScreen.offsetHeight;          // force reflow
  targetScreen.style.animation = '';
}