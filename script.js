const START_TIME = 15;
const MIN_TIME = 5;
const TIME_STEP = 0.4;

const scoreEl = document.getElementById('score');
const highscoreEl = document.getElementById('highscore');
const timeEl = document.getElementById('time');
const timerFill = document.getElementById('timerFill');
const promptEl = document.getElementById('prompt');
const form = document.getElementById('form');
const input = document.getElementById('input');
const submitBtn = document.getElementById('submitBtn');
const messageEl = document.getElementById('message');
const startBtn = document.getElementById('startBtn');
const chainEl = document.getElementById('chain');

let score = 0;
let highscore = Number(localStorage.getItem('wortketten-highscore') || 0);
let timeLeft = START_TIME;
let maxTime = START_TIME;
let nextLetter = null;
let usedWords = new Set();
let timerInterval = null;
let running = false;

highscoreEl.textContent = highscore;

function normalize(word) {
  return word.trim().toLowerCase();
}

function setPrompt() {
  if (nextLetter === null) {
    promptEl.innerHTML = 'Gib ein <strong>beliebiges</strong> Wort ein, um die Kette zu starten!';
  } else {
    promptEl.innerHTML = `Nächstes Wort beginnt mit <span class="letter">${nextLetter.toUpperCase()}</span>`;
  }
}

function updateTimerBar() {
  const pct = Math.max(0, (timeLeft / maxTime) * 100);
  timerFill.style.width = pct + '%';
  timeEl.textContent = timeLeft.toFixed(1);
}

function startTimer() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timeLeft -= 0.1;
    if (timeLeft <= 0) {
      timeLeft = 0;
      updateTimerBar();
      endGame('⏰ Zeit abgelaufen!');
      return;
    }
    updateTimerBar();
  }, 100);
}

function showMessage(text, type) {
  messageEl.textContent = text;
  messageEl.className = 'message' + (type ? ' ' + type : '');
}

function addToChain(word) {
  const span = document.createElement('span');
  span.textContent = word;
  chainEl.appendChild(span);
  chainEl.scrollTop = chainEl.scrollHeight;
}

function startGame() {
  score = 0;
  usedWords = new Set();
  nextLetter = null;
  maxTime = START_TIME;
  timeLeft = START_TIME;
  running = true;

  scoreEl.textContent = score;
  chainEl.innerHTML = '';
  showMessage('', '');
  setPrompt();
  updateTimerBar();

  input.disabled = false;
  submitBtn.disabled = false;
  input.value = '';
  input.focus();
  startBtn.textContent = 'Neustart';

  startTimer();
}

function endGame(reason) {
  running = false;
  clearInterval(timerInterval);
  input.disabled = true;
  submitBtn.disabled = true;

  if (score > highscore) {
    highscore = score;
    localStorage.setItem('wortketten-highscore', highscore);
    highscoreEl.textContent = highscore;
    showMessage(`${reason} Neuer Highscore: ${score}! 🎉`, 'error');
  } else {
    showMessage(`${reason} Spiel beendet mit ${score} Punkten.`, 'error');
  }
  promptEl.innerHTML = 'Drücke <strong>Neustart</strong>, um es erneut zu versuchen!';
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!running) return;

  const word = normalize(input.value);
  input.value = '';
  input.focus();

  if (word.length < 2) {
    endGame('❌ Das Wort ist zu kurz.');
    return;
  }

  if (nextLetter !== null && word[0] !== nextLetter) {
    endGame(`❌ "${word}" beginnt nicht mit "${nextLetter.toUpperCase()}".`);
    return;
  }

  if (usedWords.has(word)) {
    endGame(`❌ "${word}" wurde bereits verwendet.`);
    return;
  }

  // Valid word
  usedWords.add(word);
  addToChain(word);
  score++;
  scoreEl.textContent = score;
  showMessage('✅ Richtig!', 'success');

  nextLetter = word[word.length - 1];
  setPrompt();

  maxTime = Math.max(MIN_TIME, START_TIME - score * TIME_STEP);
  timeLeft = maxTime;
  updateTimerBar();
});

startBtn.addEventListener('click', startGame);
