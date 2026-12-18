'use strict';

const CONFIG_KEY = 'blueangel.config.v1';
const CACHE_KEY = 'blueangel.cache.v1';
const PENDING_KEY = 'blueangel.pending.v1';
const API_BASE = 'https://api.github.com';

const COLLECTIONS = [
  'medications', 'doses', 'therapies', 'appointments', 'exams',
  'communication', 'diets', 'documents', 'leisure', 'shopping'
];

const MODULES = {
  medications: {
    title: 'Medicamentos e vitaminas',
    singular: 'medicamento ou vitamina',
    description: 'Dose, horários, estoque e observações do que já foi prescrito.',
    titleField: 'name',
    fields: [
      ['name', 'Nome', 'text', true],
      ['dose', 'Dose', 'text'],
      ['schedule', 'Horários', 'text'],
      ['stock', 'Estoque', 'text'],
      ['active', 'Em uso?', 'select', false, ['Sim', 'Não']],
      ['notes', 'Observações', 'textarea']
    ]
  },
  therapies: {
    title: 'Terapias',
    singular: 'terapia',
    description: 'Tipo, profissional, dias, horários e local.',
    titleField: 'type',
    fields: [
      ['type', 'Tipo de terapia', 'text', true],
      ['professional', 'Profissional ou clínica', 'text'],
      ['weekday', 'Dia da semana', 'select', false, ['', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo']],
      ['time', 'Horário', 'time'],
      ['location', 'Local', 'text'],
      ['notes', 'Observações', 'textarea']
    ]
  },
  appointments: {
    title: 'Consultas e compromissos',
    singular: 'consulta ou compromisso',
    description: 'Data, horário, local e profissional.',
    titleField: 'title',
    dateField: 'date',
    fields: [
      ['title', 'Título', 'text', true],
      ['date', 'Data', 'date'],
      ['time', 'Horário', 'time'],
      ['professional', 'Profissional', 'text'],
      ['location', 'Local', 'text'],
      ['status', 'Situação', 'select', false, ['Agendado', 'Realizado', 'Cancelado', 'Remarcar']],
      ['notes', 'Observações', 'textarea']
    ]
  },
  exams: {
    title: 'Exames',
    singular: 'exame',
    description: 'Agendamento, preparo e resultado em texto.',
    titleField: 'title',
    dateField: 'date',
    fields: [
      ['title', 'Exame', 'text', true],
      ['date', 'Data', 'date'],
      ['time', 'Horário', 'time'],
      ['location', 'Local', 'text'],
      ['status', 'Situação', 'select', false, ['Agendado', 'Realizado', 'Resultado recebido', 'Cancelado', 'Remarcar']],
      ['result', 'Resultado ou resumo', 'textarea'],
      ['notes', 'Preparo e observações', 'textarea']
    ]
  },
  communication: {
    title: 'Comunicação e fala',
    singular: 'registro de comunicação',
    description: 'Sons, gestos, palavras, pedidos e conquistas.',
    titleField: 'description',
    dateField: 'date',
    fields: [
      ['date', 'Data', 'date'],
      ['type', 'Tipo', 'select', false, ['Som', 'Gesto', 'Palavra', 'Frase', 'Pedido', 'Conquista', 'Tentativa', 'Outro']],
      ['description', 'O que aconteceu', 'textarea', true],
      ['context', 'Contexto', 'text'],
      ['notes', 'Observações', 'textarea']
    ]
  },
  diets: {
    title: 'Dietas e alimentação',
    singular: 'registro de dieta',
    description: 'Orientações recebidas, alimentos e rotina.',
    titleField: 'title',
    dateField: 'startDate',
    fields: [
      ['title', 'Título', 'text', true],
      ['startDate', 'Data de início', 'date'],
      ['description', 'Orientações', 'textarea'],
      ['notes', 'Observações', 'textarea']
    ]
  },
  documents: {
    title: 'Documentos',
    singular: 'documento',
    description: 'Somente informações em texto: tipo, validade e onde está guardado. Sem anexos.',
    titleField: 'title',
    dateField: 'expiresDate',
    fields: [
      ['title', 'Nome do documento', 'text', true],
      ['type', 'Tipo', 'text'],
      ['issuedDate', 'Data de emissão', 'date'],
      ['expiresDate', 'Data de validade', 'date'],
      ['location', 'Onde está guardado', 'text'],
      ['notes', 'Observações', 'textarea']
    ]
  },
  leisure: {
    title: 'Lazer',
    singular: 'registro de lazer',
    description: 'Atividades, passeios, brincadeiras e reações.',
    titleField: 'title',
    dateField: 'date',
    fields: [
      ['title', 'Atividade', 'text', true],
      ['date', 'Data', 'date'],
      ['activity', 'O que foi feito', 'textarea'],
      ['reaction', 'Como ele reagiu', 'textarea'],
      ['notes', 'Observações', 'textarea']
    ]
  },
  shopping: {
    title: 'Pendências e compras',
    singular: 'pendência ou compra',
    description: 'Itens para comprar ou providenciar.',
    titleField: 'item',
    fields: [
      ['item', 'Item ou pendência', 'text', true],
      ['quantity', 'Quantidade', 'text'],
      ['priority', 'Prioridade', 'select', false, ['Normal', 'Alta', 'Baixa']],
      ['status', 'Situação', 'select', false, ['Pendente', 'Comprado', 'Resolvido']],
      ['notes', 'Observações', 'textarea']
    ]
  }
};

function emptyData() {
  return {
    version: 1,
    updatedAt: null,
    profile: {
      name: '', birthDate: '', allergies: '', professionals: '', emergency: '', notes: ''
    },
    medications: [], doses: [], therapies: [], appointments: [], exams: [],
    communication: [], diets: [], documents: [], leisure: [], shopping: []
  };
}

function normalizeData(input) {
  const base = emptyData();
  if (!input || typeof input !== 'object' || Array.isArray(input)) return base;
  base.version = Number(input.version) || 1;
  base.updatedAt = input.updatedAt || null;
  if (input.profile && typeof input.profile === 'object') {
    Object.keys(base.profile).forEach((key) => {
      base.profile[key] = typeof input.profile[key] === 'string' ? input.profile[key] : '';
    });
  }
  COLLECTIONS.forEach((key) => {
    base[key] = Array.isArray(input[key])
      ? input[key].filter((item) => item && typeof item === 'object' && !Array.isArray(item))
      : [];
  });
  return base;
}

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function encodeBase64Utf8(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function decodeBase64Utf8(base64) {
  const binary = atob(String(base64 || '').replace(/\s/g, ''));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function isConflictStatus(status) {
  return status === 409 || status === 422;
}

/*
 * Nuvem é opcional. Instalação nova (sem configuração) fica só neste
 * telefone. Instalação antiga, já configurada com token e sem o campo
 * cloudEnabled, continua com a nuvem ativada (compartilhada) — a
 * atualização não desliga nem apaga nada.
 */
function cloudEnabledFor(config) {
  return Boolean(config && config.owner && config.repo && config.token &&
    config.cloudEnabled !== false);
}

function cloudEnabled() {
  return cloudEnabledFor(state.config);
}

function checkNotifications() {
  if (typeof window !== 'undefined' && window.AppPrefs) window.AppPrefs.checkNow();
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function makeId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
}

function todayISO() {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function formatDate(value) {
  if (!value) return '';
  const parts = String(value).slice(0, 10).split('-');
  if (parts.length !== 3) return String(value);
  return parts[2] + '/' + parts[1] + '/' + parts[0];
}

function formatDateTime(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
}

const state = {
  view: 'home',
  module: null,
  data: emptyData(),
  sha: null,
  config: null,
  syncStatus: 'local',
  syncMessage: 'Só neste telefone',
  pending: null,
  conflict: null,
  saving: false,
  saveQueued: false,
  report: { start: '', end: '', category: 'all' }
};

function storageGet(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (_) {
    return null;
  }
}

function storageSet(key, value) {
  try {
    if (value == null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch (_) {
    // O aplicativo continua funcionando em memória se o navegador bloquear o armazenamento.
  }
}

function loadLocalState() {
  state.config = storageGet(CONFIG_KEY);
  const cache = storageGet(CACHE_KEY);
  if (cache && cache.data) {
    state.data = normalizeData(cache.data);
    state.sha = cache.sha || null;
  }
  state.pending = storageGet(PENDING_KEY);
  if (state.pending && state.pending.data) {
    state.data = normalizeData(state.pending.data);
    state.sha = state.pending.baseSha || state.sha;
  }
  if (!cloudEnabled()) {
    // Só neste telefone: os dados já foram carregados acima (cache/pendente).
    if (state.pending) { state.pending = null; savePending(); saveCache(); }
    state.syncStatus = 'local';
    state.syncMessage = 'Só neste telefone';
  } else if (state.pending) {
    state.syncStatus = 'pending';
    state.syncMessage = 'Nuvem pendente';
  } else {
    state.syncStatus = 'idle';
    state.syncMessage = 'Nuvem ativa';
  }
}

function saveCache() {
  storageSet(CACHE_KEY, { data: state.data, sha: state.sha, savedAt: new Date().toISOString() });
}

function savePending() {
  if (state.pending) storageSet(PENDING_KEY, state.pending);
  else storageSet(PENDING_KEY, null);
}

function setSync(status, message) {
  state.syncStatus = status;
  state.syncMessage = message;
  renderSyncButton();
  renderBanner();
}

function apiUrl() {
  const cfg = state.config;
  const path = String(cfg.path || 'dados.json').split('/').map(encodeURIComponent).join('/');
  return API_BASE + '/repos/' + encodeURIComponent(cfg.owner) + '/' + encodeURIComponent(cfg.repo) + '/contents/' + path;
}

async function githubRequest(method, body, requestOptions) {
  const cfg = state.config;
  const opts = requestOptions || {};
  const url = opts.url || (apiUrl() + (method === 'GET' ? '?ref=' + encodeURIComponent(cfg.branch || 'main') : ''));
  const response = await fetch(url, {
    method,
    headers: {
      Accept: opts.accept || 'application/vnd.github+json',
      Authorization: 'Bearer ' + cfg.token,
      'X-GitHub-Api-Version': '2022-11-28',
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined,
    cache: 'no-store'
  });

  let payload = null;
  const text = await response.text();
  if (text) {
    try { payload = JSON.parse(text); } catch (_) { payload = null; }
  }
  if (!response.ok) {
    const error = new Error((payload && payload.message) || ('Erro ' + response.status));
    error.status = response.status;
    throw error;
  }
  return payload;
}

function friendlyError(error) {
  if (!navigator.onLine) return 'Sem conexão com a internet. As alterações ficaram guardadas neste aparelho.';
  if (error && error.status === 401) return 'O token foi recusado ou expirou. Gere um novo token limitado e atualize a configuração.';
  if (error && error.status === 403) return 'O GitHub recusou o acesso. Confira se o token é fino, está válido e tem Contents: Read and write somente no repositório de dados.';
  if (error && error.status === 404) return 'Repositório, branch ou arquivo não encontrado. Confira usuário, repositório privado, branch e caminho.';
  return 'Não foi possível sincronizar agora. As alterações ficaram guardadas neste aparelho.';
}

async function fetchRemote() {
  const payload = await githubRequest('GET');
  if (!payload || !payload.sha) {
    throw new Error('Resposta inesperada do GitHub.');
  }
  let content = payload.content;
  if (typeof content !== 'string' || !content) {
    const cfg = state.config;
    const blobUrl = API_BASE + '/repos/' + encodeURIComponent(cfg.owner) + '/' +
      encodeURIComponent(cfg.repo) + '/git/blobs/' + encodeURIComponent(payload.sha);
    const blob = await githubRequest('GET', null, { url: blobUrl });
    content = blob && blob.content;
  }
  if (typeof content !== 'string' || !content) {
    throw new Error('O GitHub não retornou o conteúdo do arquivo de dados.');
  }
  return {
    data: normalizeData(JSON.parse(decodeBase64Utf8(content))),
    sha: payload.sha || null
  };
}

async function createInitialRemote() {
  const initial = normalizeData(state.data);
  initial.updatedAt = new Date().toISOString();
  const payload = await githubRequest('PUT', {
    message: 'BlueAngel: criar arquivo inicial de dados',
    content: encodeBase64Utf8(JSON.stringify(initial, null, 2) + '\n'),
    branch: state.config.branch || 'main'
  });
  return { data: initial, sha: payload && payload.content ? payload.content.sha : null };
}

async function loadRemote(options) {
  const opts = options || {};
  if (!cloudEnabled()) {
    setSync('local', 'Só neste telefone');
    return false;
  }
  if (state.pending && !opts.force) {
    setSync('pending', 'Nuvem pendente');
    return false;
  }
  setSync('syncing', 'Sincronizando…');
  try {
    let remote;
    try {
      remote = await fetchRemote();
    } catch (error) {
      if (error.status !== 404) throw error;
      remote = await createInitialRemote();
    }
    state.data = remote.data;
    state.sha = remote.sha;
    state.pending = null;
    state.conflict = null;
    saveCache();
    savePending();
    setSync('ok', 'Nuvem sincronizada');
    render();
    checkNotifications();
    return true;
  } catch (error) {
    setSync('error', 'Erro ao sincronizar');
    if (!opts.silent) showToast(friendlyError(error));
    renderBanner(error);
    return false;
  }
}

async function saveRemote(explicitOverwrite) {
  if (!cloudEnabled()) {
    state.pending = null;
    savePending();
    saveCache();
    setSync('local', 'Só neste telefone');
    return false;
  }
  if (state.saving) {
    state.saveQueued = true;
    return false;
  }

  state.saving = true;
  state.data.updatedAt = new Date().toISOString();
  state.pending = { data: clone(state.data), baseSha: state.sha, savedAt: new Date().toISOString() };
  savePending();
  saveCache();
  setSync('syncing', 'Salvando…');

  try {
    const body = {
      message: 'BlueAngel: atualizar registros (' + (state.config.recorderName || 'família') + ')',
      content: encodeBase64Utf8(JSON.stringify(state.data, null, 2) + '\n'),
      branch: state.config.branch || 'main'
    };
    if (state.sha) body.sha = state.sha;
    const payload = await githubRequest('PUT', body);
    state.sha = payload && payload.content ? payload.content.sha : state.sha;
    state.pending = null;
    state.conflict = null;
    savePending();
    saveCache();
    setSync('ok', 'Nuvem sincronizada');
    if (explicitOverwrite) showToast('Suas alterações foram salvas.');
    checkNotifications();
    return true;
  } catch (error) {
    if (isConflictStatus(error.status)) {
      try {
        const remote = await fetchRemote();
        state.conflict = {
          localData: clone(state.data),
          serverData: remote.data,
          serverSha: remote.sha,
          detectedAt: new Date().toISOString()
        };
        setSync('conflict', 'Conflito');
        renderBanner();
        showToast('Outra alteração foi salva antes. Nada foi sobrescrito.');
      } catch (_) {
        setSync('pending', 'Nuvem pendente');
        renderBanner(error);
      }
    } else {
      setSync('pending', 'Nuvem pendente');
      renderBanner(error);
      showToast(friendlyError(error));
    }
    return false;
  } finally {
    state.saving = false;
    if (state.saveQueued && !state.conflict) {
      state.saveQueued = false;
      saveRemote(false);
    }
  }
}

function markChanged() {
  state.data.updatedAt = new Date().toISOString();
  saveCache();
  render();
  checkNotifications();
  if (cloudEnabled()) {
    state.pending = { data: clone(state.data), baseSha: state.sha, savedAt: new Date().toISOString() };
    savePending();
    saveRemote(false);
  }
}

async function resolveConflictUseServer() {
  if (!state.conflict) return;
  state.data = normalizeData(state.conflict.serverData);
  state.sha = state.conflict.serverSha;
  state.pending = null;
  state.conflict = null;
  savePending();
  saveCache();
  setSync('ok', 'Nuvem sincronizada');
  render();
  checkNotifications();
  showToast('Versão mais recente do GitHub carregada.');
}

async function resolveConflictKeepLocal() {
  if (!state.conflict) return;
  state.data = normalizeData(state.conflict.localData);
  state.sha = state.conflict.serverSha;
  state.conflict = null;
  renderBanner();
  await saveRemote(true);
  render();
}

function el(id) { return document.getElementById(id); }

function showToast(message) {
  const toast = el('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => { toast.hidden = true; }, 4200);
}

function renderSyncButton() {
  const button = el('syncButton');
  if (!button) return;
  button.textContent = state.syncMessage;
  button.className = 'sync-button' +
    (state.syncStatus === 'ok' ? ' ok' : '') +
    (state.syncStatus === 'pending' || state.syncStatus === 'conflict' ? ' warn' : '') +
    (state.syncStatus === 'error' ? ' error' : '');
}

function renderBanner(error) {
  const banner = el('statusBanner');
  if (!banner) return;

  if (state.conflict) {
    banner.hidden = false;
    banner.className = 'status-banner error';
    banner.innerHTML =
      '<strong>Conflito de sincronização.</strong><br>' +
      'Outra alteração chegou ao GitHub antes da sua. Nada foi sobrescrito. ' +
      'Você pode carregar a versão mais recente ou manter conscientemente as alterações deste aparelho.' +
      '<div class="banner-actions">' +
      '<button class="btn small" type="button" data-action="conflict-server">Usar versão do GitHub</button>' +
      '<button class="btn small danger" type="button" data-action="conflict-local">Manter alterações deste aparelho</button>' +
      '</div>';
    return;
  }

  if (state.pending) {
    banner.hidden = false;
    banner.className = 'status-banner';
    banner.innerHTML =
      '<strong>Há alterações pendentes neste aparelho.</strong><br>' +
      escapeHtml(error ? friendlyError(error) : 'Elas serão enviadas quando a sincronização funcionar.') +
      '<div class="banner-actions"><button class="btn small" type="button" data-action="retry-sync">Tentar novamente</button></div>';
    return;
  }

  banner.hidden = true;
  banner.innerHTML = '';
}

function sortedRecords(collection) {
  const module = MODULES[collection];
  const dateField = module && module.dateField;
  return [...state.data[collection]].sort((a, b) => {
    const ad = dateField ? String(a[dateField] || '') : String(a.updatedAt || a.createdAt || '');
    const bd = dateField ? String(b[dateField] || '') : String(b.updatedAt || b.createdAt || '');
    if (ad && bd && ad !== bd) return bd.localeCompare(ad);
    return String(b.updatedAt || '').localeCompare(String(a.updatedAt || ''));
  });
}

function recordTitle(collection, record) {
  const field = MODULES[collection].titleField;
  return record[field] || 'Sem título';
}

function recordMeta(collection, record) {
  const parts = [];
  const add = (label, value) => { if (value) parts.push(label + ': ' + value); };
  if (collection === 'medications') {
    add('Dose', record.dose); add('Horários', record.schedule); add('Estoque', record.stock); add('Em uso', record.active);
  } else if (collection === 'therapies') {
    add('Profissional', record.professional); add('Dia', record.weekday); add('Horário', record.time); add('Local', record.location);
  } else if (collection === 'appointments') {
    add('Data', formatDate(record.date)); add('Horário', record.time); add('Profissional', record.professional); add('Local', record.location); add('Situação', record.status);
  } else if (collection === 'exams') {
    add('Data', formatDate(record.date)); add('Horário', record.time); add('Local', record.location); add('Situação', record.status);
  } else if (collection === 'communication') {
    add('Data', formatDate(record.date)); add('Tipo', record.type); add('Contexto', record.context);
  } else if (collection === 'diets') {
    add('Início', formatDate(record.startDate));
  } else if (collection === 'documents') {
    add('Tipo', record.type); add('Validade', formatDate(record.expiresDate)); add('Guardado em', record.location);
  } else if (collection === 'leisure') {
    add('Data', formatDate(record.date));
  } else if (collection === 'shopping') {
    add('Quantidade', record.quantity); add('Prioridade', record.priority); add('Situação', record.status);
  }
  if (record.updatedBy) parts.push('Atualizado por: ' + record.updatedBy);
  return parts.join(' · ');
}

function recordNotes(collection, record) {
  if (collection === 'exams' && record.result) return record.result + (record.notes ? '\n' + record.notes : '');
  if (collection === 'diets' && record.description) return record.description + (record.notes ? '\n' + record.notes : '');
  if (collection === 'leisure') {
    return [record.activity, record.reaction ? 'Reação: ' + record.reaction : '', record.notes].filter(Boolean).join('\n');
  }
  return record.notes || '';
}

function recordCard(collection, record) {
  const notes = recordNotes(collection, record);
  const done = collection === 'shopping' && ['Comprado', 'Resolvido'].includes(record.status);
  return '<article class="record-card">' +
    '<div class="record-head"><h3>' + escapeHtml(recordTitle(collection, record)) + '</h3>' +
    (done ? '<span class="badge success">Concluído</span>' : '') + '</div>' +
    (recordMeta(collection, record) ? '<div class="record-meta">' + escapeHtml(recordMeta(collection, record)) + '</div>' : '') +
    (notes ? '<p class="record-notes">' + escapeHtml(notes) + '</p>' : '') +
    '<div class="record-actions">' +
    '<button class="btn small secondary" type="button" data-action="edit-record" data-module="' + collection + '" data-id="' + escapeHtml(record.id) + '">Editar</button>' +
    '<button class="btn small danger" type="button" data-action="delete-record" data-module="' + collection + '" data-id="' + escapeHtml(record.id) + '">Excluir</button>' +
    '</div></article>';
}

function emptyState(title, text, actionHtml) {
  return '<div class="empty"><strong>' + escapeHtml(title) + '</strong>' + escapeHtml(text) +
    (actionHtml ? '<div class="form-actions">' + actionHtml + '</div>' : '') + '</div>';
}

function upcomingItems() {
  const today = todayISO();
  const items = [];
  state.data.appointments.forEach((record) => {
    if (record.date && record.date >= today && record.status !== 'Cancelado') {
      items.push({ collection: 'appointments', record, date: record.date, time: record.time || '', label: 'Consulta' });
    }
  });
  state.data.exams.forEach((record) => {
    if (record.date && record.date >= today && record.status !== 'Cancelado') {
      items.push({ collection: 'exams', record, date: record.date, time: record.time || '', label: 'Exame' });
    }
  });
  return items.sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
}

function doseFor(medicationId, date) {
  return state.data.doses.find((dose) => dose.medicationId === medicationId && dose.date === date && dose.taken);
}

function parseScheduleTimes(schedule) {
  const times = [];
  const pattern = /(?:^|[^0-9])([01]?[0-9]|2[0-3])[:hH]([0-5][0-9])/g;
  let match;
  while ((match = pattern.exec(String(schedule || ''))) !== null) {
    times.push(String(match[1]).padStart(2, '0') + ':' + match[2]);
  }
  return times;
}

function addDaysISO(iso, days) {
  const date = new Date(iso + 'T00:00:00');
  date.setDate(date.getDate() + days);
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return local.toISOString().slice(0, 10);
}

function daysBetweenISO(fromIso, toIso) {
  return Math.round((new Date(toIso + 'T00:00:00') - new Date(fromIso + 'T00:00:00')) / 86400000);
}

/*
 * Avisos do BlueAngel. O texto da notificação é genérico de propósito:
 * nada de nome, remédio, profissional ou detalhe na tela bloqueada.
 */
function blueAngelAlerts(now) {
  const reference = now || new Date();
  const today = todayISO();
  const tomorrow = addDaysISO(today, 1);
  const alerts = [];
  const activeStatus = (record) =>
    !['Cancelado', 'Realizado', 'Resultado recebido'].includes(record.status || '');

  const countOn = (date) =>
    state.data.appointments.filter((r) => r.date === date && activeStatus(r)).length +
    state.data.exams.filter((r) => r.date === date && activeStatus(r)).length;
  const todayCount = countOn(today);
  if (todayCount) {
    alerts.push({
      key: 'compromissos-hoje-' + today,
      title: 'BlueAngel',
      body: todayCount === 1
        ? 'Você tem um compromisso hoje. Abra o BlueAngel para ver os detalhes.'
        : 'Você tem ' + todayCount + ' compromissos hoje. Abra o BlueAngel para ver os detalhes.'
    });
  }
  const tomorrowCount = countOn(tomorrow);
  if (tomorrowCount) {
    alerts.push({
      key: 'compromissos-amanha-' + tomorrow,
      title: 'BlueAngel',
      body: tomorrowCount === 1
        ? 'Você tem um compromisso amanhã. Abra o BlueAngel para ver os detalhes.'
        : 'Você tem ' + tomorrowCount + ' compromissos amanhã. Abra o BlueAngel para ver os detalhes.'
    });
  }

  const weekdayNames = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const therapiesToday = state.data.therapies.filter((r) => r.weekday === weekdayNames[reference.getDay()]).length;
  if (therapiesToday) {
    alerts.push({
      key: 'terapias-hoje-' + today,
      title: 'BlueAngel',
      body: therapiesToday === 1
        ? 'Há uma terapia na rotina de hoje. Abra o BlueAngel para ver os detalhes.'
        : 'Há ' + therapiesToday + ' terapias na rotina de hoje. Abra o BlueAngel para ver os detalhes.'
    });
  }

  const documentsDue = state.data.documents.filter((r) =>
    r.expiresDate && daysBetweenISO(today, String(r.expiresDate).slice(0, 10)) <= 30);
  if (documentsDue.length) {
    const overdue = documentsDue.some((r) => daysBetweenISO(today, String(r.expiresDate).slice(0, 10)) < 0);
    alerts.push({
      key: 'documentos-' + documentsDue.map((r) => r.id + ':' + r.expiresDate).sort().join('|'),
      title: 'BlueAngel',
      body: overdue
        ? 'Há documento vencido ou vencendo em breve. Abra o BlueAngel para ver os detalhes.'
        : 'Há documento vencendo nos próximos 30 dias. Abra o BlueAngel para ver os detalhes.'
    });
  }

  const nowMinutes = reference.getHours() * 60 + reference.getMinutes();
  const dueMeds = [];
  let pendingMeds = 0;
  state.data.medications.forEach((med) => {
    if (med.active === 'Não') return;
    const dueTimes = parseScheduleTimes(med.schedule).filter((time) => {
      const parts = time.split(':');
      return Number(parts[0]) * 60 + Number(parts[1]) <= nowMinutes;
    });
    if (!dueTimes.length) return;
    dueMeds.push(med.id + ':' + dueTimes.join(','));
    if (!doseFor(med.id, today)) pendingMeds += 1;
  });
  if (pendingMeds) {
    alerts.push({
      key: 'remedios-' + today + '-' + dueMeds.sort().join('|'),
      title: 'BlueAngel',
      body: pendingMeds === 1
        ? 'Há um remédio do horário ainda não marcado hoje. Abra o BlueAngel para conferir.'
        : 'Há ' + pendingMeds + ' remédios de horários ainda não marcados hoje. Abra o BlueAngel para conferir.'
    });
  }
  return alerts;
}

function renderHome() {
  const profileName = state.data.profile.name;
  const meds = state.data.medications.filter((med) => med.active !== 'Não');
  const today = todayISO();
  const taken = meds.filter((med) => doseFor(med.id, today)).length;
  const upcoming = upcomingItems().slice(0, 4);
  const pendingShopping = state.data.shopping.filter((item) => !['Comprado', 'Resolvido'].includes(item.status));
  const recentCommunication = sortedRecords('communication').slice(0, 3);

  return '<section class="hero">' +
    '<h2>' + (profileName ? 'Olá! Registros de ' + escapeHtml(profileName) : 'Bem-vindo ao BlueAngel') + '</h2>' +
    '<p>Medicamentos, terapias, consultas, comunicação e pendências em um só lugar' +
    (cloudEnabled() ? ', compartilhados entre vocês pela nuvem.' : ', salvos só neste telefone.') + '</p>' +
    '<div class="hero-actions">' +
    '<button class="btn light" type="button" data-action="open-module" data-module="communication">Registrar comunicação</button>' +
    '<button class="btn light" type="button" data-action="open-view" data-view="agenda">Ver agenda</button>' +
    '</div></section>' +

    '<section class="stats-grid" aria-label="Resumo">' +
    '<div class="stat-card"><strong>' + taken + '/' + meds.length + '</strong><span>remédios de hoje</span></div>' +
    '<div class="stat-card"><strong>' + upcomingItems().length + '</strong><span>próximos compromissos</span></div>' +
    '<div class="stat-card"><strong>' + state.data.therapies.length + '</strong><span>terapias</span></div>' +
    '<div class="stat-card"><strong>' + pendingShopping.length + '</strong><span>pendências</span></div>' +
    '</section>' +

    '<div class="section-title"><div><h2>Remédios de hoje</h2><p>Toque no círculo para marcar ou desmarcar.</p></div>' +
    '<button class="btn small secondary" type="button" data-action="open-view" data-view="medications">Abrir</button></div>' +
    (meds.length ? '<section class="card">' + meds.map((med) => {
      const done = Boolean(doseFor(med.id, today));
      return '<div class="dose-row"><div><strong>' + escapeHtml(med.name || 'Sem nome') + '</strong>' +
        '<span>' + escapeHtml([med.dose, med.schedule].filter(Boolean).join(' · ') || 'Sem dose/horário registrado') + '</span></div>' +
        '<button class="check-button' + (done ? ' done' : '') + '" type="button" data-action="toggle-dose" data-id="' + escapeHtml(med.id) + '" aria-label="' + (done ? 'Desmarcar' : 'Marcar') + ' ' + escapeHtml(med.name || 'medicamento') + '">' + (done ? '✓' : '') + '</button></div>';
    }).join('') + '</section>'
      : emptyState('Nenhum medicamento em uso', 'Cadastre medicamentos e vitaminas na aba Remédios.')) +

    '<div class="section-title"><div><h2>Próximos compromissos</h2><p>Consultas e exames a partir de hoje.</p></div></div>' +
    (upcoming.length ? '<div class="record-list">' + upcoming.map((item) =>
      '<article class="record-card"><div class="record-head"><h3>' + escapeHtml(recordTitle(item.collection, item.record)) + '</h3>' +
      '<span class="badge">' + escapeHtml(item.label) + '</span></div>' +
      '<div class="record-meta">' + escapeHtml([formatDate(item.date), item.time, item.record.location].filter(Boolean).join(' · ')) + '</div></article>'
    ).join('') + '</div>'
      : emptyState('Nada agendado', 'Quando houver consultas ou exames futuros, eles aparecerão aqui.')) +

    '<div class="section-title"><div><h2>Comunicação recente</h2><p>Últimos registros de fala, gestos e conquistas.</p></div>' +
    '<button class="btn small secondary" type="button" data-action="open-module" data-module="communication">Registrar</button></div>' +
    (recentCommunication.length ? '<div class="record-list">' + recentCommunication.map((record) => recordCard('communication', record)).join('') + '</div>'
      : emptyState('Nenhum registro ainda', 'Registre sons, gestos, pedidos e conquistas para acompanhar a evolução.'));
}

function renderAgenda() {
  const upcoming = upcomingItems();
  const therapies = sortedRecords('therapies');
  return '<div class="page-title"><h2>Agenda</h2><p>Consultas, exames e terapias da rotina.</p></div>' +
    '<div class="form-actions">' +
    '<button class="btn" type="button" data-action="new-record" data-module="appointments">Nova consulta</button>' +
    '<button class="btn secondary" type="button" data-action="new-record" data-module="exams">Novo exame</button>' +
    '<button class="btn ghost" type="button" data-action="new-record" data-module="therapies">Nova terapia</button></div>' +
    '<div class="section-title"><div><h2>Próximos compromissos</h2></div></div>' +
    (upcoming.length ? '<div class="record-list">' + upcoming.map((item) => recordCard(item.collection, item.record)).join('') + '</div>'
      : emptyState('Nenhum compromisso futuro', 'Cadastre uma consulta ou exame para começar.')) +
    '<div class="section-title"><div><h2>Terapias da rotina</h2></div></div>' +
    (therapies.length ? '<div class="record-list">' + therapies.map((record) => recordCard('therapies', record)).join('') + '</div>'
      : emptyState('Nenhuma terapia cadastrada', 'Registre tipo, dia, horário, profissional e local.'));
}

function renderModule(collection) {
  const module = MODULES[collection];
  const records = sortedRecords(collection);
  let extra = '';
  if (collection === 'medications') {
    const meds = records.filter((med) => med.active !== 'Não');
    const today = todayISO();
    extra = '<div class="section-title"><div><h2>Tomadas de hoje</h2><p>' + formatDate(today) + '</p></div></div>' +
      (meds.length ? '<section class="card">' + meds.map((med) => {
        const done = Boolean(doseFor(med.id, today));
        return '<div class="dose-row"><div><strong>' + escapeHtml(med.name || 'Sem nome') + '</strong>' +
          '<span>' + escapeHtml([med.dose, med.schedule].filter(Boolean).join(' · ') || 'Sem dose/horário registrado') + '</span></div>' +
          '<button class="check-button' + (done ? ' done' : '') + '" type="button" data-action="toggle-dose" data-id="' + escapeHtml(med.id) + '" aria-label="' + (done ? 'Desmarcar' : 'Marcar') + ' ' + escapeHtml(med.name || 'medicamento') + '">' + (done ? '✓' : '') + '</button></div>';
      }).join('') + '</section>' : emptyState('Nenhum medicamento em uso', 'Cadastre o primeiro medicamento ou vitamina.'));
  }
  return '<div class="page-title"><h2>' + escapeHtml(module.title) + '</h2><p>' + escapeHtml(module.description) + '</p></div>' +
    '<div class="form-actions"><button class="btn" type="button" data-action="new-record" data-module="' + collection + '">Adicionar ' + escapeHtml(module.singular) + '</button></div>' +
    extra +
    '<div class="section-title"><div><h2>Registros</h2><p>' + records.length + ' item(ns)</p></div></div>' +
    (records.length ? '<div class="record-list">' + records.map((record) => recordCard(collection, record)).join('') + '</div>'
      : emptyState('Nada cadastrado ainda', 'Toque em adicionar para criar o primeiro registro.'));
}

function renderMore() {
  const items = [
    ['profile', 'Perfil', 'Nome, nascimento, alergias, profissionais e emergências.'],
    ['therapies', 'Terapias', 'Rotina, profissionais, dias e horários.'],
    ['appointments', 'Consultas', 'Compromissos e consultas agendadas.'],
    ['exams', 'Exames', 'Agendamento, preparo e resultados em texto.'],
    ['diets', 'Dietas', 'Orientações de alimentação recebidas.'],
    ['documents', 'Documentos', 'Validade e onde cada documento está guardado.'],
    ['leisure', 'Lazer', 'Atividades, passeios e reações.'],
    ['shopping', 'Pendências e compras', 'Itens para comprar ou providenciar.'],
    ['reports', 'Relatórios', 'Resumo por período e categoria.'],
    ['settings', 'Ajustes, sincronização e backup', 'Onde os dados ficam, nuvem opcional, tema, notificações e backup.']
  ];
  return '<div class="page-title"><h2>Mais</h2><p>Todos os registros e ajustes do BlueAngel.</p></div>' +
    '<div class="menu-grid">' + items.map(([key, title, description]) =>
      '<button class="menu-card" type="button" data-action="open-more" data-target="' + key + '">' +
      '<span><strong>' + escapeHtml(title) + '</strong><span>' + escapeHtml(description) + '</span></span>' +
      '<span class="menu-arrow" aria-hidden="true">›</span></button>'
    ).join('') + '</div>';
}

function fieldHtml(name, label, type, required, options, value, hint) {
  const safeValue = escapeHtml(value || '');
  let control;
  if (type === 'textarea') {
    control = '<textarea id="field-' + name + '" name="' + name + '"' + (required ? ' required' : '') + '>' + safeValue + '</textarea>';
  } else if (type === 'select') {
    control = '<select id="field-' + name + '" name="' + name + '">' + (options || []).map((option) =>
      '<option value="' + escapeHtml(option) + '"' + (option === value ? ' selected' : '') + '>' + escapeHtml(option || 'Selecione') + '</option>'
    ).join('') + '</select>';
  } else {
    control = '<input id="field-' + name + '" name="' + name + '" type="' + type + '" value="' + safeValue + '"' +
      (required ? ' required' : '') + (name === 'token' ? ' autocomplete="off" spellcheck="false"' : '') + '>';
  }
  return '<div class="field"><label for="field-' + name + '">' + escapeHtml(label) + '</label>' + control +
    (hint ? '<div class="hint">' + escapeHtml(hint) + '</div>' : '') + '</div>';
}

function renderProfile() {
  const p = state.data.profile;
  return '<div class="page-title"><h2>Perfil</h2><p>Informações importantes para consulta rápida. Todos os campos são opcionais.</p></div>' +
    '<section class="card"><form id="profileForm" class="form-grid">' +
    fieldHtml('name', 'Nome', 'text', false, null, p.name) +
    fieldHtml('birthDate', 'Data de nascimento', 'date', false, null, p.birthDate) +
    fieldHtml('allergies', 'Alergias e cuidados importantes', 'textarea', false, null, p.allergies) +
    fieldHtml('professionals', 'Profissionais e contatos', 'textarea', false, null, p.professionals) +
    fieldHtml('emergency', 'Emergências', 'textarea', false, null, p.emergency) +
    fieldHtml('notes', 'Observações', 'textarea', false, null, p.notes) +
    '<div class="form-actions"><button class="btn" type="submit">Salvar perfil</button></div>' +
    '</form></section>';
}

function renderSettings() {
  const cfg = state.config || {};
  const cloudChecked = cfg.cloudEnabled === true ||
    (cfg.cloudEnabled === undefined && Boolean(cfg.token));
  const prefsHtml = (typeof window !== 'undefined' && window.AppPrefs)
    ? window.AppPrefs.settingsHtml() : '';
  return '<div class="page-title"><h2>Ajustes, sincronização e backup</h2>' +
    '<p>Por padrão, os dados ficam só neste telefone e o aplicativo funciona sem conta, sem token e sem internet. A nuvem no GitHub é opcional.</p></div>' +

    '<section class="card"><h3>Onde os dados estão</h3>' +
    '<p class="notice">' + (cloudEnabled()
      ? 'Nuvem ativada: os dados ficam neste telefone e também são salvos no repositório privado do GitHub, compartilhados com quem tiver acesso configurado.'
      : 'Dados salvos só neste telefone. Nada sai do aparelho. Se desinstalar o aplicativo ou limpar os dados do site, os registros locais somem — exporte um backup de tempos em tempos.') + '</p>' +
    '<form id="settingsForm" class="form-grid settings-form">' +
    '<div class="field"><label><input type="checkbox" name="cloudEnabled" value="1"' +
    (cloudChecked ? ' checked' : '') + '> Salvar também na nuvem (GitHub)</label>' +
    '<div class="hint">Desligado por padrão em instalação nova. Ao desativar, volta a salvar só neste telefone, sem apagar dados locais nem o que já está no GitHub.</div></div>' +
    fieldHtml('recorderName', 'Nome de quem registra neste aparelho', 'text', false, null, cfg.recorderName || '', 'Exemplo: Marcelo ou o nome da esposa. Aparece nos registros atualizados.') +
    fieldHtml('owner', 'Usuário do GitHub (owner)', 'text', false, null, cfg.owner || '', 'Só para a nuvem: nome de usuário dono do repositório privado de dados.') +
    fieldHtml('repo', 'Repositório privado de dados', 'text', false, null, cfg.repo || 'blueangel-dados') +
    fieldHtml('branch', 'Branch', 'text', false, null, cfg.branch || 'main') +
    fieldHtml('path', 'Arquivo de dados', 'text', false, null, cfg.path || 'dados.json') +
    '<div class="field"><label for="field-token">Token fino do GitHub</label>' +
    '<input id="field-token" name="token" type="password" autocomplete="off" spellcheck="false" placeholder="' +
    (cfg.token ? 'Token já configurado — deixe vazio para manter' : 'Cole o token fino aqui (só para a nuvem)') + '">' +
    '<div class="hint">Token fino com acesso somente ao repositório privado de dados e permissão Contents: Read and write. ' +
    'Ele fica somente neste aparelho, nunca entra nos registros nem na exportação. Não use sua senha do GitHub e não compartilhe o token por mensagem.</div></div>' +
    '<div class="form-actions">' +
    '<button class="btn" type="submit">Salvar configuração</button>' +
    (cloudEnabled() ? '<button class="btn secondary" type="button" data-action="sync-now">Sincronizar agora</button>' : '') +
    '</div></form></section>' +

    prefsHtml +

    '<section class="card"><h3>Backup em JSON</h3>' +
    '<p class="muted">Baixa uma cópia dos registros atuais, sem token. Importar um backup substitui os dados atuais pelos do arquivo, com confirmação.</p>' +
    '<div class="form-actions">' +
    '<button class="btn secondary" type="button" data-action="export-json">Exportar registros</button>' +
    '<button class="btn ghost" type="button" data-action="import-json">Importar backup</button>' +
    '<input id="importFile" type="file" accept="application/json,.json" hidden>' +
    '</div></section>' +

    (cfg.token
      ? '<section class="card"><h3>Remover acesso deste aparelho</h3>' +
        '<p class="muted">Apaga o token guardado neste aparelho e volta para o modo só neste telefone. ' +
        'Os registros locais e os do GitHub não são apagados. ' +
        'Se o aparelho foi perdido, revogue também o token nas configurações do GitHub.</p>' +
        '<div class="form-actions"><button class="btn danger" type="button" data-action="disconnect">Remover token deste aparelho</button></div></section>'
      : '');
}

function reportRecords() {
  const categories = state.report.category === 'all'
    ? Object.keys(MODULES)
    : [state.report.category];
  const result = [];
  categories.forEach((collection) => {
    const module = MODULES[collection];
    state.data[collection].forEach((record) => {
      const rawDate = module.dateField ? record[module.dateField] : (record.updatedAt || record.createdAt || '');
      const date = rawDate ? String(rawDate).slice(0, 10) : '';
      if (state.report.start && (!date || date < state.report.start)) return;
      if (state.report.end && (!date || date > state.report.end)) return;
      result.push({ collection, record, date });
    });
  });
  return result.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

function renderReports() {
  const records = reportRecords();
  const counts = {};
  records.forEach((item) => { counts[item.collection] = (counts[item.collection] || 0) + 1; });
  return '<div class="page-title"><h2>Relatórios</h2><p>Resumo simples por período e categoria.</p></div>' +
    '<section class="card"><form id="reportForm" class="report-filters">' +
    fieldHtml('start', 'Data inicial', 'date', false, null, state.report.start) +
    fieldHtml('end', 'Data final', 'date', false, null, state.report.end) +
    '<div class="field"><label for="field-category">Categoria</label><select id="field-category" name="category">' +
    '<option value="all"' + (state.report.category === 'all' ? ' selected' : '') + '>Todas</option>' +
    Object.entries(MODULES).map(([key, module]) =>
      '<option value="' + key + '"' + (state.report.category === key ? ' selected' : '') + '>' + escapeHtml(module.title) + '</option>'
    ).join('') + '</select></div>' +
    '<div class="form-actions"><button class="btn" type="submit">Aplicar filtro</button>' +
    '<button class="btn ghost" type="button" data-action="clear-report">Limpar</button></div>' +
    '</form></section>' +
    '<section class="report-summary">' +
    '<div class="stat-card"><strong>' + records.length + '</strong><span>registros no filtro</span></div>' +
    '<div class="stat-card"><strong>' + Object.keys(counts).length + '</strong><span>categorias com registros</span></div>' +
    '</section>' +
    (Object.keys(counts).length ? '<section class="card"><h3>Resumo por categoria</h3>' +
      Object.entries(counts).map(([key, count]) => '<p><strong>' + escapeHtml(MODULES[key].title) + ':</strong> ' + count + '</p>').join('') +
      '</section>' : '') +
    (records.length ? '<div class="record-list">' + records.map((item) => recordCard(item.collection, item.record)).join('') + '</div>'
      : emptyState('Nenhum registro no período', 'Ajuste as datas ou a categoria e tente novamente.')) +
    '<section class="card"><h3>Exportar</h3><p class="muted">Baixe todos os registros em JSON, sem token.</p>' +
    '<div class="form-actions"><button class="btn secondary" type="button" data-action="export-json">Exportar JSON</button></div></section>';
}

function render() {
  const app = el('app');
  if (!app) return;
  let html;
  if (state.view === 'home') html = renderHome();
  else if (state.view === 'agenda') html = renderAgenda();
  else if (state.view === 'more') html = renderMore();
  else if (state.view === 'profile') html = renderProfile();
  else if (state.view === 'settings') html = renderSettings();
  else if (state.view === 'reports') html = renderReports();
  else if (state.view === 'module' && MODULES[state.module]) html = renderModule(state.module);
  else html = renderHome();
  app.innerHTML = html;

  document.querySelectorAll('.bottom-nav button').forEach((button) => {
    const view = button.dataset.view;
    const active = view === state.view ||
      (view === 'medications' && state.view === 'module' && state.module === 'medications') ||
      (view === 'communication' && state.view === 'module' && state.module === 'communication') ||
      (view === 'more' && ['more', 'profile', 'settings', 'reports'].includes(state.view)) ||
      (view === 'more' && state.view === 'module' && !['medications', 'communication'].includes(state.module));
    button.classList.toggle('active', active);
  });
  renderSyncButton();
  renderBanner();
}

function openModal(title, description, bodyHtml) {
  el('modalRoot').innerHTML =
    '<div class="modal-backdrop" data-action="close-modal-backdrop">' +
    '<section class="modal" role="dialog" aria-modal="true" aria-label="' + escapeHtml(title) + '">' +
    '<div class="modal-head"><div><h2>' + escapeHtml(title) + '</h2>' +
    (description ? '<p>' + escapeHtml(description) + '</p>' : '') + '</div>' +
    '<button class="close-button" type="button" data-action="close-modal" aria-label="Fechar">×</button></div>' +
    bodyHtml + '</section></div>';
  const first = document.querySelector('.modal input, .modal select, .modal textarea, .modal button:not(.close-button)');
  // No celular, focar automaticamente abre o teclado e desloca a folha do
  // formulário; o toque seguinte pode cair no fundo e fechar a tela
  // (mesmo problema corrigido no AutoCare em 2026-12-17).
  // Só foca sozinho onde há mouse/teclado físico.
  if (first && window.matchMedia && window.matchMedia('(pointer: fine)').matches) first.focus();
}

function closeModal() {
  el('modalRoot').innerHTML = '';
}

function openRecordForm(collection, record) {
  const module = MODULES[collection];
  const isEdit = Boolean(record);
  const values = record || {};
  const fields = module.fields.map(([name, label, type, required, options]) => {
    let value = values[name] || '';
    if (!isEdit && type === 'date' && ['date', 'startDate'].includes(name)) value = todayISO();
    if (!isEdit && collection === 'medications' && name === 'active') value = 'Sim';
    if (!isEdit && collection === 'shopping' && name === 'status') value = 'Pendente';
    if (!isEdit && collection === 'shopping' && name === 'priority') value = 'Normal';
    return fieldHtml(name, label, type, required, options, value);
  }).join('');

  openModal(
    (isEdit ? 'Editar ' : 'Adicionar ') + module.singular,
    module.description,
    '<form id="recordForm" class="form-grid" data-module="' + collection + '" data-id="' + escapeHtml(values.id || '') + '">' +
    fields +
    '<div class="form-actions"><button class="btn" type="submit">Salvar</button>' +
    '<button class="btn ghost" type="button" data-action="close-modal">Cancelar</button></div></form>'
  );
}

function confirmDelete(collection, record) {
  openModal(
    'Excluir registro?',
    cloudEnabled()
      ? 'Esta ação remove o registro da versão atual. O histórico anterior continua no GitHub.'
      : 'Esta ação remove o registro deste telefone.',
    '<p><strong>' + escapeHtml(recordTitle(collection, record)) + '</strong></p>' +
    '<div class="form-actions">' +
    '<button class="btn danger" type="button" data-action="confirm-delete" data-module="' + collection + '" data-id="' + escapeHtml(record.id) + '">Excluir</button>' +
    '<button class="btn ghost" type="button" data-action="close-modal">Cancelar</button></div>'
  );
}

function recorderName() {
  return (state.config && state.config.recorderName) || 'Família';
}

function upsertRecord(collection, id, values) {
  const now = new Date().toISOString();
  if (id) {
    const index = state.data[collection].findIndex((record) => record.id === id);
    if (index >= 0) {
      state.data[collection][index] = {
        ...state.data[collection][index],
        ...values,
        id,
        updatedAt: now,
        updatedBy: recorderName()
      };
      return;
    }
  }
  state.data[collection].push({
    id: makeId(),
    ...values,
    createdAt: now,
    updatedAt: now,
    createdBy: recorderName(),
    updatedBy: recorderName()
  });
}

function toggleDose(medicationId) {
  const today = todayISO();
  const existing = doseFor(medicationId, today);
  if (existing) {
    state.data.doses = state.data.doses.filter((dose) => dose.id !== existing.id);
  } else {
    const now = new Date().toISOString();
    state.data.doses.push({
      id: makeId(),
      medicationId,
      date: today,
      time: new Date().toTimeString().slice(0, 5),
      taken: true,
      createdAt: now,
      updatedAt: now,
      createdBy: recorderName(),
      updatedBy: recorderName()
    });
  }
  markChanged();
}

function exportJson() {
  const payload = normalizeData(clone(state.data));
  const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'blueangel-backup-' + todayISO() + '.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('Backup JSON exportado, sem token.');
}

function handleImportFile(file) {
  if (!file) return;
  file.text().then((text) => {
    const parsed = JSON.parse(text);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed) ||
        !COLLECTIONS.some((key) => Array.isArray(parsed[key])) && !parsed.profile) {
      throw new Error('formato inválido');
    }
    const imported = normalizeData(parsed);
    const total = COLLECTIONS.reduce((sum, key) => sum + imported[key].length, 0);
    openModal('Importar backup?',
      'Os dados atuais serão substituídos pelos do arquivo (' + total + ' registro(s)). ' +
      (cloudEnabled() ? 'Depois da importação, a nova versão também é enviada para a nuvem.' : 'Eles ficam só neste telefone.'),
      '<div class="form-actions"><button class="btn" type="button" id="confirmImport">Importar e substituir</button>' +
      '<button class="btn ghost" type="button" data-action="close-modal">Cancelar</button></div>');
    el('confirmImport').addEventListener('click', () => {
      state.data = imported;
      closeModal();
      markChanged();
      showToast('Backup importado.');
    });
  }).catch(() => showToast('Não consegui ler esse arquivo. Confira se é um backup JSON do BlueAngel.'));
}

function navigate(view, module) {
  state.view = view;
  state.module = module || null;
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleAction(action, target) {
  if (typeof window !== 'undefined' && window.AppPrefs && window.AppPrefs.handleAction(action, target)) return;
  if (action === 'open-view') navigate(target.dataset.view);
  else if (action === 'open-module') navigate('module', target.dataset.module);
  else if (action === 'open-more') {
    const targetName = target.dataset.target;
    if (MODULES[targetName]) navigate('module', targetName);
    else navigate(targetName);
  } else if (action === 'open-settings') navigate('settings');
  else if (action === 'new-record') openRecordForm(target.dataset.module, null);
  else if (action === 'edit-record') {
    const record = state.data[target.dataset.module].find((item) => item.id === target.dataset.id);
    if (record) openRecordForm(target.dataset.module, record);
  } else if (action === 'delete-record') {
    const record = state.data[target.dataset.module].find((item) => item.id === target.dataset.id);
    if (record) confirmDelete(target.dataset.module, record);
  } else if (action === 'confirm-delete') {
    const collection = target.dataset.module;
    state.data[collection] = state.data[collection].filter((item) => item.id !== target.dataset.id);
    if (collection === 'medications') {
      state.data.doses = state.data.doses.filter((dose) => dose.medicationId !== target.dataset.id);
    }
    closeModal();
    markChanged();
    showToast('Registro excluído.');
  } else if (action === 'toggle-dose') toggleDose(target.dataset.id);
  else if (action === 'close-modal') closeModal();
  else if (action === 'retry-sync') {
    if (state.pending) saveRemote(false);
    else loadRemote();
  } else if (action === 'sync-now') {
    if (state.pending) saveRemote(false);
    else loadRemote();
  } else if (action === 'conflict-server') resolveConflictUseServer();
  else if (action === 'conflict-local') resolveConflictKeepLocal();
  else if (action === 'export-json') exportJson();
  else if (action === 'import-json') { const input = el('importFile'); if (input) input.click(); }
  else if (action === 'clear-report') {
    state.report = { start: '', end: '', category: 'all' };
    render();
  } else if (action === 'disconnect') {
    openModal('Remover token deste aparelho?',
      'O aplicativo volta para o modo só neste telefone. Os registros locais e os do GitHub não serão apagados.',
      '<div class="form-actions"><button class="btn danger" type="button" data-action="confirm-disconnect">Remover token</button>' +
      '<button class="btn ghost" type="button" data-action="close-modal">Cancelar</button></div>');
  } else if (action === 'confirm-disconnect') {
    state.config = Object.assign({}, state.config, { token: '', cloudEnabled: false });
    storageSet(CONFIG_KEY, state.config);
    state.pending = null;
    savePending();
    saveCache();
    closeModal();
    setSync('local', 'Só neste telefone');
    render();
    showToast('Token removido. Agora os dados ficam só neste telefone; nada foi apagado.');
  }
}

function formValues(form) {
  const values = {};
  new FormData(form).forEach((value, key) => { values[key] = String(value).trim(); });
  return values;
}

async function handleSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  event.preventDefault();

  if (form.id === 'recordForm') {
    const collection = form.dataset.module;
    const values = formValues(form);
    upsertRecord(collection, form.dataset.id || null, values);
    closeModal();
    markChanged();
    showToast('Registro salvo.');
  } else if (form.id === 'profileForm') {
    state.data.profile = { ...state.data.profile, ...formValues(form) };
    markChanged();
    showToast('Perfil salvo.');
  } else if (form.id === 'settingsForm') {
    const values = formValues(form);
    const previous = state.config || {};
    const enableCloud = Boolean(form.querySelector('input[name="cloudEnabled"]') &&
      form.querySelector('input[name="cloudEnabled"]').checked);
    state.config = {
      owner: values.owner || previous.owner || '',
      repo: values.repo || previous.repo || 'blueangel-dados',
      branch: values.branch || 'main',
      path: values.path || 'dados.json',
      recorderName: values.recorderName || '',
      token: values.token || previous.token || '',
      cloudEnabled: enableCloud
    };
    storageSet(CONFIG_KEY, state.config);
    if (!enableCloud) {
      state.pending = null;
      savePending();
      saveCache();
      setSync('local', 'Só neste telefone');
      render();
      showToast('Dados salvos só neste telefone.');
    } else if (!state.config.owner || !state.config.repo || !state.config.token) {
      showToast('Para ativar a nuvem, preencha usuário, repositório e token.');
      render();
    } else {
      showToast('Nuvem ativada. Sincronizando com o GitHub…');
      const localEmpty = COLLECTIONS.every((key) => !state.data[key].length) &&
        !Object.values(state.data.profile).some(Boolean);
      if (localEmpty && !state.sha) {
        await loadRemote({ force: true });
      } else {
        state.pending = { data: clone(state.data), baseSha: state.sha, savedAt: new Date().toISOString() };
        savePending();
        await saveRemote(false);
      }
      render();
    }
  }
}

function init() {
  loadLocalState();
  render();

  document.querySelectorAll('.bottom-nav button').forEach((button) => {
    button.addEventListener('click', () => {
      const view = button.dataset.view;
      if (view === 'medications' || view === 'communication') navigate('module', view);
      else navigate(view);
    });
  });

  el('syncButton').addEventListener('click', () => {
    if (!cloudEnabled()) navigate('settings');
    else if (state.pending) saveRemote(false);
    else loadRemote();
  });

  // O fundo do formulário só fecha quando o toque começa e termina nele.
  // Se o toque começou num campo e o teclado deslocou a tela, o clique final
  // pode cair no fundo — isso não pode fechar o formulário.
  let pointerDownOnBackdrop = false;
  document.addEventListener('pointerdown', (event) => {
    pointerDownOnBackdrop = !!(event.target.classList &&
      event.target.classList.contains('modal-backdrop'));
  });
  document.addEventListener('click', (event) => {
    const target = event.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;
    if (action === 'close-modal-backdrop') {
      if (event.target === target && pointerDownOnBackdrop) closeModal();
      return;
    }
    handleAction(action, target);
  });

  document.addEventListener('submit', handleSubmit);
  document.addEventListener('change', (event) => {
    if (event.target && event.target.id === 'importFile') {
      handleImportFile(event.target.files && event.target.files[0]);
      event.target.value = '';
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
  });
  window.addEventListener('online', () => {
    if (cloudEnabled() && state.pending) saveRemote(false);
    checkNotifications();
  });

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  if (window.AppPrefs) {
    window.AppPrefs.init({
      getAlerts: () => blueAngelAlerts(),
      onChange: () => render(),
      toast: showToast
    });
  }

  if (cloudEnabled()) {
    if (state.pending) saveRemote(false);
    else loadRemote({ silent: true });
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    emptyData,
    normalizeData,
    encodeBase64Utf8,
    decodeBase64Utf8,
    isConflictStatus,
    escapeHtml,
    cloudEnabledFor,
    parseScheduleTimes,
    blueAngelAlerts,
    state
  };
}
