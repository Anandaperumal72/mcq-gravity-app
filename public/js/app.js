/* ═══════════════════════════════════════
   MCQ Gravity — Main App (Router + Layout)
   ═══════════════════════════════════════ */

const App = {
  init() {
    window.addEventListener('hashchange', () => this.route());
    this.route();
  },

  route() {
    const hash = window.location.hash || '#/login';
    const user = API.getUser();
    const token = API.getToken();

    // Public routes
    if (hash === '#/login' || hash === '#/register') {
      if (token && user) {
        window.location.hash = user.role === 'admin' ? '#/admin/dashboard' : '#/dashboard';
        return;
      }
      this.renderPublic(hash);
      return;
    }

    // Protected routes — require login
    if (!token || !user) {
      window.location.hash = '#/login';
      return;
    }

    // Admin routes
    if (hash.startsWith('#/admin')) {
      if (user.role !== 'admin') {
        window.location.hash = '#/dashboard';
        return;
      }
      this.renderApp(hash, 'admin');
      return;
    }

    // User routes
    this.renderApp(hash, 'user');
  },

  renderPublic(hash) {
    const content = document.getElementById('app-content');
    if (hash === '#/register') {
      content.innerHTML = AuthPages.renderRegister();
      AuthPages.initRegister();
    } else {
      content.innerHTML = AuthPages.renderLogin();
      AuthPages.initLogin();
    }
  },

  renderApp(hash, role) {
    const user = API.getUser();
    const content = document.getElementById('app-content');

    // Build sidebar + content layout
    const adminNav = `
      <div class="sidebar-section">Management</div>
      <a href="#/admin/dashboard" class="nav-item ${hash === '#/admin/dashboard' ? 'active' : ''}" style="text-decoration:none;">
        <span class="nav-icon">📊</span> Dashboard
      </a>
      <a href="#/admin/users" class="nav-item ${hash.startsWith('#/admin/users') ? 'active' : ''}" style="text-decoration:none;">
        <span class="nav-icon">👥</span> Users
      </a>
      <a href="#/admin/questions" class="nav-item ${hash === '#/admin/questions' ? 'active' : ''}" style="text-decoration:none;">
        <span class="nav-icon">📝</span> Questions
      </a>
    `;

    const userNav = `
      <div class="sidebar-section">Main</div>
      <a href="#/dashboard" class="nav-item ${hash === '#/dashboard' ? 'active' : ''}" style="text-decoration:none;">
        <span class="nav-icon">🏠</span> Dashboard
      </a>
      <a href="#/quiz" class="nav-item ${hash === '#/quiz' ? 'active' : ''}" style="text-decoration:none;">
        <span class="nav-icon">🎯</span> Take Quiz
      </a>
      <a href="#/history" class="nav-item ${hash === '#/history' ? 'active' : ''}" style="text-decoration:none;">
        <span class="nav-icon">📋</span> History
      </a>
      <a href="#/profile" class="nav-item ${hash === '#/profile' ? 'active' : ''}" style="text-decoration:none;">
        <span class="nav-icon">👤</span> Profile
      </a>
    `;

    content.innerHTML = `
      <!-- Mobile Header -->
      <div class="mobile-header">
        <button class="mobile-menu-btn" id="mobile-menu-toggle">☰</button>
        <div class="sidebar-logo"><span class="text-gradient">BUILD</span>   SKILLS </div>
        <div style="width:32px;"></div>
      </div>

      <!-- Sidebar Overlay -->
      <div class="sidebar-overlay" id="sidebar-overlay"></div>

      <div class="app-layout">
        <aside class="sidebar" id="sidebar">
          <div class="sidebar-header">
            <div class="sidebar-logo"><span class="text-gradient">LEARN</span>  MORE</div>
            <div class="sidebar-role">${role === 'admin' ? '🔑 Admin Panel' : '📚 Student'}</div>
          </div>

          <nav class="sidebar-nav">
            ${role === 'admin' ? adminNav : userNav}
          </nav>

          <div class="sidebar-footer">
            <div class="sidebar-user">
              <div class="avatar" id="sidebar-avatar">${user.name[0]}</div>
              <div class="sidebar-user-info">
                <div class="sidebar-user-name" id="sidebar-username">${user.name}</div>
                <div class="sidebar-user-email" id="sidebar-useremail">${user.email}</div>
              </div>
            </div>
            <button class="nav-item" id="logout-btn" style="margin-top:var(--space-2); color:var(--error-400);">
              <span class="nav-icon">🚪</span> Logout
            </button>
          </div>
        </aside>

        <main class="main-content">
          <div id="page-content">
            <div class="loading-container"><div class="spinner"></div></div>
          </div>
        </main>
      </div>
    `;

    // Mobile sidebar toggle
    document.getElementById('mobile-menu-toggle').addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
      document.getElementById('sidebar-overlay').classList.toggle('open');
    });
    document.getElementById('sidebar-overlay').addEventListener('click', () => {
      document.getElementById('sidebar').classList.remove('open');
      document.getElementById('sidebar-overlay').classList.remove('open');
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
      API.removeToken();
      window.location.hash = '#/login';
      this.showToast('Logged out successfully', 'info');
    });

    // Render page content
    this.renderPage(hash, role);
  },

  async renderPage(hash, role) {
    const pageContent = document.getElementById('page-content');

    if (role === 'admin') {
      if (hash === '#/admin/dashboard') {
        pageContent.innerHTML = AdminDashboard.render();
        AdminDashboard.init();
      } else if (hash === '#/admin/users') {
        pageContent.innerHTML = AdminUsers.render();
        AdminUsers.init();
      } else if (hash.startsWith('#/admin/users/')) {
        const userId = hash.split('/').pop();
        pageContent.innerHTML = AdminUsers.renderUserProfile();
        AdminUsers.initUserProfile(userId);
      } else if (hash === '#/admin/questions') {
        pageContent.innerHTML = AdminQuestions.render();
        AdminQuestions.init();
      } else {
        window.location.hash = '#/admin/dashboard';
      }
    } else {
      if (hash === '#/dashboard') {
        pageContent.innerHTML = UserDashboard.render();
        UserDashboard.init();
      } else if (hash === '#/quiz') {
        pageContent.innerHTML = QuizPlayer.render();
        QuizPlayer.init();
      } else if (hash === '#/results') {
        pageContent.innerHTML = QuizResults.render();
        QuizResults.init();
      } else if (hash === '#/history') {
        pageContent.innerHTML = UserHistory.render();
        UserHistory.init();
      } else if (hash === '#/profile') {
        pageContent.innerHTML = UserProfile.render();
        UserProfile.init();
      } else {
        window.location.hash = '#/dashboard';
      }
    }
  },

  updateSidebarUser() {
    const user = API.getUser();
    if (!user) return;
    const avatar = document.getElementById('sidebar-avatar');
    const name = document.getElementById('sidebar-username');
    const email = document.getElementById('sidebar-useremail');
    if (avatar) avatar.textContent = user.name[0];
    if (name) name.textContent = user.name;
    if (email) email.textContent = user.email;
  },

  showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const icons = { success: '✅', error: '❌', info: 'ℹ️' };
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || icons.info}</span>
      <span>${message}</span>
      <button class="toast-close" onclick="this.parentElement.remove()">✕</button>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('removing');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }
};

// Start the app
document.addEventListener('DOMContentLoaded', () => App.init());
