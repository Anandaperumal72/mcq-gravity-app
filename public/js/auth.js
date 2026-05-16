/* ═══════════════════════════════════════
   MCQ Gravity — Auth Pages
   ═══════════════════════════════════════ */

const AuthPages = {
  renderLogin() {
    return `
      <div class="auth-container">
        <div class="auth-card card card-glow">
          <div class="auth-header">
            <div class="logo"><span class="text-gradient">GAC</span>  UDUMALPET</div>
            <p class="text-muted">BY PG 2025 - 2027</p>
            <p class="text-muted">Sign in to your account</p>
          </div>
          <form class="auth-form" id="login-form">
            <div class="form-group">
              <label class="form-label" for="login-email">Email Address</label>
              <input class="form-input" type="email" id="login-email" placeholder="you@example.com" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="login-password">Password</label>
              <input class="form-input" type="password" id="login-password" placeholder="••••••••" required>
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full" id="login-btn">
              Sign In
            </button>
          </form>
          <div class="auth-footer">
            Don't have an account? <a href="#/register">Sign up</a>
          </div>
        </div>
      </div>
    `;
  },

  renderRegister() {
    return `
      <div class="auth-container">
        <div class="auth-card card card-glow">
          <div class="auth-header">
            <div class="logo"><span class="text-gradient">GAC</span>  UDUMALPET</div>
            <p class="text-muted">Create your account</p>
          </div>
          <form class="auth-form" id="register-form">
            <div class="form-group">
              <label class="form-label" for="register-name">Full Name</label>
              <input class="form-input" type="text" id="register-name" placeholder="John Doe" required minlength="2">
            </div>
            <div class="form-group">
              <label class="form-label" for="register-email">Email Address</label>
              <input class="form-input" type="email" id="register-email" placeholder="you@example.com" required>
            </div>
            <div class="form-group">
              <label class="form-label" for="register-password">Password</label>
              <input class="form-input" type="password" id="register-password" placeholder="Min 6 characters" required minlength="6">
            </div>
            <button type="submit" class="btn btn-primary btn-lg w-full" id="register-btn">
              Create Account
            </button>
          </form>
          <div class="auth-footer">
            Already have an account? <a href="#/login">Sign in</a>
          </div>
        </div>
      </div>
    `;
  },

  initLogin() {
    const form = document.getElementById('login-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('login-btn');
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;

      btn.disabled = true;
      btn.textContent = 'Signing in...';

      try {
        const data = await API.post('/auth/login', { email, password });
        API.setToken(data.token);
        API.setUser(data.user);
        App.showToast('Welcome back, ' + data.user.name + '!', 'success');

        if (data.user.role === 'admin') {
          window.location.hash = '#/admin/dashboard';
        } else {
          window.location.hash = '#/dashboard';
        }
      } catch (error) {
        App.showToast(error.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Sign In';
      }
    });
  },

  initRegister() {
    const form = document.getElementById('register-form');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('register-btn');
      const name = document.getElementById('register-name').value;
      const email = document.getElementById('register-email').value;
      const password = document.getElementById('register-password').value;

      btn.disabled = true;
      btn.textContent = 'Creating account...';

      try {
        const data = await API.post('/auth/register', { name, email, password });
        API.setToken(data.token);
        API.setUser(data.user);
        App.showToast('Account created! Welcome, ' + data.user.name + '!', 'success');
        window.location.hash = '#/dashboard';
      } catch (error) {
        App.showToast(error.message, 'error');
        btn.disabled = false;
        btn.textContent = 'Create Account';
      }
    });
  }
};
