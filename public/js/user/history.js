/* ═══════════════════════════════════════
   MCQ Gravity — Quiz History
   ═══════════════════════════════════════ */

const UserHistory = {
  render() {
    return `
      <div class="page-header">
        <h1>Quiz History</h1>
        <p class="text-muted">Your past quiz attempts</p>
      </div>
      <div id="history-content">
        <div class="loading-container"><div class="spinner"></div><p>Loading history...</p></div>
      </div>
    `;
  },

  async init() {
    try {
      const data = await API.get('/user/history');
      const container = document.getElementById('history-content');

      if (data.attempts.length === 0) {
        container.innerHTML = `
          <div class="card empty-state">
            <div class="empty-icon">📭</div>
            <h4>No quiz history yet</h4>
            <p>Take your first quiz to see your history here</p>
            <a href="#/quiz" class="btn btn-primary" style="margin-top:var(--space-4);">Take a Quiz</a>
          </div>`;
        return;
      }

      container.innerHTML = `
        <div class="table-container">
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Category</th>
                <th>Difficulty</th>
                <th>Score</th>
                <th>Percentage</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              ${data.attempts.map((a, i) => `
                <tr>
                  <td style="color:var(--neutral-500);">${i + 1}</td>
                  <td><span class="badge badge-ghost">${a.category}</span></td>
                  <td><span class="badge ${a.difficulty === 'easy' ? 'badge-success' : a.difficulty === 'medium' ? 'badge-warning' : 'badge-error'}">${a.difficulty}</span></td>
                  <td style="font-weight:var(--font-semibold);">${a.score} / ${a.total}</td>
                  <td>
                    <div style="display:flex; align-items:center; gap:var(--space-3);">
                      <div class="progress-bar" style="width:80px;">
                        <div class="progress-fill" style="width:${a.percentage}%; background:${a.percentage >= 70 ? 'var(--gradient-success)' : a.percentage >= 40 ? 'linear-gradient(135deg, var(--warning-500), var(--warning-400))' : 'var(--gradient-error)'}"></div>
                      </div>
                      <span class="${a.percentage >= 70 ? 'text-success' : a.percentage >= 40 ? 'text-warning' : 'text-error'}" style="font-weight:var(--font-semibold);">${a.percentage}%</span>
                    </div>
                  </td>
                  <td style="color:var(--neutral-400); font-size:var(--text-xs);">${new Date(a.takenAt).toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (error) {
      App.showToast('Failed to load history', 'error');
    }
  }
};
