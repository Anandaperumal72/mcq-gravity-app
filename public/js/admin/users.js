/* ═══════════════════════════════════════
   MCQ Gravity — Admin User Management
   ═══════════════════════════════════════ */

const AdminUsers = {
  render() {
    return `
      <div class="page-header">
        <h1>User Management</h1>
        <p class="text-muted">Manage all registered users</p>
      </div>
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="search-bar" style="flex:1; max-width:360px;">
            <span class="search-icon">🔍</span>
            <input class="form-input" id="user-search" placeholder="Search users..." style="padding-left:40px;">
          </div>
          <select class="form-select" id="user-role-filter" style="width:140px;">
            <option value="">All Roles</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </div>
        <div class="toolbar-right">
          <button class="btn btn-primary" id="add-user-btn">＋ Add User</button>
        </div>
      </div>
      <div id="users-table-container">
        <div class="loading-container"><div class="spinner"></div><p>Loading users...</p></div>
      </div>
      <div id="user-modal-container"></div>
    `;
  },

  async init() {
    await this.loadUsers();
    document.getElementById('add-user-btn').addEventListener('click', () => this.showModal());
    document.getElementById('user-search').addEventListener('input', debounce(() => this.loadUsers(), 300));
    document.getElementById('user-role-filter').addEventListener('change', () => this.loadUsers());
  },

  async loadUsers() {
    const search = document.getElementById('user-search')?.value || '';
    const role = document.getElementById('user-role-filter')?.value || '';
    let query = '?';
    if (search) query += `search=${encodeURIComponent(search)}&`;
    if (role) query += `role=${role}&`;

    try {
      const data = await API.get('/admin/users' + query);
      this.renderTable(data.users);
    } catch (error) {
      App.showToast('Failed to load users', 'error');
    }
  },

  renderTable(users) {
    const container = document.getElementById('users-table-container');
    if (users.length === 0) {
      container.innerHTML = `
        <div class="card empty-state">
          <div class="empty-icon">👤</div>
          <h4>No users found</h4>
          <p>Try adjusting your search or add a new user</p>
        </div>`;
      return;
    }
    container.innerHTML = `
      <div class="table-container">
        <table class="table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Quizzes</th>
              <th>Avg Score</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td>
                  <div style="display:flex; align-items:center; gap:var(--space-3);">
                    <div class="avatar">${u.name[0]}</div>
                    <span style="font-weight:var(--font-medium); color:var(--neutral-100);">${u.name}</span>
                  </div>
                </td>
                <td>${u.email}</td>
                <td><span class="badge ${u.role === 'admin' ? 'badge-primary' : 'badge-ghost'}">${u.role}</span></td>
                <td>${u.totalAttempts || 0}</td>
                <td><span class="${(u.avgScore || 0) >= 70 ? 'text-success' : (u.avgScore || 0) >= 40 ? 'text-warning' : 'text-error'}">${u.avgScore || 0}%</span></td>
                <td style="color:var(--neutral-400); font-size:var(--text-xs);">${new Date(u.createdAt).toLocaleDateString()}</td>
                <td>
                  <div class="actions">
                    <button class="btn btn-ghost btn-sm" onclick="AdminUsers.viewUser('${u._id}')" title="View">👁</button>
                    <button class="btn btn-ghost btn-sm" onclick="AdminUsers.showModal('${u._id}')" title="Edit">✏️</button>
                    <button class="btn btn-ghost btn-sm" onclick="AdminUsers.confirmDelete('${u._id}', '${u.name}')" title="Delete">🗑️</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  viewUser(id) {
    window.location.hash = `#/admin/users/${id}`;
  },

  async showModal(id = null) {
    let user = null;
    if (id) {
      try {
        const data = await API.get(`/admin/users/${id}`);
        user = data.user;
      } catch (e) {
        App.showToast('Failed to load user', 'error');
        return;
      }
    }

    const container = document.getElementById('user-modal-container');
    container.innerHTML = `
      <div class="modal-overlay" id="user-modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>${user ? 'Edit User' : 'Add New User'}</h3>
            <button class="btn btn-ghost btn-icon" onclick="AdminUsers.closeModal()">✕</button>
          </div>
          <form id="user-modal-form">
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Full Name</label>
                <input class="form-input" id="modal-name" value="${user ? user.name : ''}" required minlength="2">
              </div>
              <div class="form-group">
                <label class="form-label">Email</label>
                <input class="form-input" type="email" id="modal-email" value="${user ? user.email : ''}" required>
              </div>
              <div class="form-group">
                <label class="form-label">Password ${user ? '(leave empty to keep)' : ''}</label>
                <input class="form-input" type="password" id="modal-password" ${user ? '' : 'required'} minlength="6" placeholder="${user ? 'Leave empty to keep current' : 'Min 6 characters'}">
              </div>
              <div class="form-group">
                <label class="form-label">Role</label>
                <select class="form-select" id="modal-role">
                  <option value="user" ${user?.role === 'user' ? 'selected' : ''}>User</option>
                  <option value="admin" ${user?.role === 'admin' ? 'selected' : ''}>Admin</option>
                </select>
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-ghost" onclick="AdminUsers.closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" id="modal-save-btn">${user ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('user-modal-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });

    document.getElementById('user-modal-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('modal-save-btn');
      btn.disabled = true;

      const body = {
        name: document.getElementById('modal-name').value,
        email: document.getElementById('modal-email').value,
        role: document.getElementById('modal-role').value
      };
      const password = document.getElementById('modal-password').value;
      if (password) body.password = password;

      try {
        if (user) {
          await API.put(`/admin/users/${id}`, body);
          App.showToast('User updated!', 'success');
        } else {
          if (!password) { App.showToast('Password is required', 'error'); btn.disabled = false; return; }
          await API.post('/admin/users', body);
          App.showToast('User created!', 'success');
        }
        this.closeModal();
        this.loadUsers();
      } catch (error) {
        App.showToast(error.message, 'error');
        btn.disabled = false;
      }
    });
  },

  closeModal() {
    document.getElementById('user-modal-container').innerHTML = '';
  },

  confirmDelete(id, name) {
    const container = document.getElementById('user-modal-container');
    container.innerHTML = `
      <div class="modal-overlay" id="delete-modal-overlay">
        <div class="modal" style="max-width:400px;">
          <div class="modal-body confirm-dialog">
            <div class="confirm-icon">⚠️</div>
            <h3>Delete User</h3>
            <p class="text-muted">Are you sure you want to delete <strong style="color:var(--neutral-100);">${name}</strong>? This action cannot be undone.</p>
            <div class="confirm-actions">
              <button class="btn btn-ghost" onclick="AdminUsers.closeModal()">Cancel</button>
              <button class="btn btn-danger" id="confirm-delete-btn">Delete</button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.getElementById('delete-modal-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });

    document.getElementById('confirm-delete-btn').addEventListener('click', async () => {
      try {
        await API.delete(`/admin/users/${id}`);
        App.showToast('User deleted', 'success');
        this.closeModal();
        this.loadUsers();
      } catch (error) {
        App.showToast(error.message, 'error');
      }
    });
  },

  // User profile view (for admin)
  renderUserProfile() {
    return `
      <div id="user-profile-content">
        <div class="loading-container"><div class="spinner"></div><p>Loading user profile...</p></div>
      </div>
    `;
  },

  async initUserProfile(userId) {
    try {
      const data = await API.get(`/admin/users/${userId}`);
      const u = data.user;
      const stats = data.stats;
      const container = document.getElementById('user-profile-content');

      container.innerHTML = `
        <div style="margin-bottom:var(--space-6);">
          <button class="btn btn-ghost btn-sm" onclick="window.location.hash='#/admin/users'">← Back to Users</button>
        </div>
        <div class="card" style="margin-bottom:var(--space-6);">
          <div class="profile-header">
            <div class="avatar avatar-xl">${u.name[0]}</div>
            <div class="profile-info">
              <h2>${u.name}</h2>
              <p class="text-muted">${u.email}</p>
              <div class="profile-stats">
                <div class="profile-stat">
                  <div class="profile-stat-value">${stats.totalAttempts}</div>
                  <div class="profile-stat-label">Quizzes</div>
                </div>
                <div class="profile-stat">
                  <div class="profile-stat-value">${stats.avgScore}%</div>
                  <div class="profile-stat-label">Avg Score</div>
                </div>
              </div>
            </div>
            <span class="badge ${u.role === 'admin' ? 'badge-primary' : 'badge-ghost'}" style="align-self:flex-start;">${u.role}</span>
          </div>
        </div>
        <div class="card">
          <h3 style="margin-bottom:var(--space-5);">Quiz History</h3>
          ${data.quizHistory.length > 0 ? `
            <div class="table-container" style="border:none;">
              <table class="table">
                <thead><tr><th>Date</th><th>Category</th><th>Difficulty</th><th>Score</th><th>Percentage</th></tr></thead>
                <tbody>
                  ${data.quizHistory.map(a => `
                    <tr>
                      <td>${new Date(a.takenAt).toLocaleString()}</td>
                      <td>${a.category}</td>
                      <td><span class="badge ${a.difficulty === 'easy' ? 'badge-success' : a.difficulty === 'medium' ? 'badge-warning' : 'badge-error'}">${a.difficulty}</span></td>
                      <td>${a.score}/${a.total}</td>
                      <td><span class="${a.percentage >= 70 ? 'text-success' : a.percentage >= 40 ? 'text-warning' : 'text-error'}">${a.percentage}%</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          ` : '<div class="empty-state"><div class="empty-icon">📭</div><h4>No quiz history</h4><p>This user hasn\'t taken any quizzes yet</p></div>'}
        </div>
      `;
    } catch (error) {
      App.showToast('Failed to load user profile', 'error');
    }
  }
};

// Utility: debounce
function debounce(fn, delay) {
  let timer;
  return function(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}
