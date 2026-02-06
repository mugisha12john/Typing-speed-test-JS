// Typing Speed Test Application
// Version 1.0
// Measures typing speed (WPM) and accuracy

let testData = {
  easy: [],
  medium: [],
  hard: [],
};

let currentTest = {
  text: "",
  difficulty: "easy",
  startTime: null,
  endTime: null,
  isRunning: false,
  timeRemaining: 60,
  timer: null,
  typedChars: 0,
  correctChars: 0,
  errors: 0,
  currentIndex: 0,
};

// DOM Elements
const elements = {
  textDisplay: document.getElementById("textDisplay"),
  typingInput: document.getElementById("typingInput"),
  startBtn: document.getElementById("startBtn"),
  restartBtn: document.getElementById("restartBtn"),
  wpmDisplay: document.getElementById("wpmDisplay"),
  accuracyDisplay: document.getElementById("accuracyDisplay"),
  timeDisplay: document.getElementById("timeDisplay"),
  personalBest: document.getElementById("personalBest"),
  resultsModal: document.getElementById("resultsModal"),
  finalWPM: document.getElementById("finalWPM"),
  finalAccuracy: document.getElementById("finalAccuracy"),
  finalChars: document.getElementById("finalChars"),
  newPBMessage: document.getElementById("newPBMessage"),
  closeResultsBtn: document.getElementById("closeResultsBtn"),
  difficultyBtns: document.querySelectorAll(".difficulty-btn"),
};

// Load test data from JSON file
async function loadTestData() {
  try {
    const response = await fetch("data.json");
    const data = await response.json();
    testData = data;
    console.log('Test data loaded successfully:', Object.keys(testData));
  } catch (error) {
    console.error("Error loading test data:", error);
    // Fallback data
    testData.easy = [
      {
        id: "easy-1",
        text: "The quick brown fox jumps over the lazy dog. This is a simple typing test to measure your typing speed and accuracy.",
      },
    ];
  }
}

// Get random text based on difficulty
function getRandomText(difficulty = "easy") {
  const texts = testData[difficulty] || testData.easy;
  if (texts.length === 0)
    return "No text available. Please check data.json file.";
  const randomIndex = Math.floor(Math.random() * texts.length);
  return texts[randomIndex].text;
}

// Initialize test
function initializeTest() {
  currentTest.text = getRandomText(currentTest.difficulty);
  currentTest.typedChars = 0;
  currentTest.correctChars = 0;
  currentTest.errors = 0;
  currentTest.currentIndex = 0;
  currentTest.timeRemaining = 60;
  currentTest.isRunning = false;

  displayText();
  elements.typingInput.value = "";
  elements.typingInput.disabled = false;
  elements.typingInput.focus();
  updateStats();
}

// Display text with highlighting
function displayText() {
  const text = currentTest.text;
  const typed = elements.typingInput.value;
  let html = "";

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (i < typed.length) {
      if (typed[i] === char) {
        html += `<span class="text-green-400">${char}</span>`;
      } else {
        html += `<span class="text-red-400 bg-red-900 bg-opacity-30">${char}</span>`;
      }
    } else if (i === typed.length) {
      html += `<span class="bg-blue-600 bg-opacity-30">${char}</span>`;
    } else {
      html += `<span class="text-neutral-400">${char}</span>`;
    }
  }

  elements.textDisplay.innerHTML = html;
}

// Start test
function startTest() {
  if (currentTest.isRunning) return;

  currentTest.isRunning = true;
  currentTest.startTime = Date.now();
  elements.startBtn.classList.add("hidden");
  elements.restartBtn.classList.remove("hidden");

  // Start timer
  currentTest.timer = setInterval(() => {
    currentTest.timeRemaining--;
    updateStats();

    if (currentTest.timeRemaining <= 0) {
      endTest();
    }
  }, 1000);

  elements.typingInput.focus();
}

// End test
function endTest() {
  currentTest.isRunning = false;
  currentTest.endTime = Date.now();
  clearInterval(currentTest.timer);

  elements.typingInput.disabled = true;

  // Calculate final stats
  const wpm = calculateWPM();
  const accuracy = calculateAccuracy();

  // Update personal best
  const currentBest = parseInt(localStorage.getItem("personalBest") || "0");
  let isNewPB = false;

  if (wpm > currentBest) {
    localStorage.setItem("personalBest", wpm.toString());
    elements.personalBest.textContent = `${wpm} WPM`;
    isNewPB = true;
  }

  // Show results modal
  showResults(wpm, accuracy, isNewPB);
}

// Calculate WPM
function calculateWPM() {
  const timeElapsed = (60 - currentTest.timeRemaining) / 60; // in minutes
  if (timeElapsed === 0) return 0;
  const wordsTyped = currentTest.correctChars / 5; // Standard: 5 chars = 1 word
  return Math.round(wordsTyped / timeElapsed);
}

// Calculate accuracy
function calculateAccuracy() {
  if (currentTest.typedChars === 0) return 100;
  return Math.round((currentTest.correctChars / currentTest.typedChars) * 100);
}

// Update stats display
function updateStats() {
  const wpm = calculateWPM();
  const accuracy = calculateAccuracy();

  elements.wpmDisplay.textContent = wpm;
  elements.accuracyDisplay.textContent = `${accuracy}%`;
  elements.timeDisplay.textContent = `${currentTest.timeRemaining}s`;
}

// Show results modal
function showResults(wpm, accuracy, isNewPB) {
  elements.finalWPM.textContent = wpm;
  elements.finalAccuracy.textContent = `${accuracy}%`;
  elements.finalChars.textContent = currentTest.typedChars;

  if (isNewPB) {
    elements.newPBMessage.classList.remove("hidden");
  } else {
    elements.newPBMessage.classList.add("hidden");
  }

  elements.resultsModal.classList.remove("hidden");
}

// Hide results modal
function hideResults() {
  elements.resultsModal.classList.add("hidden");
}

// Restart test
function restartTest() {
  if (currentTest.timer) {
    clearInterval(currentTest.timer);
  }

  hideResults();
  initializeTest();
  elements.startBtn.classList.remove("hidden");
  elements.restartBtn.classList.add("hidden");
}

// Handle input
function handleInput(e) {
  const typed = e.target.value;

  // Start test on first key press
  if (!currentTest.isRunning && typed.length === 1) {
    startTest();
  }

  if (!currentTest.isRunning) return;

  // Update stats
  currentTest.typedChars = typed.length;
  currentTest.correctChars = 0;
  currentTest.errors = 0;

  // Count correct characters
  for (let i = 0; i < typed.length && i < currentTest.text.length; i++) {
    if (typed[i] === currentTest.text[i]) {
      currentTest.correctChars++;
    } else {
      currentTest.errors++;
    }
  }

  // Check if test is complete
  if (typed === currentTest.text) {
    endTest();
  }

  displayText();
  updateStats();
}

// Change difficulty
function changeDifficulty(difficulty) {
  currentTest.difficulty = difficulty;

  // Update button styles
  elements.difficultyBtns.forEach((btn) => {
    if (btn.dataset.difficulty === difficulty) {
      btn.classList.remove("bg-neutral-700", "hover:bg-neutral-600");
      btn.classList.add("bg-blue-600", "hover:bg-blue-700");
    } else {
      btn.classList.remove("bg-blue-600", "hover:bg-blue-700");
      btn.classList.add("bg-neutral-700", "hover:bg-neutral-600");
    }
  });

  // Restart test if running
  if (currentTest.isRunning) {
    restartTest();
  } else {
    initializeTest();
  }
}

// Event listeners
elements.startBtn.addEventListener("click", startTest);
elements.restartBtn.addEventListener("click", restartTest);
elements.closeResultsBtn.addEventListener("click", restartTest);
elements.typingInput.addEventListener("input", handleInput);

elements.difficultyBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    changeDifficulty(btn.dataset.difficulty);
  });
});

// Prevent paste
elements.typingInput.addEventListener("paste", (e) => {
  e.preventDefault();
});

// Initialize app
async function init() {
  await loadTestData();

  // Load personal best
  const personalBest = localStorage.getItem("personalBest") || "0";
  elements.personalBest.textContent = `${personalBest} WPM`;

  initializeTest();
}

// Start the app
init();
