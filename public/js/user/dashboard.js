/* ═══════════════════════════════════════
   MCQ Gravity — User Dashboard
   ═══════════════════════════════════════ */

const UserDashboard = {
  render() {
    const user = API.getUser();
    return `
      <div class="page-header">
        <h1>Welcome back, <span class="text-gradient">${user ? user.name : 'User'}</span> 👋</h1>
        <p class="text-muted">Ready to test your knowledge?</p>
      </div>
      <div class="stats-grid stagger-children" id="user-stats">
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(124, 58, 237, 0.15); color: var(--primary-400);">🎯</div>
          <div class="stat-value" id="ustat-attempts">—</div>
          <div class="stat-label">Quizzes Taken</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(16, 185, 129, 0.15); color: var(--success-400);">📊</div>
          <div class="stat-value" id="ustat-avg">—</div>
          <div class="stat-label">Average Score</div>
        </div>
      </div>
      <div class="dashboard-grid">
        <div class="card" style="display:flex; flex-direction:column; align-items:center; justify-content:center; padding:var(--space-10); text-align:center;">
          <div style="font-size:4rem; margin-bottom:var(--space-4);">🚀</div>
          <h3 style="margin-bottom:var(--space-2);">Start a Quiz</h3>
          <p class="text-muted" style="margin-bottom:var(--space-6);">Choose a category and difficulty to begin</p>
          <a href="#/quiz" class="btn btn-primary btn-lg">Take Quiz Now</a>
        </div>
        <div class="card">
          <h3 style="margin-bottom:var(--space-5);">Recent Scores</h3>
          <div id="user-recent-scores">
            <div class="loading-container" style="padding:var(--space-6);"><div class="spinner"></div></div>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    try {
      const profile = await API.get('/user/profile');
      document.getElementById('ustat-attempts').textContent = profile.stats.totalAttempts;
      document.getElementById('ustat-avg').textContent = profile.stats.avgScore + '%';

      const history = await API.get('/user/history');
      const recent = history.attempts.slice(0, 5);
      const container = document.getElementById('user-recent-scores');

      if (recent.length > 0) {
        container.innerHTML = recent.map(a => `
          <div style="display:flex; align-items:center; gap:var(--space-3); padding:var(--space-3) 0; border-bottom:1px solid var(--surface-glass-border);">
            <div style="flex:1;">
              <div style="font-size:var(--text-sm); font-weight:var(--font-medium); color:var(--neutral-200);">${a.category}</div>
              <div style="font-size:var(--text-xs); color:var(--neutral-500);">${a.difficulty} • ${new Date(a.takenAt).toLocaleDateString()}</div>
            </div>
            <span class="badge ${a.percentage >= 70 ? 'badge-success' : a.percentage >= 40 ? 'badge-warning' : 'badge-error'}">${a.score}/${a.total} (${a.percentage}%)</span>
          </div>
        `).join('');
      } else {
        container.innerHTML = `
          <div class="empty-state" style="padding:var(--space-6);">
            <div class="empty-icon">📭</div>
            <h4>No quizzes yet</h4>
            <p>Take your first quiz to see scores here</p>
          </div>
        `;
      }
    } catch (error) {
      App.showToast('Failed to load dashboard', 'error');
    }
  }
};
