// Tiny fetch wrapper shared by every page.
const API_BASE = '/api';

function getToken() { return localStorage.getItem('ov_token'); }
function getUser() {
  const raw = localStorage.getItem('ov_user');
  return raw ? JSON.parse(raw) : null;
}
function setSession(token, user) {
  localStorage.setItem('ov_token', token);
  localStorage.setItem('ov_user', JSON.stringify(user));
}
function clearSession() {
  localStorage.removeItem('ov_token');
  localStorage.removeItem('ov_user');
}

async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) {
    const token = getToken();
    if (!token) { window.location.href = '/login.html'; return; }
    headers['Authorization'] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

function requireLogin(role) {
  const user = getUser();
  if (!user || !getToken()) { window.location.href = '/login.html'; return null; }
  if (role && user.role !== role) { window.location.href = '/index.html'; return null; }
  return user;
}

function renderNavUser() {
  const el = document.getElementById('nav-user-slot');
  if (!el) return;
  const user = getUser();
  if (user) {
    const home = user.role === 'farmer' ? '/dashboard.html' : user.role === 'admin' ? '/admin.html' : '/marketplace.html';
    el.innerHTML = `<a href="${home}">${user.name}</a> <button class="btn" id="logout-btn" style="padding:8px 14px;">Log out</button>`;
    document.getElementById('logout-btn').onclick = () => { clearSession(); window.location.href = '/index.html'; };
  } else {
    el.innerHTML = `<a href="/login.html">Log in</a> <a class="btn" href="/register.html">Get started</a>`;
  }
}
document.addEventListener('DOMContentLoaded', renderNavUser);
