/* ═══════════════════════════════════════
   MCQ Gravity — Admin Question Management
   ═══════════════════════════════════════ */

const AdminQuestions = {
  render() {
    return `
      <div class="page-header">
        <h1>Question Management</h1>
        <p class="text-muted">Create and manage MCQ questions</p>
      </div>
      <div class="toolbar">
        <div class="toolbar-left">
          <div class="search-bar" style="flex:1; max-width:360px;">
            <span class="search-icon">🔍</span>
            <input class="form-input" id="q-search" placeholder="Search questions..." style="padding-left:40px;">
          </div>
          <select class="form-select" id="q-category-filter" style="width:180px;">
            <option value="">All Categories</option>
          </select>
          <select class="form-select" id="q-difficulty-filter" style="width:140px;">
            <option value="">All Levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
        <div class="toolbar-right">
          <button class="btn btn-primary" id="add-question-btn">＋ Add Question</button>
        </div>
      </div>
      <div id="questions-table-container">
        <div class="loading-container"><div class="spinner"></div><p>Loading questions...</p></div>
      </div>
      <div id="question-modal-container"></div>
    `;
  },

  async init() {
    await this.loadCategories();
    await this.loadQuestions();
    document.getElementById('add-question-btn').addEventListener('click', () => this.showModal());
    document.getElementById('q-search').addEventListener('input', debounce(() => this.loadQuestions(), 300));
    document.getElementById('q-category-filter').addEventListener('change', () => this.loadQuestions());
    document.getElementById('q-difficulty-filter').addEventListener('change', () => this.loadQuestions());
  },

  async loadCategories() {
    try {
      const data = await API.get('/admin/questions/categories');
      const select = document.getElementById('q-category-filter');
      data.categories.forEach(c => {
        const opt = document.createElement('option');
        opt.value = c;
        opt.textContent = c;
        select.appendChild(opt);
      });
    } catch (e) { /* ignore */ }
  },

  async loadQuestions() {
    const search = document.getElementById('q-search')?.value || '';
    const category = document.getElementById('q-category-filter')?.value || '';
    const difficulty = document.getElementById('q-difficulty-filter')?.value || '';
    let query = '?';
    if (search) query += `search=${encodeURIComponent(search)}&`;
    if (category) query += `category=${encodeURIComponent(category)}&`;
    if (difficulty) query += `difficulty=${difficulty}&`;

    try {
      const data = await API.get('/admin/questions' + query);
      this.renderTable(data.questions);
    } catch (error) {
      App.showToast('Failed to load questions', 'error');
    }
  },

  renderTable(questions) {
    const container = document.getElementById('questions-table-container');
    if (questions.length === 0) {
      container.innerHTML = `
        <div class="card empty-state">
          <div class="empty-icon">📝</div>
          <h4>No questions found</h4>
          <p>Try adjusting your filters or add a new question</p>
        </div>`;
      return;
    }
    container.innerHTML = `
      <div class="table-container">
        <table class="table">
          <thead><tr><th style="width:40%;">Question</th><th>Category</th><th>Difficulty</th><th>Correct</th><th>Actions</th></tr></thead>
          <tbody>
            ${questions.map(q => `
              <tr>
                <td style="max-width:300px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${q.question}</td>
                <td><span class="badge badge-ghost">${q.category}</span></td>
                <td><span class="badge ${q.difficulty === 'easy' ? 'badge-success' : q.difficulty === 'medium' ? 'badge-warning' : 'badge-error'}">${q.difficulty}</span></td>
                <td style="color:var(--success-400);">${q.options[q.correctIndex]}</td>
                <td>
                  <div class="actions">
                    <button class="btn btn-ghost btn-sm" onclick="AdminQuestions.showModal('${q._id}')" title="Edit">✏️</button>
                    <button class="btn btn-ghost btn-sm" onclick="AdminQuestions.confirmDelete('${q._id}')" title="Delete">🗑️</button>
                  </div>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  },

  async showModal(id = null) {
    let question = null;
    if (id) {
      try {
        const data = await API.get(`/admin/questions/${id}`);
        question = data.question;
      } catch (e) {
        App.showToast('Failed to load question', 'error');
        return;
      }
    }

    const container = document.getElementById('question-modal-container');
    container.innerHTML = `
      <div class="modal-overlay" id="q-modal-overlay">
        <div class="modal" style="max-width:600px;">
          <div class="modal-header">
            <h3>${question ? 'Edit Question' : 'Add New Question'}</h3>
            <button class="btn btn-ghost btn-icon" onclick="AdminQuestions.closeModal()">✕</button>
          </div>
          <form id="q-modal-form">
            <div class="modal-body">
              <div class="form-group">
                <label class="form-label">Question</label>
                <textarea class="form-input form-textarea" id="modal-question" required placeholder="Enter the question text...">${question ? question.question : ''}</textarea>
              </div>
              <div style="display:grid; grid-template-columns:1fr 1fr; gap:var(--space-4);">
                <div class="form-group">
                  <label class="form-label">Category</label>
                  <input class="form-input" id="modal-category" value="${question ? question.category : ''}" required placeholder="e.g. Science">
                </div>
                <div class="form-group">
                  <label class="form-label">Difficulty</label>
                  <select class="form-select" id="modal-difficulty">
                    <option value="easy" ${question?.difficulty === 'easy' ? 'selected' : ''}>Easy</option>
                    <option value="medium" ${question?.difficulty === 'medium' ? 'selected' : ''}>Medium</option>
                    <option value="hard" ${question?.difficulty === 'hard' ? 'selected' : ''}>Hard</option>
                  </select>
                </div>
              </div>
              <div class="form-group">
                <label class="form-label">Options (select the correct one)</label>
                ${[0,1,2,3].map(i => `
                  <div style="display:flex; align-items:center; gap:var(--space-3); margin-top:var(--space-2);">
                    <input type="radio" name="correct" value="${i}" id="correct-${i}" ${(question ? question.correctIndex : 0) === i ? 'checked' : ''} style="accent-color:var(--primary-500);">
                    <input class="form-input" id="modal-option-${i}" value="${question ? question.options[i] : ''}" required placeholder="Option ${String.fromCharCode(65+i)}">
                  </div>
                `).join('')}
              </div>
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-ghost" onclick="AdminQuestions.closeModal()">Cancel</button>
              <button type="submit" class="btn btn-primary" id="q-modal-save">${question ? 'Update' : 'Create'}</button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('q-modal-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });

    document.getElementById('q-modal-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = document.getElementById('q-modal-save');
      btn.disabled = true;

      const body = {
        question: document.getElementById('modal-question').value,
        category: document.getElementById('modal-category').value,
        difficulty: document.getElementById('modal-difficulty').value,
        options: [0,1,2,3].map(i => document.getElementById(`modal-option-${i}`).value),
        correctIndex: parseInt(document.querySelector('input[name="correct"]:checked').value)
      };

      try {
        if (question) {
          await API.put(`/admin/questions/${id}`, body);
          App.showToast('Question updated!', 'success');
        } else {
          await API.post('/admin/questions', body);
          App.showToast('Question created!', 'success');
        }
        this.closeModal();
        this.loadQuestions();
      } catch (error) {
        App.showToast(error.message, 'error');
        btn.disabled = false;
      }
    });
  },

  closeModal() {
    document.getElementById('question-modal-container').innerHTML = '';
  },

  confirmDelete(id) {
    const container = document.getElementById('question-modal-container');
    container.innerHTML = `
      <div class="modal-overlay" id="q-del-overlay">
        <div class="modal" style="max-width:400px;">
          <div class="modal-body confirm-dialog">
            <div class="confirm-icon">⚠️</div>
            <h3>Delete Question</h3>
            <p class="text-muted">Are you sure? This cannot be undone.</p>
            <div class="confirm-actions">
              <button class="btn btn-ghost" onclick="AdminQuestions.closeModal()">Cancel</button>
              <button class="btn btn-danger" id="q-confirm-del">Delete</button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.getElementById('q-del-overlay').addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });
    document.getElementById('q-confirm-del').addEventListener('click', async () => {
      try {
        await API.delete(`/admin/questions/${id}`);
        App.showToast('Question deleted', 'success');
        this.closeModal();
        this.loadQuestions();
      } catch (error) {
        App.showToast(error.message, 'error');
      }
    });
  }
};
