const TOTAL_QUESTIONS = 10;
const TIME_LIMIT = 15;

const startScreen = document.getElementById("startScreen");
const quizScreen = document.getElementById("quizScreen");
const resultScreen = document.getElementById("resultScreen");

const bestBadge = document.getElementById("bestBadge");
const startBest = document.getElementById("startBest");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const nextBtn = document.getElementById("nextBtn");
const reviewBtn = document.getElementById("reviewBtn");
const resetScoreBtn = document.getElementById("resetScoreBtn");

const qNumber = document.getElementById("qNumber");
const qTotal = document.getElementById("qTotal");
const scoreText = document.getElementById("scoreText");
const streakBadge = document.getElementById("streakBadge");
const timerBox = document.getElementById("timerBox");
const timerText = document.getElementById("timerText");
const progressBar = document.getElementById("progressBar");
const categoryTag = document.getElementById("categoryTag");
const questionText = document.getElementById("questionText");
const optionsBox = document.getElementById("optionsBox");
const feedbackBox = document.getElementById("feedbackBox");
const feedbackTitle = document.getElementById("feedbackTitle");
const feedbackFact = document.getElementById("feedbackFact");

const newRecord = document.getElementById("newRecord");
const resultTitle = document.getElementById("resultTitle");
const resultSub = document.getElementById("resultSub");
const finalScore = document.getElementById("finalScore");
const accuracyText = document.getElementById("accuracyText");
const bestStreakText = document.getElementById("bestStreakText");
const totalTimeText = document.getElementById("totalTimeText");
const allTimeBest = document.getElementById("allTimeBest");
const reviewSection = document.getElementById("reviewSection");
const reviewList = document.getElementById("reviewList");

let quizQuestions = [];
let currentIndex = 0;
let score = 0;
let streak = 0;
let bestStreak = 0;
let timeLeft = TIME_LIMIT;
let totalTime = 0;
let timer = null;
let answered = false;
let resultsHistory = [];

function shuffleArray(arr) {
  let copy = arr.slice();
  for (let i = copy.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    let temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function getBestScore() {
  let saved = localStorage.getItem("cricketQuizBest");
  if (saved) {
    return parseInt(saved, 10);
  }
  return 0;
}

function updateBestDisplay() {
  let best = getBestScore();
  bestBadge.textContent = best + "/" + TOTAL_QUESTIONS;
  startBest.textContent = best + "/" + TOTAL_QUESTIONS;
  allTimeBest.textContent = best + "/" + TOTAL_QUESTIONS;
}

function showScreen(screen) {
  startScreen.classList.remove("active");
  quizScreen.classList.remove("active");
  resultScreen.classList.remove("active");
  screen.classList.add("active");
}

function startGame() {
  clearInterval(timer);

  quizQuestions = shuffleArray(questions).slice(0, TOTAL_QUESTIONS);
  for (let i = 0; i < quizQuestions.length; i++) {
    quizQuestions[i] = {
      category: quizQuestions[i].category,
      question: quizQuestions[i].question,
      options: shuffleArray(quizQuestions[i].options),
      answer: quizQuestions[i].answer,
      fact: quizQuestions[i].fact
    };
  }

  currentIndex = 0;
  score = 0;
  streak = 0;
  bestStreak = 0;
  totalTime = 0;
  resultsHistory = [];
  answered = false;

  qTotal.textContent = TOTAL_QUESTIONS;
  scoreText.textContent = "0";
  streakBadge.classList.add("hidden");
  reviewSection.classList.add("hidden");
  reviewBtn.textContent = "Show Answers";

  createProgressDots();
  showScreen(quizScreen);
  showQuestion();
}

function createProgressDots() {
  progressBar.innerHTML = "";
  for (let i = 0; i < TOTAL_QUESTIONS; i++) {
    let dot = document.createElement("div");
    dot.className = "dot";
    progressBar.appendChild(dot);
  }
}

function updateProgressDots() {
  let dots = progressBar.children;
  for (let i = 0; i < dots.length; i++) {
    dots[i].className = "dot";
    if (i < resultsHistory.length) {
      dots[i].classList.add(resultsHistory[i].status);
    } else if (i === currentIndex) {
      dots[i].classList.add("current");
    }
  }
}

function showQuestion() {
  answered = false;
  let q = quizQuestions[currentIndex];

  qNumber.textContent = currentIndex + 1;
  categoryTag.textContent = q.category;
  questionText.textContent = q.question;

  feedbackBox.className = "feedback hidden";
  nextBtn.textContent = currentIndex === TOTAL_QUESTIONS - 1 ? "See Results" : "Next";

  optionsBox.innerHTML = "";
  for (let i = 0; i < q.options.length; i++) {
    let btn = document.createElement("button");
    btn.className = "option-btn";
    btn.type = "button";

    let numSpan = document.createElement("span");
    numSpan.className = "option-num";
    numSpan.textContent = i + 1;

    let textSpan = document.createElement("span");
    textSpan.textContent = q.options[i];

    btn.appendChild(numSpan);
    btn.appendChild(textSpan);

    let optionValue = q.options[i];
    btn.addEventListener("click", function () {
      checkAnswer(optionValue);
    });

    optionsBox.appendChild(btn);
  }

  updateProgressDots();
  startTimer();
}

function startTimer() {
  clearInterval(timer);
  timeLeft = TIME_LIMIT;
  updateTimerUI();

  timer = setInterval(function () {
    timeLeft--;
    updateTimerUI();

    if (timeLeft <= 0) {
      clearInterval(timer);
      handleTimeOut();
    }
  }, 1000);
}

function updateTimerUI() {
  timerText.textContent = timeLeft;
  timerBox.classList.remove("warning", "danger");
  if (timeLeft <= 4) {
    timerBox.classList.add("danger");
  } else if (timeLeft <= 8) {
    timerBox.classList.add("warning");
  }
}

function checkAnswer(selected) {
  if (answered) return;
  answered = true;
  clearInterval(timer);

  let timeUsed = TIME_LIMIT - timeLeft;
  totalTime += timeUsed;

  let q = quizQuestions[currentIndex];
  let status = "wrong";

  if (selected === q.answer) {
    score++;
    streak++;
    if (streak > bestStreak) {
      bestStreak = streak;
    }
    status = "correct";
    feedbackTitle.textContent = streak >= 3 ? "Six! " + streak + " in a row!" : "Correct!";
  } else {
    streak = 0;
    feedbackTitle.textContent = "Wrong! Correct answer: " + q.answer;
  }

  scoreText.textContent = score;
  if (streak >= 2) {
    streakBadge.classList.remove("hidden");
    streakBadge.textContent = streak + " streak";
  } else {
    streakBadge.classList.add("hidden");
  }

  highlightButtons(q.answer, selected);

  resultsHistory.push({
    question: q.question,
    selected: selected,
    answer: q.answer,
    status: status
  });

  feedbackBox.className = "feedback " + status;
  feedbackFact.textContent = q.fact;
  updateProgressDots();
}

function handleTimeOut() {
  if (answered) return;
  answered = true;
  totalTime += TIME_LIMIT;
  streak = 0;
  streakBadge.classList.add("hidden");

  let q = quizQuestions[currentIndex];
  highlightButtons(q.answer, null);

  resultsHistory.push({
    question: q.question,
    selected: "No answer",
    answer: q.answer,
    status: "timeout"
  });

  feedbackBox.className = "feedback timeout";
  feedbackTitle.textContent = "Time's Up! Answer: " + q.answer;
  feedbackFact.textContent = q.fact;
  updateProgressDots();
}

function highlightButtons(correctAnswer, selectedOption) {
  let buttons = optionsBox.querySelectorAll(".option-btn");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].disabled = true;
    let text = buttons[i].querySelectorAll("span")[1].textContent;

    if (text === correctAnswer) {
      buttons[i].classList.add("correct");
    } else if (text === selectedOption) {
      buttons[i].classList.add("wrong");
    } else {
      buttons[i].classList.add("dimmed");
    }
  }
}

function nextQuestion() {
  if (!answered) return;

  if (currentIndex < TOTAL_QUESTIONS - 1) {
    currentIndex++;
    showQuestion();
  } else {
    showResults();
  }
}

function showResults() {
  clearInterval(timer);

  let oldBest = getBestScore();
  if (score > oldBest) {
    localStorage.setItem("cricketQuizBest", score);
    newRecord.classList.remove("hidden");
  } else {
    newRecord.classList.add("hidden");
  }

  updateBestDisplay();

  if (score === TOTAL_QUESTIONS) {
    resultTitle.textContent = "World Champion!";
    resultSub.textContent = "Perfect score! You really know cricket.";
  } else if (score >= 8) {
    resultTitle.textContent = "Century Maker!";
    resultSub.textContent = "Awesome batting under pressure.";
  } else if (score >= 6) {
    resultTitle.textContent = "Solid Middle Order";
    resultSub.textContent = "Good game! Almost at the top.";
  } else if (score >= 4) {
    resultTitle.textContent = "Fighting Tailender";
    resultSub.textContent = "Not bad, try again to beat your score.";
  } else {
    resultTitle.textContent = "Golden Duck!";
    resultSub.textContent = "Tough pitch — give it another go!";
  }

  finalScore.textContent = score;
  accuracyText.textContent = Math.round((score / TOTAL_QUESTIONS) * 100) + "%";
  bestStreakText.textContent = bestStreak;
  totalTimeText.textContent = totalTime + "s";

  buildReviewList();
  showScreen(resultScreen);
}

function buildReviewList() {
  reviewList.innerHTML = "";
  for (let i = 0; i < resultsHistory.length; i++) {
    let item = resultsHistory[i];
    let div = document.createElement("div");
    div.className = "review-item " + item.status;

    let heading = document.createElement("h5");
    heading.textContent = (i + 1) + ". " + item.question;

    let details = document.createElement("p");
    if (item.status === "correct") {
      details.textContent = "Correct: " + item.answer;
    } else if (item.status === "timeout") {
      details.textContent = "Timed out | Answer: " + item.answer;
    } else {
      details.textContent = "You chose: " + item.selected + " | Answer: " + item.answer;
    }

    div.appendChild(heading);
    div.appendChild(details);
    reviewList.appendChild(div);
  }
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);
nextBtn.addEventListener("click", nextQuestion);

reviewBtn.addEventListener("click", function () {
  if (reviewSection.classList.contains("hidden")) {
    reviewSection.classList.remove("hidden");
    reviewBtn.textContent = "Hide Answers";
  } else {
    reviewSection.classList.add("hidden");
    reviewBtn.textContent = "Show Answers";
  }
});

resetScoreBtn.addEventListener("click", function () {
  localStorage.removeItem("cricketQuizBest");
  updateBestDisplay();
  newRecord.classList.add("hidden");
});

document.addEventListener("keydown", function (e) {
  if (!quizScreen.classList.contains("active")) return;

  if (!answered && ["1", "2", "3", "4"].includes(e.key)) {
    let idx = parseInt(e.key, 10) - 1;
    let buttons = optionsBox.querySelectorAll(".option-btn");
    if (buttons[idx]) {
      buttons[idx].click();
    }
  } else if (answered && e.key === "Enter" && document.activeElement !== nextBtn) {
    nextQuestion();
  }
});

updateBestDisplay();
