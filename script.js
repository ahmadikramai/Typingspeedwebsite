const WORD_POOL = [
    "the", "be", "to", "of", "and", "a", "in", "that", "have", "it", "for", "not", "on", "with", "he",
    "as", "you", "do", "at", "this", "but", "his", "by", "from", "they", "we", "say", "her", "she", "or",
    "an", "will", "my", "one", "all", "would", "there", "their", "what", "so", "up", "out", "if", "about",
    "who", "get", "which", "go", "me", "when", "make", "can", "like", "time", "no", "just", "him", "know",
    "take", "people", "into", "year", "your", "good", "some", "could", "them", "see", "other", "than", "then",
    "now", "look", "only", "come", "its", "over", "think", "also", "back", "after", "use", "two", "how",
    "our", "work", "first", "well", "way", "even", "new", "want", "because", "any", "these", "give", "day",
    "most", "us", "great", "between", "need", "large", "often", "hand", "high", "place", "hold", "point",
    "world", "small", "number", "off", "always", "move", "live", "without", "both", "right", "seem", "next",
    "hard", "open", "example", "begin", "life", "always", "those", "both", "paper", "together", "got", "group",
    "often", "run", "important", "until", "children", "side", "feet", "car", "mile", "night", "walk", "white",
    "sea", "began", "grow", "took", "river", "four", "state", "once", "book", "hear", "stop", "without", "second",
    "later", "miss", "idea", "enough", "eat", "face", "watch", "far", "indian", "real", "almost", "let", "above",
    "girl", "sometimes", "mountain", "cut", "young", "talk", "soon", "list", "song", "leave", "family", "body"
];

let words = [], currentWordIndex = 0, currentCharIndex = 0;
let timer = null, timeLeft = 60, totalTime = 60;
let started = false, finished = false;
let correctChars = 0, totalTyped = 0, errorCount = 0;
let correctWords = 0;

const wordsContainer = document.getElementById('words-container');
const input = document.getElementById('typing-input');
const statTime = document.getElementById('stat-time');
const statWpm = document.getElementById('stat-wpm');
const statAcc = document.getElementById('stat-acc');
const statChars = document.getElementById('stat-chars');
const timerStat = document.getElementById('timer-stat');
const progressFill = document.getElementById('progress-fill');
const wordDisplay = document.getElementById('word-display');
const resultScreen = document.getElementById('result-screen');

function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

function generateWords(count = 80) {
    const pool = shuffle(WORD_POOL);
    const result = [];
    for (let i = 0; i < count; i++) result.push(pool[i % pool.length]);
    return result;
}

function buildDOM() {
    wordsContainer.innerHTML = '';
    words.forEach((word, wi) => {
        const wordEl = document.createElement('span');
        wordEl.className = 'word';
        wordEl.dataset.index = wi;
        word.split('').forEach((ch, ci) => {
            const span = document.createElement('span');
            span.className = 'char';
            span.textContent = ch;
            span.dataset.word = wi;
            span.dataset.char = ci;
            wordEl.appendChild(span);
        });
        // space char for spacing
        const space = document.createElement('span');
        space.className = 'char space';
        space.dataset.word = wi;
        space.dataset.char = word.length;
        space.textContent = ' ';
        wordEl.appendChild(space);
        wordsContainer.appendChild(wordEl);
    });
    updateCursor();
}

function getChar(wi, ci) {
    const word = wordsContainer.querySelector(`[data-index="${wi}"]`);
    if (!word) return null;
    return word.querySelector(`[data-char="${ci}"]`);
}

function updateCursor() {
    document.querySelectorAll('.char.cursor').forEach(el => el.classList.remove('cursor'));
    const ch = getChar(currentWordIndex, currentCharIndex);
    if (ch) ch.classList.add('cursor');
}

function scrollToCurrentWord() {
    const wordEl = wordsContainer.querySelector(`[data-index="${currentWordIndex}"]`);
    if (!wordEl) return;
    const containerTop = wordsContainer.getBoundingClientRect().top;
    const wordTop = wordEl.getBoundingClientRect().top;
    const offset = wordTop - containerTop;
    if (offset > 60) {
        wordsContainer.style.transform = `translateY(-${offset - 30}px)`;
    }
}

function startTimer() {
    if (started) return;
    started = true;
    wordDisplay.classList.add('active');
    timer = setInterval(() => {
        timeLeft--;
        statTime.textContent = timeLeft;
        progressFill.style.width = ((totalTime - timeLeft) / totalTime * 100) + '%';
        if (timeLeft <= 10) timerStat.classList.add('urgent');
        updateLiveStats();
        if (timeLeft <= 0) endTest();
    }, 1000);
}

function updateLiveStats() {
    const elapsed = totalTime - timeLeft;
    const wpm = elapsed > 0 ? Math.round((correctChars / 5) / (elapsed / 60)) : 0;
    statWpm.textContent = wpm;
    const acc = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;
    statAcc.textContent = acc + '%';
    statChars.textContent = correctChars;
}

function endTest() {
    clearInterval(timer);
    finished = true;
    input.disabled = true;
    wordDisplay.classList.remove('active');

    const elapsed = totalTime;
    const wpm = Math.round((correctChars / 5) / (elapsed / 60));
    const acc = totalTyped > 0 ? Math.round((correctChars / totalTyped) * 100) : 100;

    document.getElementById('result-wpm').textContent = wpm;
    document.getElementById('result-acc').textContent = acc + '%';
    document.getElementById('result-chars').textContent = correctChars;
    document.getElementById('result-errors').textContent = errorCount;

    wordsContainer.parentElement.style.display = 'none';
    resultScreen.classList.add('show');
}

function resetTest(newText = false) {
    clearInterval(timer);
    timer = null;
    started = false;
    finished = false;
    timeLeft = totalTime;
    currentWordIndex = 0;
    currentCharIndex = 0;
    correctChars = 0;
    totalTyped = 0;
    errorCount = 0;

    statTime.textContent = totalTime;
    statWpm.textContent = '0';
    statAcc.textContent = '100%';
    statChars.textContent = '0';
    progressFill.style.width = '0%';
    timerStat.classList.remove('urgent');
    wordsContainer.style.transform = '';

    input.value = '';
    input.disabled = false;
    resultScreen.classList.remove('show');
    wordsContainer.parentElement.style.display = 'block';
    wordDisplay.classList.remove('active');

    if (newText) words = generateWords();
    buildDOM();
    input.focus();
}

input.addEventListener('input', (e) => {
    if (finished) return;
    if (!started) startTimer();

    const val = input.value;
    const currentWord = words[currentWordIndex];

    if (val.endsWith(' ')) {
        // move to next word
        const typed = val.trim();
        const correct = typed === currentWord;
        if (correct) correctWords++;
        // mark remaining chars of current word
        for (let i = 0; i < currentWord.length; i++) {
            const ch = getChar(currentWordIndex, i);
            if (ch && !ch.classList.contains('correct') && !ch.classList.contains('wrong')) {
                ch.classList.add('wrong');
                errorCount++;
            }
        }
        currentWordIndex++;
        currentCharIndex = 0;
        input.value = '';
        updateCursor();
        scrollToCurrentWord();
        return;
    }

    // Update char coloring
    for (let i = 0; i < Math.max(val.length, currentWord.length); i++) {
        const ch = getChar(currentWordIndex, i);
        if (!ch) continue;
        if (i < val.length) {
            if (val[i] === currentWord[i]) {
                ch.classList.add('correct');
                ch.classList.remove('wrong');
            } else {
                ch.classList.add('wrong');
                ch.classList.remove('correct');
            }
        } else {
            ch.classList.remove('correct', 'wrong');
        }
    }

    // Track typed chars
    const prevLen = currentCharIndex;
    currentCharIndex = val.length;

    if (val.length > prevLen) {
        totalTyped++;
        if (val.length <= currentWord.length && val[val.length - 1] === currentWord[val.length - 1]) {
            correctChars++;
        } else {
            errorCount++;
        }
    } else if (val.length < prevLen) {
        // backspace — undo last typed
        if (correctChars > 0) correctChars--;
    }

    updateCursor();
    updateLiveStats();
});

document.querySelectorAll('.time-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.time-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        totalTime = parseInt(btn.dataset.time);
        resetTest(false);
    });
});

document.getElementById('btn-reset').addEventListener('click', () => resetTest(false));
document.getElementById('btn-new-text').addEventListener('click', () => resetTest(true));
document.getElementById('btn-try-again').addEventListener('click', () => resetTest(false));

document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') { e.preventDefault(); resetTest(false); }
    if (e.key === 'Enter' && !input.matches(':focus')) resetTest(true);
});

// Init
words = generateWords();
buildDOM();
input.focus();
