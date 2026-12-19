/* ============================================================
   Buscador de Hermandades — Lógica Frontend (Fase 1)
   JavaScript Vanilla, sin dependencias.
   ============================================================ */
(function () {
  'use strict';

  var API_URL = '/api/guilds.php';

  /* Referencia de las 10 clases de WotLK: color oficial + etiqueta. */
  var CLASSES = {
    'guerrero':               { label: 'Guerrero',              color: '#C79C6E' },
    'paladin':                { label: 'Paladín',               color: '#F58CBA' },
    'cazador':                { label: 'Cazador',               color: '#ABD473' },
    'picaro':                 { label: 'Pícaro',                color: '#FFF569' },
    'sacerdote':              { label: 'Sacerdote',             color: '#FFFFFF' },
    'caballero-de-la-muerte': { label: 'Caballero de la Muerte', color: '#C41F3B' },
    'chaman':                 { label: 'Chamán',                color: '#0070DE' },
    'mago':                   { label: 'Mago',                  color: '#69CCF0' },
    'brujo':                  { label: 'Brujo',                 color: '#9482C9' },
    'druida':                 { label: 'Druida',                color: '#FF7D0A' }
  };

  var FOCUS_OPTIONS = [
    { value: 'pve',       label: 'PvE Raiding' },
    { value: 'pvp',       label: 'PvP' },
    { value: 'social',    label: 'Social' },
    { value: 'leveling',  label: 'Leveling' },
    { value: 'heroicas',  label: 'Heroicas / Míticas' }
  ];

  var SORT_OPTIONS = [
    { value: 'officers', label: 'Oficiales online primero' },
    { value: 'members',  label: 'Más miembros' },
    { value: 'online',   label: 'Más conectadas ahora' },
    { value: 'recent',   label: 'Actualizadas recientemente' }
  ];

  var ROLE_LABELS = { tank: 'Tanque', heal: 'Sanador', dps: 'DPS' };

  var state = {
    q: '',
    faction: '',
    focus: [],
    schedule: '',
    role: '',
    class: '',
    officersOnline: false,
    sort: 'officers'
  };

  var guilds = [];
  var debounceTimer = null;
  var modalGuild = null;
  var tooltipEl = null;
  var toastTimer = null;

  var root = document.getElementById('guild-finder');
  if (!root) return;

  var gridEl = document.getElementById('gf-grid');
  var countEl = document.getElementById('gf-results-count');
  var counterRecruitingEl = document.getElementById('gf-counter-recruiting');
  var counterOfficersEl = document.getElementById('gf-counter-officers');
  var searchEl = document.getElementById('gf-search');
  var factionEl = document.getElementById('gf-faction');
  var scheduleEl = document.getElementById('gf-schedule');
  var roleEl = document.getElementById('gf-role');
  var classEl = document.getElementById('gf-class');
  var sortEl = document.getElementById('gf-sort');
  var officersToggleEl = document.getElementById('gf-officers-online');
  var chipsEl = document.getElementById('gf-focus-chips');
  var clearEl = document.getElementById('gf-clear');
  var modalEl = document.getElementById('gf-modal-backdrop');
  var toastEl = document.getElementById('gf-toast');

  /* ===== Utilidades ===== */

  function escapeHtml(value) {
    var div = document.createElement('div');
    div.textContent = value == null ? '' : String(value);
    return div.innerHTML;
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove('is-visible');
    }, 2600);
  }

  /* ===== Sincronización filtros <-> URL ===== */

  function readFiltersFromUrl() {
    var params = new URLSearchParams(window.location.search);
    state.q = params.get('q') || '';
    state.faction = params.get('faction') || '';
    state.focus = (params.get('focus') || '').split(',').filter(Boolean);
    state.schedule = params.get('schedule') || '';
    state.role = params.get('role') || '';
    state.class = params.get('class') || '';
    state.officersOnline = params.get('officers_online') === '1';
    state.sort = params.get('sort') || 'officers';
  }

  function writeFiltersToUrl() {
    var params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.faction) params.set('faction', state.faction);
    if (state.focus.length) params.set('focus', state.focus.join(','));
    if (state.schedule) params.set('schedule', state.schedule);
    if (state.role) params.set('role', state.role);
    if (state.class) params.set('class', state.class);
    if (state.officersOnline) params.set('officers_online', '1');
    if (state.sort && state.sort !== 'officers') params.set('sort', state.sort);

    var qs = params.toString();
    window.history.replaceState(null, '', qs ? '?' + qs : window.location.pathname);
  }

  function syncControlsFromState() {
    if (searchEl) searchEl.value = state.q;
    if (factionEl) factionEl.value = state.faction;
    if (scheduleEl) scheduleEl.value = state.schedule;
    if (roleEl) roleEl.value = state.role;
    if (classEl) classEl.value = state.class;
    if (sortEl) sortEl.value = state.sort;
    if (officersToggleEl) officersToggleEl.checked = state.officersOnline;
    if (chipsEl) {
      chipsEl.querySelectorAll('.gf-chip').forEach(function (chip) {
        chip.classList.toggle('is-active', state.focus.indexOf(chip.dataset.focus) !== -1);
      });
    }
  }

  /* ===== Carga de datos ===== */

  function buildApiUrl() {
    var params = new URLSearchParams();
    if (state.q) params.set('q', state.q);
    if (state.faction) params.set('faction', state.faction);
    if (state.focus.length) params.set('focus', state.focus.join(','));
    if (state.schedule) params.set('schedule', state.schedule);
    if (state.role) params.set('role', state.role);
    if (state.class) params.set('class', state.class);
    if (state.officersOnline) params.set('officers_online', '1');
    params.set('sort', state.sort);
    return API_URL + '?' + params.toString();
  }

  function loadGuilds() {
    gridEl.innerHTML = '<div class="gf-state">Cargando hermandades...</div>';

    fetch(buildApiUrl(), { headers: { 'Accept': 'application/json' } })
      .then(function (response) {
        if (!response.ok) throw new Error('http ' + response.status);
        return response.json();
      })
      .then(function (data) {
        if (!data || data.ok !== true || !Array.isArray(data.guilds)) throw new Error('payload');
        guilds = data.guilds;
        renderGrid();
        renderCounters(data.guilds);
      })
      .catch(function () {
        gridEl.innerHTML = '<div class="gf-state gf-state--error">No se pudo cargar el buscador ahora. Inténtalo de nuevo en unos minutos.</div>';
      });
  }

  function applyFilters() {
    writeFiltersToUrl();
    loadGuilds();
  }

  /* ===== Contadores dinámicos de cabecera ===== */

  function renderCounters(list) {
    var officersOnline = 0;
    list.forEach(function (g) {
      officersOnline += g.officers_online_count || 0;
    });
    if (counterRecruitingEl) counterRecruitingEl.textContent = String(list.length);
    if (counterOfficersEl) counterOfficersEl.textContent = String(officersOnline);
  }

  /* ===== Render: tarjetas ===== */

  function crestSvg(guild) {
    /* Escudo heráldico SVG generado con los colores propios de cada hermandad. */
    var seed = guild.id || 1;
    var palettes = [
      ['#3a2b57', '#8a6ab0'], ['#1e3a4f', '#4f8aa8'], ['#4f2e1e', '#a86e4f'],
      ['#203a2e', '#4fa87f'], ['#4f1e2a', '#a84f6e'], ['#3a3a1e', '#a8a04f']
    ];
    var pal = palettes[seed % palettes.length];
    var main = pal[0], light = pal[1];
    var factionTint = guild.faction === 'horde' ? '#c88a5a' : '#d4f0ff';

    return '<svg class="gf-crest" width="64" height="72" viewBox="0 0 64 72" role="img" aria-label="Tabardo de ' + escapeHtml(guild.name) + '">' +
      '<defs><linearGradient id="gf-cg-' + seed + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="' + light + '"/><stop offset="1" stop-color="' + main + '"/></linearGradient></defs>' +
      '<path d="M4 4 h56 v34 q0 18 -28 30 q-28 -12 -28 -30 z" fill="url(#gf-cg-' + seed + ')" stroke="' + factionTint + '" stroke-width="2.5"/>' +
      '<path d="M32 16 l4.7 9.5 10.5 1.5 -7.6 7.4 1.8 10.4 -9.4 -4.9 -9.4 4.9 1.8 -10.4 -7.6 -7.4 10.5 -1.5 z" fill="' + factionTint + '" opacity="0.85"/>' +
      '</svg>';
  }

  function classMatrixHtml(guild) {
    var recruiting = guild.recruit_classes || {};
    return Object.keys(CLASSES).map(function (key) {
      var meta = CLASSES[key];
      var isRecruiting = Object.prototype.hasOwnProperty.call(recruiting, key);
      var specs = isRecruiting ? recruiting[key] : [];

      if (isRecruiting) {
        return '<div class="gf-class-cell" style="color:' + meta.color + '; border-color:' + meta.color + '; background:' + meta.color + '1a;" data-tooltip-title="' + escapeHtml(meta.label) + '" data-tooltip-body="' + escapeHtml(specs.join(', ')) + '">' + escapeHtml(meta.label.charAt(0)) + '</div>';
      }
      return '<div class="gf-class-cell is-closed">' + escapeHtml(meta.label.charAt(0)) + '</div>';
    }).join('');
  }

  function firstOnlineOfficer(guild) {
    var officers = guild.officers || [];
    for (var i = 0; i < officers.length; i++) {
      if (officers[i].online) return officers[i];
    }
    return null;
  }

  function cardHtml(guild) {
    var factionClass = guild.faction === 'horde' ? 'gf-card-faction--horde' : 'gf-card-faction--alliance';
    var factionLabel = guild.faction === 'horde' ? 'Horda' : 'Alianza';
    var officer = firstOnlineOfficer(guild);
    var req = 'Requisito: nivel ' + (guild.min_level || 80) +
      (guild.min_gs ? ' · GS ' + guild.min_gs : '');

    return '<article class="gf-card" data-guild-id="' + escapeHtml(String(guild.id)) + '">' +
      '<div class="gf-card-top">' +
        crestSvg(guild) +
        '<div class="gf-card-head">' +
          '<h3 class="gf-card-name">' + escapeHtml(guild.name) + '</h3>' +
          '<span class="gf-card-faction ' + factionClass + '">' + factionLabel + '</span>' +
          '<p class="gf-card-progress">' + escapeHtml(guild.progress || '') + '</p>' +
          '<p class="gf-card-req">' + escapeHtml(req) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="gf-card-stats">' +
        '<span><strong>' + (guild.members || 0) + '</strong> miembros</span>' +
        '<span><span class="gf-online-dot"></span><strong>' + (guild.online || 0) + '</strong> conectados ahora</span>' +
      '</div>' +
      (officer
        ? '<div class="gf-officer-badge"><span><strong>Oficial conectado:</strong> <span class="gf-officer-name" style="color:' + (CLASSES[officer.class] ? CLASSES[officer.class].color : '#d4f0ff') + '">' + escapeHtml(officer.name) + '</span></span>' +
          '<button type="button" class="gf-btn-copy" data-copy-whisper="' + escapeHtml(officer.name) + '" data-tooltip-title="Copiar susurro" data-tooltip-body="Copia el /w directo para presentararte.">Copiar /w</button></div>'
        : '') +
      '<div class="gf-class-matrix">' + classMatrixHtml(guild) + '</div>' +
      '<button type="button" class="gf-btn-cta" data-open-guild="' + escapeHtml(String(guild.id)) + '">Ver Hermandad</button>' +
    '</article>';
  }

  function renderGrid() {
    if (!guilds.length) {
      gridEl.innerHTML = '<div class="gf-state">Ninguna hermandad coincide con esos filtros. Prueba a relajarlos o pulsa «Limpiar filtros».</div>';
      if (countEl) countEl.textContent = '0 resultados';
      return;
    }
    gridEl.innerHTML = guilds.map(cardHtml).join('');
    if (countEl) countEl.textContent = guilds.length + (guilds.length === 1 ? ' resultado' : ' resultados');
  }

  /* ===== Tooltip ===== */

  function ensureTooltip() {
    if (tooltipEl) return tooltipEl;
    tooltipEl = document.createElement('div');
    tooltipEl.className = 'gf-tooltip';
    document.body.appendChild(tooltipEl);
    return tooltipEl;
  }

  function showTooltip(target, event) {
    var title = target.getAttribute('data-tooltip-title');
    var body = target.getAttribute('data-tooltip-body');
    if (!title && !body) return;

    var tip = ensureTooltip();
    tip.innerHTML = (title ? '<div class="gf-tooltip-title" style="color:#a8e4ff;">' + escapeHtml(title) + '</div>' : '') +
      (body ? '<div>' + escapeHtml(body) + '</div>' : '');
    tip.classList.add('is-visible');

    var rect = target.getBoundingClientRect();
    var x = Math.min(Math.max(rect.left + rect.width / 2 - 140, 8), window.innerWidth - 296);
    var y = rect.top - 8;
    tip.style.left = x + 'px';
    tip.style.top = '';
    tip.style.bottom = (window.innerHeight - y) + 'px';
  }

  function hideTooltip() {
    if (tooltipEl) tooltipEl.classList.remove('is-visible');
  }

  /* ===== Modal de detalle ===== */

  function openModal(guild) {
    modalGuild = guild;
    var factionLabel = guild.faction === 'horde' ? 'Horda' : 'Alianza';
    var vacancies = guild.vacancies || {};

    var vacanciesHtml = Object.keys(ROLE_LABELS).map(function (role) {
      var classes = vacancies[role] || [];
      return '<div class="gf-vacancy-group"><h4>' + ROLE_LABELS[role] + '</h4>' +
        '<p>' + (classes.length ? escapeHtml(classes.join(', ')) : 'Sin vacantes') + '</p></div>';
    }).join('');

    var raidRows = (guild.raid_schedule || []).map(function (r) {
      return '<tr><td>' + escapeHtml(r.day) + '</td><td>' + escapeHtml(r.time) + '</td></tr>';
    }).join('');

    var officersHtml = (guild.officers || []).map(function (o) {
      var classColor = CLASSES[o.class] ? CLASSES[o.class].color : '#d4f0ff';
      return '<div class="gf-officer-row">' +
        '<span class="gf-officer-name" style="color:' + classColor + '">' + escapeHtml(o.name) + '</span>' +
        '<span>' + escapeHtml(o.rank || 'Oficial') + '</span>' +
        '<span class="gf-officer-status ' + (o.online ? 'gf-officer-status--online' : 'gf-officer-status--offline') + '">' + (o.online ? 'Conectado' : 'Desconectado') + '</span>' +
        '<button type="button" class="gf-btn-copy" data-copy-whisper="' + escapeHtml(o.name) + '">Copiar /w</button>' +
      '</div>';
    }).join('');

    document.getElementById('gf-modal-body').innerHTML =
      '<div>' +
        '<div class="gf-card-top">' + crestSvg(guild) +
          '<div class="gf-card-head">' +
            '<span class="gf-card-faction ' + (guild.faction === 'horde' ? 'gf-card-faction--horde' : 'gf-card-faction--alliance') + '">' + factionLabel + '</span>' +
            '<p class="gf-card-progress">' + escapeHtml(guild.progress || '') + '</p>' +
            '<p class="gf-card-req">Nivel mínimo ' + (guild.min_level || 80) + (guild.min_gs ? ' · GS ' + guild.min_gs : '') + '</p>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div><h4 class="gf-modal-section-title">Sobre la hermandad</h4><p class="gf-modal-desc">' + escapeHtml(guild.description || '') + '</p></div>' +
      (guild.rules ? '<div><h4 class="gf-modal-section-title">Normas</h4><p class="gf-modal-rules">' + escapeHtml(guild.rules) + '</p></div>' : '') +
      '<div><h4 class="gf-modal-section-title">Progreso</h4><table class="gf-table"><tbody>' +
        (guild.progress_details || []).map(function (p) {
          return '<tr><td>' + escapeHtml(p.raid) + '</td><td>' + escapeHtml(p.score) + '</td></tr>';
        }).join('') +
      '</tbody></table></div>' +
      '<div><h4 class="gf-modal-section-title">Horario de Raid (' + escapeHtml(guild.timezone_note || 'Horario del servidor') + ')</h4>' +
        '<table class="gf-table"><tbody>' + raidRows + '</tbody></table></div>' +
      '<div><h4 class="gf-modal-section-title">Vacantes por rol</h4><div class="gf-vacancies">' + vacanciesHtml + '</div></div>' +
      '<div><h4 class="gf-modal-section-title">Oficiales de reclutamiento</h4><div class="gf-officer-list">' + officersHtml + '</div></div>';

    modalEl.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    if (!modalEl || !modalEl.classList.contains('is-open')) return;
    modalEl.classList.remove('is-open');
    document.body.style.overflow = '';
    modalGuild = null;
  }

  /* ===== Portapapeles ===== */

  function trackEvent(action, label) {
    try {
      if (typeof window.gtag === 'function') window.gtag('event', action, { event_category: 'guild_finder', event_label: label || '' });
    } catch (e) { /* sin op */ }
  }

  function copyWhisper(name) {
    var command = '/w ' + name + ' ¡Hola! Vi vuestra hermandad en el buscador web y me gustaría unirme.';
    trackEvent('copy_whisper', name);
    function done() { showToast('Susurro copiado: pégalo en el chat del juego.'); }

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(command).then(done).catch(function () { fallbackCopy(command); done(); });
    } else {
      fallbackCopy(command);
      done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* sin op */ }
    document.body.removeChild(ta);
  }

  /* ===== Eventos ===== */

  function bindEvents() {
    if (searchEl) {
      searchEl.addEventListener('input', function () {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(function () {
          state.q = searchEl.value.trim();
          applyFilters();
        }, 250);
      });
    }

    if (factionEl) factionEl.addEventListener('change', function () { state.faction = factionEl.value; applyFilters(); });
    if (scheduleEl) scheduleEl.addEventListener('change', function () { state.schedule = scheduleEl.value; applyFilters(); });
    if (roleEl) roleEl.addEventListener('change', function () { state.role = roleEl.value; applyFilters(); });
    if (classEl) classEl.addEventListener('change', function () { state.class = classEl.value; applyFilters(); });
    if (sortEl) sortEl.addEventListener('change', function () { state.sort = sortEl.value; applyFilters(); });
    if (officersToggleEl) officersToggleEl.addEventListener('change', function () { state.officersOnline = officersToggleEl.checked; applyFilters(); });

    if (chipsEl) {
      chipsEl.addEventListener('click', function (event) {
        var chip = event.target.closest('.gf-chip');
        if (!chip) return;
        var value = chip.dataset.focus;
        var index = state.focus.indexOf(value);
        if (index === -1) state.focus.push(value); else state.focus.splice(index, 1);
        chip.classList.toggle('is-active', index === -1);
        applyFilters();
      });
    }

    if (clearEl) {
      clearEl.addEventListener('click', function () {
        state = { q: '', faction: '', focus: [], schedule: '', role: '', class: '', officersOnline: false, sort: 'officers' };
        syncControlsFromState();
        applyFilters();
      });
    }

    /* Delegación global para tooltip, copiar /w y abrir modal. */
    document.addEventListener('mouseover', function (event) {
      var target = event.target.closest('.gf-wrapper [data-tooltip-title], .gf-wrapper .gf-class-cell.is-recruiting, .gf-wrapper .gf-btn-copy');
      if (target) showTooltip(target, event);
    });
    document.addEventListener('mouseout', function (event) {
      if (event.target.closest && event.target.closest('.gf-wrapper')) hideTooltip();
    });

    root.addEventListener('click', function (event) {
      var copyBtn = event.target.closest('[data-copy-whisper]');
      if (copyBtn) { copyWhisper(copyBtn.getAttribute('data-copy-whisper')); return; }

      var openBtn = event.target.closest('[data-open-guild]');
      if (openBtn) {
        var id = openBtn.getAttribute('data-open-guild');
        for (var i = 0; i < guilds.length; i++) {
          if (String(guilds[i].id) === id) {
            trackEvent('view_guild_detail', guilds[i].name);
            openModal(guilds[i]);
            return;
          }
        }
      }
    });

    if (modalEl) {
      modalEl.addEventListener('click', function (event) {
        if (event.target === modalEl || event.target.closest('.gf-modal-close')) closeModal();
      });
    }

    document.getElementById('gf-modal-apply').addEventListener('click', function () {
      trackEvent('apply_request', modalGuild ? modalGuild.name : '');
      showToast('La solicitud directa llegará con la Fase 2. De momento usa «Copiar /w» con un oficial.');
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeModal();
    });

    /* Los pestañas deshabilitadas también explican su estado en tooltip. */
    document.querySelectorAll('.gf-tab:disabled').forEach(function (tab) {
      tab.removeAttribute('disabled');
      tab.setAttribute('aria-disabled', 'true');
      tab.addEventListener('click', function () {
        showToast('«' + tab.textContent.trim() + '» estará disponible en una fase próxima.');
      });
    });
  }

  /* ===== Población de selects dinámicos ===== */

  function populateSelects() {
    if (classEl) {
      classEl.innerHTML = '<option value="">Todas las clases</option>' +
        Object.keys(CLASSES).map(function (key) {
          return '<option value="' + key + '">' + escapeHtml(CLASSES[key].label) + '</option>';
        }).join('');
    }
  }

  /* ===== Arranque ===== */

  readFiltersFromUrl();
  syncControlsFromState();
  populateSelects();
  bindEvents();
  loadGuilds();
})();
