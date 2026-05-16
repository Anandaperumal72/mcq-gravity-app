/* ═══════════════════════════════════════
   MCQ Gravity — Quiz Results
   ═══════════════════════════════════════ */

const QuizResults = {
  data: null,

  render() {
    if (!this.data) {
      return `<div class="results-container text-center" style="padding:var(--space-16);">
        <p class="text-muted">No results to display. <a href="#/quiz">Take a quiz</a></p>
      </div>`;
    }

    const d = this.data;
    const letters = ['A', 'B', 'C', 'D'];
    const grade = d.percentage >= 80 ? '🏆 Excellent!' : d.percentage >= 60 ? '👍 Good Job!' : d.percentage >= 40 ? '💪 Keep Trying!' : '📚 Study More!';

    return `
      <div class="results-container animate-fade-in-up">
        <div class="card text-center" style="padding:var(--space-10); margin-bottom:var(--space-6);">
          <div style="font-size:3rem; margin-bottom:var(--space-4);">${d.percentage >= 60 ? '🎉' : '📖'}</div>
          <h2 style="margin-bottom:var(--space-2);">${grade}</h2>

          <div class="score-circle" style="margin:var(--space-6) auto;">
            <div class="score-value">${d.percentage}%</div>
            <div class="score-label">${d.score} / ${d.total} correct</div>
          </div>

          <div style="display:flex; justify-content:center; gap:var(--space-8); margin-bottom:var(--space-6);">
            <div>
              <div style="font-size:var(--text-2xl); font-weight:var(--font-bold); color:var(--success-400);">${d.score}</div>
              <div style="font-size:var(--text-xs); color:var(--neutral-500);">Correct</div>
            </div>
            <div>
              <div style="font-size:var(--text-2xl); font-weight:var(--font-bold); color:var(--error-400);">${d.total - d.score}</div>
              <div style="font-size:var(--text-xs); color:var(--neutral-500);">Wrong</div>
            </div>
          </div>

          <div style="display:flex; gap:var(--space-3); justify-content:center;">
            <a href="#/quiz" class="btn btn-primary">Take Another Quiz</a>
            <a href="#/history" class="btn btn-ghost">View History</a>
          </div>
        </div>

        <div class="card">
          <h3 style="margin-bottom:var(--space-6);">Answer Review</h3>
          <div style="display:flex; flex-direction:column; gap:var(--space-5);">
            ${d.results.map((r, idx) => `
              <div style="padding:var(--space-4); border-radius:var(--radius-lg); background:rgba(255,255,255,0.02); border:1px solid var(--surface-glass-border);">
                <div style="display:flex; align-items:flex-start; gap:var(--space-3); margin-bottom:var(--space-3);">
                  <span style="font-size:var(--text-lg);">${r.isCorrect ? '✅' : '❌'}</span>
                  <div>
                    <div style="font-size:var(--text-xs); color:var(--neutral-500); margin-bottom:var(--space-1);">Question ${idx + 1}</div>
                    <div style="font-weight:var(--font-medium); color:var(--neutral-100);">${r.question}</div>
                  </div>
                </div>
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-2); margin-left:var(--space-8);">
                  ${r.options.map((opt, i) => {
                    let cls = '';
                    if (i === r.correctAnswer) cls = 'correct';
                    else if (i === r.userAnswer && !r.isCorrect) cls = 'wrong';
                    return `<div class="quiz-option ${cls}" style="padding:var(--space-2) var(--space-3); font-size:var(--text-sm); cursor:default;">
                      <span class="option-letter" style="width:24px;height:24px;font-size:var(--text-xs);">${letters[i]}</span>
                      <span>${opt}</span>
                    </div>`;
                  }).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  },

  init() {
    // No async needed, rendered from stored data
  }
};
