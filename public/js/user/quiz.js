/* ═══════════════════════════════════════
   MCQ Gravity — Quiz Player
   ═══════════════════════════════════════ */

const QuizPlayer = {
  state: {
    questions: [],
    currentIndex: 0,
    answers: [],
    category: 'all',
    difficulty: 'all',
    count: 10,
    phase: 'setup' // setup | playing | submitted
  },

  renderSetup() {
    return `
      <div class="page-header">
        <h1>Take a Quiz</h1>
        <p class="text-muted">Choose your quiz settings</p>
      </div>
      <div class="quiz-setup">
        <div class="card" style="padding:var(--space-8);">
          <h3 style="margin-bottom:var(--space-6);">Select Category</h3>
          <div class="quiz-category-grid" id="category-grid">
            <div class="loading-container" style="grid-column:1/-1; padding:var(--space-6);"><div class="spinner"></div></div>
          </div>

          <h3 style="margin-top:var(--space-8); margin-bottom:var(--space-4);">Difficulty</h3>
          <div style="display:flex; gap:var(--space-3); flex-wrap:wrap;">
            <button class="btn btn-ghost quiz-diff-btn active-diff" data-diff="all">All Levels</button>
            <button class="btn btn-ghost quiz-diff-btn" data-diff="easy">🟢 Easy</button>
            <button class="btn btn-ghost quiz-diff-btn" data-diff="medium">🟡 Medium</button>
            <button class="btn btn-ghost quiz-diff-btn" data-diff="hard">🔴 Hard</button>
          </div>

          <h3 style="margin-top:var(--space-8); margin-bottom:var(--space-4);">Number of Questions</h3>
          <div style="display:flex; gap:var(--space-3);">
            <button class="btn btn-ghost quiz-count-btn" data-count="5">5</button>
            <button class="btn btn-ghost quiz-count-btn active-diff" data-count="10">10</button>
            <button class="btn btn-ghost quiz-count-btn" data-count="15">15</button>
            <button class="btn btn-ghost quiz-count-btn" data-count="20">20</button>
          </div>

          <button class="btn btn-primary btn-lg w-full" style="margin-top:var(--space-8);" id="start-quiz-btn">
            🚀 Start Quiz
          </button>
        </div>
      </div>
    `;
  },

  renderPlaying() {
    const q = this.state.questions[this.state.currentIndex];
    const total = this.state.questions.length;
    const current = this.state.currentIndex + 1;
    const progress = (current / total) * 100;
    const selectedAnswer = this.state.answers[this.state.currentIndex];
    const letters = ['A', 'B', 'C', 'D'];

    return `
      <div class="quiz-container animate-fade-in">
        <div class="quiz-progress">
          <div class="quiz-progress-text">
            <span>Question ${current} of ${total}</span>
            <span>${this.state.category !== 'all' ? this.state.category : 'Mixed'}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width:${progress}%"></div>
          </div>
        </div>

        <div class="quiz-question-card card">
          <div class="quiz-question-number">Question ${current}</div>
          <div class="quiz-question-text">${q.question}</div>
          <div class="quiz-options">
            ${q.options.map((opt, i) => `
              <button class="quiz-option ${selectedAnswer === i ? 'selected' : ''}" data-index="${i}" id="quiz-opt-${i}">
                <span class="option-letter">${letters[i]}</span>
                <span>${opt}</span>
              </button>
            `).join('')}
          </div>
        </div>

        <div class="quiz-nav">
          <button class="btn btn-ghost" id="quiz-prev" ${current === 1 ? 'disabled' : ''}>← Previous</button>
          ${current === total ?
            `<button class="btn btn-primary" id="quiz-submit-btn">Submit Quiz ✓</button>` :
            `<button class="btn btn-primary" id="quiz-next">Next →</button>`
          }
        </div>
      </div>
    `;
  },

  render() {
    if (this.state.phase === 'playing') {
      return this.renderPlaying();
    }
    return this.renderSetup();
  },

  async init() {
    this.state = { questions: [], currentIndex: 0, answers: [], category: 'all', difficulty: 'all', count: 10, phase: 'setup' };

    if (this.state.phase === 'setup') {
      await this.initSetup();
    }
  },

  async initSetup() {
    try {
      const data = await API.get('/quiz/categories');
      const grid = document.getElementById('category-grid');
      const icons = { 'Science': '🔬', 'Mathematics': '📐', 'General Knowledge': '🌍', 'Technology': '💻' };

      let html = `
        <div class="category-card card selected" data-cat="all">
          <div class="category-icon">📚</div>
          <div class="category-name">All Categories</div>
          <div class="category-count">${data.categories.reduce((s, c) => s + c.count, 0)} questions</div>
        </div>
      `;

      data.categories.forEach(c => {
        html += `
          <div class="category-card card" data-cat="${c.name}">
            <div class="category-icon">${icons[c.name] || '📖'}</div>
            <div class="category-name">${c.name}</div>
            <div class="category-count">${c.count} questions</div>
          </div>
        `;
      });

      grid.innerHTML = html;

      // Category selection
      grid.addEventListener('click', (e) => {
        const card = e.target.closest('.category-card');
        if (!card) return;
        grid.querySelectorAll('.category-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        this.state.category = card.dataset.cat;
      });

      // Difficulty
      document.querySelectorAll('.quiz-diff-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.quiz-diff-btn').forEach(b => b.classList.remove('active-diff'));
          btn.classList.add('active-diff');
          this.state.difficulty = btn.dataset.diff;
        });
      });

      // Count
      document.querySelectorAll('.quiz-count-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.quiz-count-btn').forEach(b => b.classList.remove('active-diff'));
          btn.classList.add('active-diff');
          this.state.count = parseInt(btn.dataset.count);
        });
      });

      // Start
      document.getElementById('start-quiz-btn').addEventListener('click', () => this.startQuiz());

    } catch (error) {
      App.showToast('Failed to load categories', 'error');
    }
  },

  async startQuiz() {
    const btn = document.getElementById('start-quiz-btn');
    btn.disabled = true;
    btn.textContent = 'Loading questions...';

    try {
      const query = `?category=${this.state.category}&difficulty=${this.state.difficulty}&count=${this.state.count}`;
      const data = await API.get('/quiz/questions' + query);
      this.state.questions = data.questions;
      this.state.answers = new Array(data.questions.length).fill(-1);
      this.state.currentIndex = 0;
      this.state.phase = 'playing';
      this.renderQuiz();
    } catch (error) {
      App.showToast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = '🚀 Start Quiz';
    }
  },

  renderQuiz() {
    const content = document.getElementById('page-content');
    content.innerHTML = this.renderPlaying();
    this.initPlaying();
  },

  initPlaying() {
    // Option click
    document.querySelectorAll('.quiz-option').forEach(btn => {
      btn.addEventListener('click', () => {
        const index = parseInt(btn.dataset.index);
        this.state.answers[this.state.currentIndex] = index;
        document.querySelectorAll('.quiz-option').forEach(b => b.classList.remove('selected'));
        btn.classList.add('selected');
        btn.querySelector('.option-letter').style.background = '';
      });
    });

    // Nav
    const prevBtn = document.getElementById('quiz-prev');
    const nextBtn = document.getElementById('quiz-next');
    const submitBtn = document.getElementById('quiz-submit-btn');

    if (prevBtn) prevBtn.addEventListener('click', () => { this.state.currentIndex--; this.renderQuiz(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { this.state.currentIndex++; this.renderQuiz(); });
    if (submitBtn) submitBtn.addEventListener('click', () => this.submitQuiz());
  },

  async submitQuiz() {
    // Check if all answered
    const unanswered = this.state.answers.filter(a => a === -1).length;
    if (unanswered > 0) {
      if (!confirm(`You have ${unanswered} unanswered question(s). Submit anyway?`)) return;
    }

    const btn = document.getElementById('quiz-submit-btn');
    btn.disabled = true;
    btn.textContent = 'Submitting...';

    try {
      const data = await API.post('/quiz/submit', {
        questionIds: this.state.questions.map(q => q._id),
        answers: this.state.answers,
        category: this.state.category !== 'all' ? this.state.category : 'Mixed',
        difficulty: this.state.difficulty !== 'all' ? this.state.difficulty : 'mixed'
      });

      // Store results and navigate
      QuizResults.data = data;
      window.location.hash = '#/results';
    } catch (error) {
      App.showToast(error.message, 'error');
      btn.disabled = false;
      btn.textContent = 'Submit Quiz ✓';
    }
  }
};
