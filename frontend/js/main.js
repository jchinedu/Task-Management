function showAuthView() {
  document.getElementById('authView').classList.remove('hidden');
  document.getElementById('dashboardView').classList.add('hidden');
  document.getElementById('logoutBtn').classList.add('hidden');
}

function showDashboardView() {
  document.getElementById('authView').classList.add('hidden');
  document.getElementById('dashboardView').classList.remove('hidden');
  document.getElementById('logoutBtn').classList.remove('hidden');
  initDashboard();
}

window.onAuthenticated = showDashboardView;
window.onLoggedOut = showAuthView;

document.addEventListener('DOMContentLoaded', () => {
  initAuth();
  if (getToken()) {
    showDashboardView();
  } else {
    showAuthView();
  }
});
