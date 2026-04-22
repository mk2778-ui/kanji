

const kanjiGrid = document.getElementById('kanji-grid');
const searchInput = document.getElementById('search-input');
const hideMemorizedToggle = document.getElementById('hide-memorized-toggle');
const progressCount = document.getElementById('progress-count');
const progressBar = document.getElementById('progress-bar');
const loadingOverlay = document.getElementById('loading-overlay');

// Local storage for memorized kanji
let memorizedKanji = JSON.parse(localStorage.getItem('n1_memorized')) || [];

// Study Mode elements
const studyModeBtn = document.getElementById('study-mode-btn');
const studyModeOverlay = document.getElementById('study-mode-overlay');
const closeStudyBtn = document.getElementById('close-study-mode');
const studyProgress = document.getElementById('study-progress');
const studyCardContainer = document.getElementById('study-card-container');
const studyPrevBtn = document.getElementById('study-prev-btn');
const studyNextBtn = document.getElementById('study-next-btn');
const studySearchInput = document.getElementById('study-search-input');

let studyModeList = [];
let currentStudyIndex = 0;

function updateProgress() {
  const total = kanjiData.length;
  const memorized = memorizedKanji.length;
  progressCount.textContent = memorized;
  progressBar.style.width = `${(memorized / total) * 100}%`;
}

function renderGrid() {
  kanjiGrid.innerHTML = '';
  const searchTerm = searchInput.value.trim();
  const hideMemorized = hideMemorizedToggle.checked;

  kanjiData.forEach(item => {
    const isMemorized = memorizedKanji.includes(item.id);
    
    // Filtering
    if (hideMemorized && isMemorized) return;
    if (searchTerm && !item.kanji.includes(searchTerm)) return;

    // Create Card
    const cardContainer = document.createElement('div');
    cardContainer.className = `card-container ${isMemorized ? 'is-memorized' : ''}`;
    cardContainer.dataset.id = item.id;
    cardContainer.dataset.kanji = item.kanji;
    cardContainer.dataset.link = item.link;

    cardContainer.innerHTML = `
      <div class="card">
        <div class="card-front">
          <span class="kanji-id">#${item.id}</span>
          <span class="memorized-badge">★</span>
          <div class="kanji-char">${item.kanji}</div>
        </div>
        <div class="card-back">
          <div class="back-content">
            <p>데이터 로딩중...</p>
          </div>
        </div>
      </div>
    `;

    cardContainer.addEventListener('click', handleCardClick);
    kanjiGrid.appendChild(cardContainer);
  });
}

async function handleCardClick(e) {
  const container = e.currentTarget;
  const kanji = container.dataset.kanji;
  const id = parseInt(container.dataset.id, 10);
  const link = container.dataset.link;
  const backContent = container.querySelector('.back-content');
  const isMemorized = memorizedKanji.includes(id);

  // If clicking on button, don't flip
  if (e.target.tagName === 'BUTTON') {
    return;
  }

  const isFlipped = container.classList.contains('flipped');

  if (!isFlipped) {
    container.classList.add('flipped');
    
    if (backContent.innerHTML.includes('로딩중')) {
      // Create iframe instead of API call
      backContent.innerHTML = `
        <div class="iframe-container">
          <iframe src="${link}" title="Kanji Info" class="kanji-iframe" loading="lazy" sandbox="allow-same-origin allow-scripts"></iframe>
        </div>
        <div class="card-actions">
          <button class="toggle-memorize ${isMemorized ? 'memorized' : ''}">
            ${isMemorized ? '★ 다 외움' : '☆ 안 외워짐'}
          </button>
        </div>
      `;

      // Add event listener to the new button
      backContent.querySelector('.toggle-memorize').addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleMemorized(id, container, ev.target);
      });
    }
  } else {
    container.classList.remove('flipped');
  }
}

function toggleMemorized(id, container, btn) {
  const index = memorizedKanji.indexOf(id);
  if (index > -1) {
    memorizedKanji.splice(index, 1);
    container.classList.remove('is-memorized');
    btn.classList.remove('memorized');
    btn.textContent = '☆ 안 외워짐';
  } else {
    memorizedKanji.push(id);
    container.classList.add('is-memorized');
    btn.classList.add('memorized');
    btn.textContent = '★ 다 외움';
  }
  
  localStorage.setItem('n1_memorized', JSON.stringify(memorizedKanji));
  updateProgress();
  
  if (hideMemorizedToggle.checked) {
    container.classList.add('hidden-by-filter');
    // If in study mode, moving to next card or updating list might be needed,
    // but for simplicity, we just keep it visible until they navigate away.
  }
}

// --- Study Mode Logic ---

function getFilteredKanjiList() {
  const searchTerm = searchInput.value.trim();
  const hideMemorized = hideMemorizedToggle.checked;
  return kanjiData.filter(item => {
    const isMemorized = memorizedKanji.includes(item.id);
    if (hideMemorized && isMemorized) return false;
    if (searchTerm && !item.kanji.includes(searchTerm)) return false;
    return true;
  });
}

function openStudyMode() {
  studyModeList = getFilteredKanjiList();
  if (studyModeList.length === 0) {
    alert('학습할 한자가 없습니다. 검색어나 필터를 확인하세요.');
    return;
  }
  currentStudyIndex = 0;
  studyModeOverlay.classList.remove('hidden');
  renderStudyCard();
}

function closeStudyMode() {
  studyModeOverlay.classList.add('hidden');
  renderGrid(); // Re-render grid to reflect any memorized state changes
}

function renderStudyCard() {
  if (studyModeList.length === 0) {
    closeStudyMode();
    return;
  }
  
  const item = studyModeList[currentStudyIndex];
  const isMemorized = memorizedKanji.includes(item.id);
  
  studyProgress.textContent = `${currentStudyIndex + 1} / ${studyModeList.length}`;
  
  const cardDiv = document.createElement('div');
  cardDiv.className = `card-container ${isMemorized ? 'is-memorized' : ''}`;
  cardDiv.dataset.id = item.id;
  cardDiv.dataset.kanji = item.kanji;
  cardDiv.dataset.link = item.link;

  cardDiv.innerHTML = `
    <div class="card">
      <div class="card-front">
        <span class="kanji-id">#${item.id}</span>
        <span class="memorized-badge">★</span>
        <div class="kanji-char">${item.kanji}</div>
      </div>
      <div class="card-back">
        <div class="back-content">
          <p>데이터 로딩중...</p>
        </div>
      </div>
    </div>
  `;

  cardDiv.addEventListener('click', handleCardClick);
  studyCardContainer.innerHTML = '';
  studyCardContainer.appendChild(cardDiv);
}

function nextStudyCard() {
  if (studyModeList.length === 0) return;
  currentStudyIndex = (currentStudyIndex + 1) % studyModeList.length;
  renderStudyCard();
}

function prevStudyCard() {
  if (studyModeList.length === 0) return;
  currentStudyIndex = (currentStudyIndex - 1 + studyModeList.length) % studyModeList.length;
  renderStudyCard();
}

document.addEventListener('keydown', (e) => {
  if (studyModeOverlay.classList.contains('hidden')) return;
  
  if (e.key === 'Escape') {
    closeStudyMode();
  } else if (e.key === 'ArrowRight') {
    nextStudyCard();
  } else if (e.key === 'ArrowLeft') {
    prevStudyCard();
  } else if (e.key === ' ') {
    e.preventDefault();
    const card = studyCardContainer.querySelector('.card-container');
    if (card) card.click();
  }
});

studySearchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const query = studySearchInput.value.trim();
    if (!query) return;

    // First try exact ID, then kanji character
    const targetIndex = studyModeList.findIndex(item => 
      item.id.toString() === query || item.kanji === query
    );

    if (targetIndex !== -1) {
      currentStudyIndex = targetIndex;
      renderStudyCard();
      studySearchInput.value = '';
      studySearchInput.blur(); // Remove focus
    } else {
      alert('현재 학습 목록에서 찾을 수 없습니다. (숨김 처리되었거나 없는 한자입니다)');
    }
  } else {
    // Prevent standard keyboard navigation when typing in the search box
    e.stopPropagation();
  }
});

// Event Listeners
searchInput.addEventListener('input', renderGrid);
hideMemorizedToggle.addEventListener('change', renderGrid);

studyModeBtn.addEventListener('click', openStudyMode);
closeStudyBtn.addEventListener('click', closeStudyMode);
studyNextBtn.addEventListener('click', nextStudyCard);
studyPrevBtn.addEventListener('click', prevStudyCard);

// Initialize
updateProgress();
renderGrid();
