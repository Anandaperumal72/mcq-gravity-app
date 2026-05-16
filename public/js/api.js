/* ═══════════════════════════════════════
   MCQ Gravity — API Client
   ═══════════════════════════════════════ */

const API = {
  baseURL: '/api',

  // Get JWT token from localStorage
  getToken() {
    return localStorage.getItem('mcq_token');
  },

  // Set JWT token
  setToken(token) {
    localStorage.setItem('mcq_token', token);
  },

  // Remove JWT token
  removeToken() {
    localStorage.removeItem('mcq_token');
    localStorage.removeItem('mcq_user');
  },

  // Get stored user
  getUser() {
    const user = localStorage.getItem('mcq_user');
    return user ? JSON.parse(user) : null;
  },

  // Set stored user
  setUser(user) {
    localStorage.setItem('mcq_user', JSON.stringify(user));
  },

  // Generic fetch wrapper
  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = this.getToken();

    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers
      },
      ...options
    };

    if (config.body && typeof config.body === 'object') {
      config.body = JSON.stringify(config.body);
    }

    try {
      const response = await fetch(url, config);
      
      // Handle non-JSON responses (e.g. Vercel error pages)
      const contentType = response.headers.get('content-type');
      let data;
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        data = { message: text || 'Server error' };
      }

      if (!response.ok) {
        // Handle 401 — token expired
        if (response.status === 401) {
          this.removeToken();
          window.location.hash = '#/login';
        }
        throw new Error(data.message || 'Something went wrong');
      }

      return data;
    } catch (error) {
      throw error;
    }
  },

  // Shorthand methods
  get(endpoint) {
    return this.request(endpoint, { method: 'GET' });
  },

  post(endpoint, body) {
    return this.request(endpoint, { method: 'POST', body });
  },

  put(endpoint, body) {
    return this.request(endpoint, { method: 'PUT', body });
  },

  delete(endpoint) {
    return this.request(endpoint, { method: 'DELETE' });
  }
};
