/* ═══════════════════════════════════════
   MCQ Gravity — Admin Dashboard
   ═══════════════════════════════════════ */

const AdminDashboard = {
  render() {
    return `
      <div class="page-header">
        <h1>Dashboard</h1>
        <p class="text-muted">Overview of your MCQ platform</p>
      </div>
      <div class="stats-grid stagger-children" id="admin-stats">
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(124, 58, 237, 0.15); color: var(--primary-400);">👥</div>
          <div class="stat-value" id="stat-users">—</div>
          <div class="stat-label">Total Users</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(59, 130, 246, 0.15); color: var(--accent-400);">📝</div>
          <div class="stat-value" id="stat-questions">—</div>
          <div class="stat-label">Questions</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(16, 185, 129, 0.15); color: var(--success-400);">🎯</div>
          <div class="stat-value" id="stat-attempts">—</div>
          <div class="stat-label">Quiz Attempts</div>
        </div>
        <div class="stat-card">
          <div class="stat-icon" style="background: rgba(245, 158, 11, 0.15); color: var(--warning-400);">📊</div>
          <div class="stat-value" id="stat-avg">—</div>
          <div class="stat-label">Avg. Score</div>
        </div>
      </div>
      <div class="dashboard-grid">
        <div class="card">
          <h3 style="margin-bottom: var(--space-5);">Recent Activity</h3>
          <div id="recent-activity">
            <div class="loading-container"><div class="spinner"></div></div>
          </div>
        </div>
        <div class="card">
          <h3 style="margin-bottom: var(--space-5);">Quick Actions</h3>
          <div style="display: flex; flex-direction: column; gap: var(--space-3);">
            <a href="#/admin/users" class="nav-item" style="text-decoration:none;">
              <span class="nav-icon">👥</span> Manage Users
            </a>
            <a href="#/admin/questions" class="nav-item" style="text-decoration:none;">
              <span class="nav-icon">📝</span> Manage Questions
            </a>
          </div>
        </div>
      </div>
    `;
  },

  async init() {
    try {
      const data = await API.get('/admin/stats');
      document.getElementById('stat-users').textContent = data.totalUsers;
      document.getElementById('stat-questions').textContent = data.totalQuestions;
      document.getElementById('stat-attempts').textContent = data.totalAttempts;
      document.getElementById('stat-avg').textContent = data.avgScore + '%';

      const activityEl = document.getElementById('recent-activity');
      if (data.recentAttempts && data.recentAttempts.length > 0) {
        activityEl.innerHTML = data.recentAttempts.map(a => `
          <div style="display:flex; align-items:center; gap:var(--space-3); padding:var(--space-3) 0; border-bottom:1px solid var(--surface-glass-border);">
            <div class="avatar">${(a.userId?.name || '?')[0]}</div>
            <div style="flex:1; min-width:0;">
              <div style="font-size:var(--text-sm); font-weight:var(--font-medium); color:var(--neutral-200);">
                ${a.userId?.name || 'Unknown'}
              </div>
              <div style="font-size:var(--text-xs); color:var(--neutral-500);">
                ${a.category} • ${new Date(a.takenAt).toLocaleDateString()}
              </div>
            </div>
            <span class="badge ${a.percentage >= 70 ? 'badge-success' : a.percentage >= 40 ? 'badge-warning' : 'badge-error'}">${a.percentage}%</span>
          </div>
        `).join('');
      } else {
        activityEl.innerHTML = `
          <div class="empty-state" style="padding: var(--space-8);">
            <div class="empty-icon">📭</div>
            <h4>No activity yet</h4>
            <p>Quiz attempts will appear here</p>
          </div>
        `;
      }
    } catch (error) {
      App.showToast('Failed to load dashboard', 'error');
    }
  }
};
