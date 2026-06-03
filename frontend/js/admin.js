/* ============================================================
   SHOK BARBER — admin.js
   Painel administrativo completo
   ============================================================ */

const TOKEN_KEY = 'shok_admin_token';
const $ = id => document.getElementById(id);

// ─── ESTADO ────────────────────────────────────────────────────
let allAppointments = [];
let debounceTimer   = null;

// ─── AUTH ──────────────────────────────────────────────────────
function getToken() { return localStorage.getItem(TOKEN_KEY); }
function setToken(t) { localStorage.setItem(TOKEN_KEY, t); }
function removeToken() { localStorage.removeItem(TOKEN_KEY); }

function isLoggedIn() { return !!getToken(); }

function showDashboard() {
  $('loginOverlay').style.display = 'none';
  $('adminNavbar').style.display  = 'flex';
  $('adminMain').style.display    = 'block';
  loadStats();
  loadAppointments();
}

function showLogin() {
  $('loginOverlay').style.display = 'flex';
  $('adminNavbar').style.display  = 'none';
  $('adminMain').style.display    = 'none';
}

// ─── LOGIN ─────────────────────────────────────────────────────
async function handleLogin() {
  const pwd    = $('adminPassword').value;
  const btn    = $('loginBtn');
  const txt    = $('loginBtnText');
  const errEl  = $('loginError');

  if (!pwd) {
    errEl.classList.add('visible');
    errEl.textContent = 'Digite a senha.';
    return;
  }

  btn.disabled  = true;
  txt.textContent = 'Entrando...';
  errEl.classList.remove('visible');

  try {
    const data = await apiFetch('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ password: pwd })
    });

    setToken(data.token);
    showDashboard();
    showToast('Bem-vindo ao painel Shok Barber!', 'success');
  } catch (err) {
    errEl.textContent = err.message || 'Senha incorreta.';
    errEl.classList.add('visible');
    $('adminPassword').value = '';
    $('adminPassword').focus();
  } finally {
    btn.disabled    = false;
    txt.textContent = 'Entrar';
  }
}

function handleLogout() {
  removeToken();
  showLogin();
  showToast('Sessão encerrada.', 'info');
}

// ─── STATS ─────────────────────────────────────────────────────
async function loadStats() {
  try {
    const data = await apiFetch('/admin/stats');
    $('statTotal').textContent      = data.total      ?? '—';
    $('statHoje').textContent       = data.hoje       ?? '—';
    $('statPendentes').textContent  = data.pendentes  ?? '—';
    $('statConfirmados').textContent= data.confirmados ?? '—';
  } catch (err) {
    if (err.status === 401) handleLogout();
  }
}

// ─── APPOINTMENTS ──────────────────────────────────────────────
async function loadAppointments() {
  const tbody   = $('appointmentsTbody');
  const date    = $('filterDate').value    || '';
  const status  = $('filterStatus').value  || 'todos';
  const search  = $('filterSearch').value  || '';

  tbody.innerHTML = `
    <tr><td colspan="6">
      <div class="empty-state">
        <div class="spinner" style="margin:0 auto;"></div>
      </div>
    </td></tr>`;

  try {
    const params = new URLSearchParams();
    if (date)   params.set('date', date);
    if (status && status !== 'todos') params.set('status', status);
    if (search) params.set('search', search);

    const data = await apiFetch(`/admin/appointments?${params.toString()}`);
    allAppointments = data.appointments || [];
    renderTable(allAppointments);
    updateStatsFromData(data.stats);
  } catch (err) {
    if (err.status === 401) { handleLogout(); return; }
    tbody.innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state">
          <span class="empty-state-icon">⚠</span>
          Erro ao carregar agendamentos. Verifique a conexão com o backend.
        </div>
      </td></tr>`;
    showToast('Erro ao buscar agendamentos.', 'error');
  }
}

function updateStatsFromData(stats) {
  if (!stats) return;
  $('statTotal').textContent      = stats.total      ?? '—';
  $('statPendentes').textContent  = stats.pendente   ?? '—';
  $('statConfirmados').textContent= stats.confirmado  ?? '—';
}

function renderTable(appointments) {
  const tbody = $('appointmentsTbody');

  if (!appointments.length) {
    tbody.innerHTML = `
      <tr><td colspan="6">
        <div class="empty-state">
          <span class="empty-state-icon">📅</span>
          Nenhum agendamento encontrado.
        </div>
      </td></tr>`;
    return;
  }

  tbody.innerHTML = appointments.map(a => `
    <tr>
      <td>
        <div class="client-info">
          <span class="client-name">${escapeHtml(a.clientName)}</span>
          <span class="client-wpp">📱 ${escapeHtml(a.clientWhatsApp)}</span>
        </div>
      </td>
      <td>${escapeHtml(a.service)}</td>
      <td>${formatDateBR(a.date)}</td>
      <td><strong>${a.time}</strong></td>
      <td>${renderBadge(a.status)}</td>
      <td>
        <div class="table-actions">
          ${a.status !== 'concluído' && a.status !== 'cancelado'
            ? `<button class="icon-btn success" title="Marcar como concluído" onclick="markDone('${a._id}')">✓</button>`
            : ''}
          ${a.status !== 'cancelado'
            ? `<button class="icon-btn" title="Editar agendamento" onclick="openEditModal('${a._id}')">✎</button>`
            : ''}
          ${a.status !== 'cancelado'
            ? `<button class="icon-btn danger" title="Cancelar agendamento" onclick="openCancelModal('${a._id}','${escapeHtml(a.clientName)}')">✕</button>`
            : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

function renderBadge(status) {
  const map = {
    'pendente':   'badge-pendente',
    'confirmado': 'badge-confirmado',
    'concluído':  'badge-concluido',
    'cancelado':  'badge-cancelado'
  };
  const cls = map[status] || '';
  return `<span class="badge ${cls}">${status}</span>`;
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

// ─── MARK AS DONE ──────────────────────────────────────────────
async function markDone(id) {
  try {
    await apiFetch(`/admin/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ status: 'concluído' })
    });
    showToast('Agendamento marcado como concluído!', 'success');
    loadAppointments();
    loadStats();
  } catch (err) {
    showToast(err.message || 'Erro ao atualizar.', 'error');
  }
}

// ─── EDIT MODAL ────────────────────────────────────────────────
async function openEditModal(id) {
  const appt = allAppointments.find(a => a._id === id);
  if (!appt) return;

  $('editAppointmentId').value     = id;
  $('editClientName').textContent  = appt.clientName;
  $('editService').value           = appt.service;
  $('editDate').value              = appt.date;
  $('editStatus').value            = appt.status;
  $('editNotes').value             = appt.notes || '';
  $('editError').style.display     = 'none';

  // Carregar slots disponíveis para a data atual
  await loadEditTimeSlots(appt.date, appt.time);

  $('editModal').classList.add('open');
}

async function loadEditTimeSlots(date, currentTime) {
  const select = $('editTime');
  select.innerHTML = '<option>Carregando...</option>';

  const allSlots = [
    '09:00','09:30','10:00','10:30','11:00','11:30',
    '12:00','12:30','13:00','13:30','14:00','14:30',
    '15:00','15:30','16:00','16:30','17:00','17:30','18:00'
  ];

  try {
    const data = await apiFetch(`/admin/slots?date=${date}`);
    const available = data.available || [];

    // Incluir o slot atual (pode estar "ocupado" por esse mesmo agendamento)
    const slots = allSlots.filter(s => available.includes(s) || s === currentTime);
    select.innerHTML = slots.map(s =>
      `<option value="${s}" ${s === currentTime ? 'selected' : ''}>${s}</option>`
    ).join('');
  } catch {
    select.innerHTML = allSlots.map(s =>
      `<option value="${s}" ${s === currentTime ? 'selected' : ''}>${s}</option>`
    ).join('');
  }
}

function closeEditModal() {
  $('editModal').classList.remove('open');
}

async function saveEdit() {
  const id      = $('editAppointmentId').value;
  const date    = $('editDate').value;
  const time    = $('editTime').value;
  const service = $('editService').value;
  const status  = $('editStatus').value;
  const notes   = $('editNotes').value;
  const btn     = $('saveEditBtn');
  const txt     = $('saveEditBtnText');
  const errEl   = $('editError');

  btn.disabled     = true;
  txt.textContent  = 'Salvando...';
  errEl.style.display = 'none';

  try {
    await apiFetch(`/admin/appointments/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ date, time, service, status, notes })
    });

    closeEditModal();
    showToast('Agendamento atualizado!', 'success');
    loadAppointments();
    loadStats();
  } catch (err) {
    errEl.textContent    = err.message || 'Erro ao salvar.';
    errEl.style.display  = 'block';
    showToast(err.message || 'Erro ao salvar.', 'error');
  } finally {
    btn.disabled    = false;
    txt.textContent = 'Salvar Alterações';
  }
}

// Atualizar slots ao mudar data no modal
$('editDate').addEventListener('change', async (e) => {
  const currentTime = $('editTime').value;
  await loadEditTimeSlots(e.target.value, currentTime);
});

// ─── CANCEL MODAL ──────────────────────────────────────────────
function openCancelModal(id, name) {
  $('cancelAppointmentId').value     = id;
  $('cancelClientName').textContent  = name;
  $('cancelModal').classList.add('open');
}

function closeCancelModal() {
  $('cancelModal').classList.remove('open');
}

async function confirmCancel() {
  const id  = $('cancelAppointmentId').value;
  const btn = $('yesCancelBtn');

  btn.disabled = true;
  btn.textContent = 'Cancelando...';

  try {
    await apiFetch(`/admin/appointments/${id}/cancel`, { method: 'PATCH' });
    closeCancelModal();
    showToast('Agendamento cancelado.', 'info');
    loadAppointments();
    loadStats();
  } catch (err) {
    showToast(err.message || 'Erro ao cancelar.', 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = 'Sim, cancelar';
  }
}

// ─── FILTERS ───────────────────────────────────────────────────
function clearFilters() {
  $('filterDate').value   = '';
  $('filterStatus').value = 'todos';
  $('filterSearch').value = '';
  loadAppointments();
}

// ─── EVENT LISTENERS ───────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  // Auth
  if (isLoggedIn()) {
    showDashboard();
  } else {
    showLogin();
  }

  // Login
  $('loginBtn').addEventListener('click', handleLogin);
  $('adminPassword').addEventListener('keydown', e => {
    if (e.key === 'Enter') handleLogin();
  });

  // Logout
  $('logoutBtn').addEventListener('click', handleLogout);

  // Filters
  $('filterDate').addEventListener('change', loadAppointments);
  $('filterStatus').addEventListener('change', loadAppointments);
  $('filterSearch').addEventListener('input', () => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(loadAppointments, 400);
  });
  $('clearFiltersBtn').addEventListener('click', clearFilters);
  $('refreshBtn').addEventListener('click', () => {
    loadAppointments();
    loadStats();
    showToast('Dados atualizados.', 'info', 1500);
  });

  // Edit modal
  $('closeEditModal').addEventListener('click', closeEditModal);
  $('cancelEditBtn').addEventListener('click', closeEditModal);
  $('saveEditBtn').addEventListener('click', saveEdit);

  // Cancel modal
  $('closeCancelModal').addEventListener('click', closeCancelModal);
  $('noCancelBtn').addEventListener('click', closeCancelModal);
  $('yesCancelBtn').addEventListener('click', confirmCancel);

  // Fechar modais clicando fora
  $('editModal').addEventListener('click', e => {
    if (e.target === $('editModal')) closeEditModal();
  });
  $('cancelModal').addEventListener('click', e => {
    if (e.target === $('cancelModal')) closeCancelModal();
  });

  // Auto-refresh a cada 60s
  setInterval(() => {
    if (isLoggedIn()) { loadAppointments(); loadStats(); }
  }, 60000);
});

// Expor para uso inline no HTML
window.openEditModal   = openEditModal;
window.openCancelModal = openCancelModal;
window.markDone        = markDone;
