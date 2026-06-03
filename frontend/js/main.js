/* ============================================================
   SHOK BARBER — main.js
   Utilitários globais: toast, animações, navbar, helpers
   ============================================================ */

const API_BASE = 'http://localhost:3001/api';

// ─── TOAST ─────────────────────────────────────────────────────
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toastContainer');
  if (!container) return;

  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ'}</span><span>${message}</span>`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'toastOut 0.3s var(--ease-in) forwards';
    setTimeout(() => toast.remove(), 320);
  }, duration);
}

// ─── SCROLL ANIMATIONS ─────────────────────────────────────────
function initScrollAnimations() {
  const els = document.querySelectorAll('.fade-in');
  if (!els.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  els.forEach(el => observer.observe(el));
}

// ─── NAVBAR SCROLL ─────────────────────────────────────────────
function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 60) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

// ─── HAMBURGER MENU ────────────────────────────────────────────
function initHamburger() {
  const btn = document.getElementById('hamburger');
  if (!btn) return;

  btn.addEventListener('click', () => {
    document.body.classList.toggle('nav-mobile-open');
  });

  // Fecha ao clicar em link do menu mobile
  document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      document.body.classList.remove('nav-mobile-open');
    });
  });
}

// ─── DATE HELPERS ──────────────────────────────────────────────
function formatDateBR(dateStr) {
  // "2024-03-15" → "15/03/2024"
  if (!dateStr) return '—';
  const [y, m, d] = dateStr.split('-');
  return `${d}/${m}/${y}`;
}

function getTodayISO() {
  return new Date().toISOString().split('T')[0];
}

function formatWhatsApp(raw) {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === 11) {
    return `(${digits.slice(0,2)}) ${digits.slice(2,7)}-${digits.slice(7)}`;
  }
  return raw;
}

// ─── FETCH HELPER ──────────────────────────────────────────────
async function apiFetch(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const token = localStorage.getItem('shok_admin_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  const res = await fetch(url, { ...options, headers });
  const data = await res.json();

  if (!res.ok) {
    throw { status: res.status, message: data.message || 'Erro desconhecido' };
  }

  return data;
}

// ─── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initScrollAnimations();
  initNavbar();
  initHamburger();

  // Mask de WhatsApp nos inputs
  document.querySelectorAll('input[type="tel"]').forEach(input => {
    input.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g, '');
      if (v.length > 11) v = v.slice(0, 11);
      if (v.length > 6) v = `(${v.slice(0,2)}) ${v.slice(2,7)}-${v.slice(7)}`;
      else if (v.length > 2) v = `(${v.slice(0,2)}) ${v.slice(2)}`;
      else if (v.length > 0) v = `(${v}`;
      e.target.value = v;
    });
  });
});

window.API_BASE = API_BASE;
window.showToast = showToast;
window.apiFetch = apiFetch;
window.formatDateBR = formatDateBR;
window.getTodayISO = getTodayISO;
window.formatWhatsApp = formatWhatsApp;
