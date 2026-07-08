function showFormMessage(el, message, isError) {
  el.textContent = message;
  el.className = 'form-message ' + (isError ? 'error' : 'success');
}

function initAuth() {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const loginMessage = document.getElementById('loginMessage');
  const registerMessage = document.getElementById('registerMessage');
  const tabs = document.querySelectorAll('.tab');

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      tab.classList.add('active');
      const isLogin = tab.dataset.tab === 'login';
      loginForm.classList.toggle('hidden', !isLogin);
      registerForm.classList.toggle('hidden', isLogin);
    });
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    try {
      const { token } = await api.login(email, password);
      setToken(token);
      showFormMessage(loginMessage, '', false);
      window.onAuthenticated();
    } catch (err) {
      showFormMessage(loginMessage, err.message, true);
    }
  });

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    try {
      await api.register(email, password);
      showFormMessage(registerMessage, 'Account created. You can log in now.', false);
      registerForm.reset();
      document.querySelector('.tab[data-tab="login"]').click();
    } catch (err) {
      showFormMessage(registerMessage, err.message, true);
    }
  });

  document.getElementById('logoutBtn').addEventListener('click', async () => {
    try { await api.logout(); } catch (_) { /* proceed with local logout regardless */ }
    setToken(null);
    window.onLoggedOut();
  });
}
