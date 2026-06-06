const FAMILIES = {
  dense: { id: 'dense', name: 'DENSE SYMBOLS', color: 'var(--green)', chars: ['$', '%', '&', '?', '@'], icon: '@' },
  containers: { id: 'containers', name: 'CONTAINERS', color: 'var(--amber)', chars: ['(', ')', '<', '>', '[', ']', '{', '}'], icon: '[' },
  marks: { id: 'marks', name: 'FLOATING MARKS', color: 'var(--hot)', chars: ['!', '"', "'", ',', '.', ':', ';', '^', '`'], icon: '*' },
  crossbars: { id: 'crossbars', name: 'CROSSBARS', color: 'var(--vio)', chars: ['#', '*', '+', 'E', 'F', 'H', 'I', 'L', 'T', 'f', 't'], icon: '+' },
  ghosts: { id: 'ghosts', name: 'GHOSTS', color: 'var(--neon)', chars: ['-', '4', '7', '=', '_', 'j', 'r'], icon: '?' },
  angles: { id: 'angles', name: 'ANGLES', color: 'var(--org)', chars: ['/', 'A', 'K', 'M', 'N', 'V', 'W', 'X', 'Y', 'Z', '\\', 'k', 'v', 'w', 'x', 'y', 'z'], icon: 'V' },
  curves: { id: 'curves', name: 'CURVES', color: 'var(--grey)', chars: ['0', '2', '3', '5', '6', '8', '9', 'B', 'C', 'D', 'G', 'J', 'O', 'P', 'Q', 'R', 'S', 'U', 'a', 'b', 'c', 'd', 'e', 'g', 'h', 'm', 'n', 'o', 'p', 'q', 's', 'u'], icon: 'C' }
};

const LEVELS = {
  1: { pairs: 3, gridClass: 'grid-lvl-1' },
  2: { pairs: 6, gridClass: 'grid-lvl-2' },
  3: { pairs: 8, gridClass: 'grid-lvl-3' }
};

let currentFamily = null;
let currentLevel = 1;

let firstCard = null;
let lockBoard = false;
let matchedPairs = 0;
let moves = 0;
let timer = null;
let seconds = 0;
let gameStarted = false;
let actualPairs = 0;

// DOM Elements
const screenSelect = document.getElementById('screen-select');
const screenGame = document.getElementById('screen-game');
const familyRoster = document.getElementById('family-roster');
const gameBoard = document.getElementById('game-board');
const timeEl = document.getElementById('time');
const movesEl = document.getElementById('moves');
const modal = document.getElementById('modal');
const btnQuit = document.getElementById('btn-quit');

// Initialize Family Selection
function initRoster() {
  familyRoster.innerHTML = '';
  Object.values(FAMILIES).forEach(fam => {
    const card = document.createElement('div');
    card.className = 'family-card';
    card.style.color = fam.color;
    card.innerHTML = `
      <div class="family-icon">${fam.icon}</div>
      <div class="family-name">${fam.name}</div>
    `;
    card.addEventListener('click', () => {
      currentFamily = fam;
      currentLevel = 1;
      startGame();
    });
    familyRoster.appendChild(card);
  });
}

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function startGame() {
  showScreen('screen-game');
  document.getElementById('current-family-title').textContent = currentFamily.name;
  document.getElementById('current-family-title').style.color = currentFamily.color;
  initLevel();
}

function shuffle(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function initLevel() {
  gameBoard.innerHTML = "";
  document.getElementById('current-level').textContent = currentLevel;
  
  firstCard = null;
  lockBoard = false;
  matchedPairs = 0;
  moves = 0;
  seconds = 0;
  gameStarted = true;

  movesEl.innerText = moves;
  timeEl.innerText = '00';
  clearInterval(timer);

  timer = setInterval(() => {
    if (gameStarted) {
      seconds++;
      timeEl.innerText = seconds.toString().padStart(2, '0');
    }
  }, 1000);

  const levelConfig = LEVELS[currentLevel];
  actualPairs = Math.min(currentFamily.chars.length, levelConfig.pairs);
  
  if (actualPairs === 5) {
    gameBoard.className = `game-board grid-10`;
  } else {
    gameBoard.className = `game-board ${levelConfig.gridClass}`;
  }

  // Select characters for this level
  const selectedChars = shuffle([...currentFamily.chars]).slice(0, actualPairs);
  const cards = shuffle([...selectedChars, ...selectedChars]);

  cards.forEach(char => {
    const card = document.createElement("div");
    card.classList.add("card");
    card.style.color = currentFamily.color;
    card.dataset.char = char;

    const front = document.createElement("div");
    front.className = "card-face card-front";

    const back = document.createElement("div");
    back.className = "card-face card-back";

    const sym = document.createElement("div");
    sym.className = "card-symbol";
    sym.textContent = char;

    const label = document.createElement("div");
    label.className = "card-label";
    const hexStr = Array.from(char).map(c => c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0')).join('');
    label.textContent = `0x${hexStr}`;

    back.appendChild(sym);
    back.appendChild(label);
    card.appendChild(front);
    card.appendChild(back);
    card.addEventListener("click", () => flipCard(card));
    gameBoard.appendChild(card);
  });
}

function flipCard(card) {
  if (lockBoard || card.classList.contains("flip") || card.classList.contains("matched")) return;
  card.classList.add("flip");

  if (!firstCard) {
    firstCard = card;
    return;
  }

  moves++;
  movesEl.innerText = moves;

  if (firstCard.dataset.char === card.dataset.char) {
    // Match
    matchedPairs++;
    firstCard.classList.add('matched');
    card.classList.add('matched');
    firstCard = null;

    if (matchedPairs === actualPairs) {
      clearInterval(timer);
      setTimeout(showLevelComplete, 600);
    }
  } else {
    // No match
    lockBoard = true;
    setTimeout(() => {
      card.classList.remove("flip");
      firstCard.classList.remove("flip");
      firstCard = null;
      lockBoard = false;
    }, 900);
  }
}

function showLevelComplete() {
  modal.classList.add('active');
  document.getElementById('modal-time').textContent = seconds;
  document.getElementById('modal-moves').textContent = moves;
  
  const actionsContainer = document.getElementById('modal-actions');
  actionsContainer.innerHTML = '';

  if (currentLevel < 3) {
    document.getElementById('modal-title').textContent = `LEVEL ${currentLevel} COMPLETE`;
    document.getElementById('modal-msg').textContent = "Pattern matching successful. Proceeding to next level.";
    
    const btnNext = document.createElement('button');
    btnNext.className = 'btn btn-neon';
    btnNext.textContent = '▸ CONTINUE';
    btnNext.onclick = () => {
      modal.classList.remove('active');
      currentLevel++;
      initLevel();
    };
    actionsContainer.appendChild(btnNext);
  } else {
    document.getElementById('modal-title').textContent = "RETRIEVAL COMPLETE";
    document.getElementById('modal-msg').textContent = `All ${currentFamily.name} specimens have been successfully recalled.`;
    
    const btnPlayAgain = document.createElement('button');
    btnPlayAgain.className = 'btn btn-neon';
    btnPlayAgain.textContent = '▸ PLAY AGAIN';
    btnPlayAgain.onclick = () => {
      modal.classList.remove('active');
      currentLevel = 1;
      initLevel();
    };

    const btnChangeFam = document.createElement('button');
    btnChangeFam.className = 'btn';
    btnChangeFam.textContent = '▸ CHANGE FAMILY';
    btnChangeFam.onclick = () => {
      modal.classList.remove('active');
      showScreen('screen-select');
    };

    actionsContainer.appendChild(btnPlayAgain);
    actionsContainer.appendChild(btnChangeFam);
  }
}

btnQuit.addEventListener('click', () => {
  clearInterval(timer);
  showScreen('screen-select');
});

// Boot
initRoster();
