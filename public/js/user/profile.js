/* ═══════════════════════════════════════
   MCQ Gravity — User Profile
   ═══════════════════════════════════════ */

const UserProfile = {
  render() {
    return `
      <div class="page-header">
        <h1>My Profile</h1>
        <p class="text-muted">View and edit your profile</p>
      </div>
      <div id="profile-content">
        <div class="loading-container"><div class="spinner"></div><p>Loading profile...</p></div>
      </div>
    `;
  },

  async init() {
    try {
      const data = await API.get('/user/profile');
      const u = data.user;
      const s = data.stats;
      const container = document.getElementById('profile-content');

      container.innerHTML = `
        <div class="card" style="margin-bottom:var(--space-6);">
          <div class="profile-header">
            <div class="avatar avatar-xl">${u.name[0]}</div>
            <div class="profile-info">
              <h2>${u.name}</h2>
              <p class="text-muted">${u.email}</p>
              <div class="profile-stats">
                <div class="profile-stat">
                  <div class="profile-stat-value">${s.totalAttempts}</div>
                  <div class="profile-stat-label">Quizzes Taken</div>
                </div>
                <div class="profile-stat">
                  <div class="profile-stat-value">${s.avgScore}%</div>
                  <div class="profile-stat-label">Avg Score</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="card" style="max-width:520px;">
          <h3 style="margin-bottom:var(--space-6);">Edit Profile</h3>
          <form id="profile-form" style="display:flex; flex-direction:column; gap:var(--space-5);">
            <div class="form-group">
              <label class="form-label">Full Name</label>
              <input class="form-input" id="profile-name" value="${u.name}" required minlength="2">
            </div>
            <div class="form-group">
              <label class="form-label">Email</label>
              <input class="form-input" type="email" id="profile-email" value="${u.email}" required>
            </div>
            <div class="form-group">
              <label class="form-label">New Password (leave empty to keep current)</label>
              <input class="form-input" type="password" id="profile-password" placeholder="Min 6 characters" minlength="6">
            </div>
            <button type="submit" class="btn btn-primary" id="profile-save-btn">Save Changes</button>
          </form>
        </div>
      `;

      document.getElementById('profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('profile-save-btn');
        btn.disabled = true;
        btn.textContent = 'Saving...';

        const body = {
          name: document.getElementById('profile-name').value,
          email: document.getElementById('profile-email').value
        };
        const password = document.getElementById('profile-password').value;
        if (password) body.password = password;

        try {
          const result = await API.put('/user/profile', body);
          API.setUser(result.user);
          App.showToast('Profile updated!', 'success');
          // Refresh sidebar user info
          App.updateSidebarUser();
          btn.disabled = false;
          btn.textContent = 'Save Changes';
        } catch (error) {
          App.showToast(error.message, 'error');
          btn.disabled = false;
          btn.textContent = 'Save Changes';
        }
      });

    } catch (error) {
      App.showToast('Failed to load profile', 'error');
    }
  }
};
