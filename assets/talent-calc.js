(function () {
  'use strict';

  if (!window.TALENT_DATA || !Array.isArray(window.TALENT_DATA.classes) || window.TALENT_DATA.classes.length === 0) {
    return;
  }

  var MAX_POINTS = 71;
  var CELL = 36;
  var GAP = 14;
  var STRIDE = CELL + GAP;
  var COLS = 4;
  var ROWS = 11;
  var API_URL = '/api/analizar-build.php';
  var STORAGE_KEY = 'corelegacy.talentBuilds.v1';
  var MAX_SAVED = 40;
  var ANALYSIS_TIMEOUT = 45000;
  var GRID_W = COLS * CELL + (COLS - 1) * GAP;
  var GRID_H = ROWS * CELL + (ROWS - 1) * GAP;

  var classes = window.TALENT_DATA.classes;
  var state = { classId: classes[0].id, points: {}, title: '', goal: 'general', removeMode: false };

  function $(id) { return document.getElementById(id); }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch];
    });
  }

  function currentClass() {
    return classes.find(function (c) { return c.id === state.classId; }) || classes[0];
  }

  function keyFor(classId, treeIndex, talentIndex) {
    return classId + '-' + treeIndex + '-' + talentIndex;
  }

  function key(treeIndex, talentIndex) {
    return keyFor(state.classId, treeIndex, talentIndex);
  }

  function rankOf(treeIndex, talentIndex) {
    return state.points[key(treeIndex, talentIndex)] || 0;
  }

  function pointsInTree(treeIndex) {
    var tree = currentClass().trees[treeIndex];
    if (!tree) return 0;
    return tree.talents.reduce(function (total, talent, idx) {
      return total + (state.points[key(treeIndex, idx)] || 0);
    }, 0);
  }

  function totalPoints() {
    return Object.keys(state.points).reduce(function (total, k) {
      return total + (state.points[k] > 0 ? state.points[k] : 0);
    }, 0);
  }

  function pointsLeft() {
    return MAX_POINTS - totalPoints();
  }

  function canAdd(treeIndex, talentIndex) {
    var tree = currentClass().trees[treeIndex];
    if (!tree) return false;
    var talent = tree.talents[talentIndex];
    if (!talent) return false;
    if (rankOf(treeIndex, talentIndex) >= talent.maxRank) return false;
    if (totalPoints() >= MAX_POINTS) return false;
    if (pointsInTree(treeIndex) < talent.row * 5) return false;
    if (talent.requires !== undefined) {
      var reqTalent = tree.talents[talent.requires];
      if (!reqTalent || rankOf(treeIndex, talent.requires) < talent.requiresRank) return false;
    }
    return true;
  }

  function canRemove(treeIndex, talentIndex) {
    var tree = currentClass().trees[treeIndex];
    if (!tree) return false;
    var current = rankOf(treeIndex, talentIndex);
    if (current <= 0) return false;
    for (var i = 0; i < tree.talents.length; i++) {
      if (i === talentIndex) continue;
      var t = tree.talents[i];
      if (t.requires === talentIndex && rankOf(treeIndex, i) > 0 && current <= t.requiresRank) return false;
    }
    var after = {};
    tree.talents.forEach(function (t, idx) {
      var value = idx === talentIndex ? current - 1 : rankOf(treeIndex, idx);
      if (value > 0) after[idx] = value;
    });
    var blocked = Object.keys(after).some(function (idx) {
      var t = tree.talents[idx];
      var lower = 0;
      tree.talents.forEach(function (other, oi) {
        if (other.row < t.row) lower += after[oi] || 0;
      });
      return lower < t.row * 5;
    });
    return !blocked;
  }

  function addPoint(treeIndex, talentIndex) {
    if (!canAdd(treeIndex, talentIndex)) return false;
    var k = key(treeIndex, talentIndex);
    state.points[k] = rankOf(treeIndex, talentIndex) + 1;
    render();
    return true;
  }

  function removePoint(treeIndex, talentIndex) {
    if (!canRemove(treeIndex, talentIndex)) return false;
    var k = key(treeIndex, talentIndex);
    var value = rankOf(treeIndex, talentIndex) - 1;
    if (value > 0) state.points[k] = value;
    else delete state.points[k];
    render();
    return true;
  }

  function sanitizePoints(raw, classId) {
    var cls = classes.find(function (c) { return c.id === classId; });
    var clean = {};
    if (!cls || !raw || typeof raw !== 'object') return clean;
    var prefix = classId + '-';
    Object.keys(raw).forEach(function (k) {
      if (k.indexOf(prefix) !== 0) return;
      var parts = k.slice(prefix.length).split('-');
      if (parts.length !== 2) return;
      var treeIndex = Number(parts[0]);
      var talentIndex = Number(parts[1]);
      if (!Number.isInteger(treeIndex) || !Number.isInteger(talentIndex)) return;
      var tree = cls.trees[treeIndex];
      if (!tree) return;
      var talent = tree.talents[talentIndex];
      if (!talent) return;
      var value = raw[k];
      if (typeof value !== 'number' || !isFinite(value)) return;
      value = Math.floor(value);
      if (value <= 0) return;
      if (value > talent.maxRank) value = talent.maxRank;
      clean[kFor(treeIndex, talentIndex)] = value;
    });

    function kFor(treeIndex, talentIndex) { return keyFor(classId, treeIndex, talentIndex); }

    var order = [];
    cls.trees.forEach(function (tree, treeIndex) {
      tree.talents.forEach(function (talent, talentIndex) {
        order.push({ treeIndex: treeIndex, talentIndex: talentIndex, talent: talent });
      });
    });
    order.sort(function (a, b) {
      return a.talent.row - b.talent.row || a.talent.col - b.talent.col;
    });

    var changed = true;
    var guard = 0;
    while (changed && guard < 10) {
      changed = false;
      guard++;
      var total = 0;
      Object.keys(clean).forEach(function (k) { total += clean[k]; });
      if (total > MAX_POINTS) {
        for (var i = order.length - 1; i >= 0 && total > MAX_POINTS; i--) {
          var kHigh = kFor(order[i].treeIndex, order[i].talentIndex);
          if (clean[kHigh]) {
            var take = Math.min(clean[kHigh], total - MAX_POINTS);
            clean[kHigh] -= take;
            total -= take;
            if (clean[kHigh] <= 0) delete clean[kHigh];
            changed = true;
          }
        }
      }
      order.forEach(function (item) {
        var k = kFor(item.treeIndex, item.talentIndex);
        if (!clean[k]) return;
        var talent = item.talent;
        var lower = 0;
        cls.trees[item.treeIndex].talents.forEach(function (other, oi) {
          if (other.row < talent.row) lower += clean[kFor(item.treeIndex, oi)] || 0;
        });
        if (lower < talent.row * 5) {
          delete clean[k];
          changed = true;
          return;
        }
        if (talent.requires !== undefined) {
          var reqTalent = cls.trees[item.treeIndex].talents[talent.requires];
          var reqRank = clean[kFor(item.treeIndex, talent.requires)] || 0;
          if (!reqTalent || reqRank < talent.requiresRank) {
            delete clean[k];
            changed = true;
          }
        }
      });
    }
    return clean;
  }

  function encodeBuild() {
    var clean = {};
    Object.keys(state.points).forEach(function (k) {
      if (state.points[k] > 0) clean[k] = state.points[k];
    });
    var payload = { v: 2, c: state.classId, p: clean, t: state.title || '' };
    return btoa(unescape(encodeURIComponent(JSON.stringify(payload)))).replace(/=+$/, '');
  }

  function decodeBuild(value) {
    if (typeof value !== 'string' || value === '') return false;
    var padded = value.replace(/-/g, '+').replace(/_/g, '/');
    while (padded.length % 4 !== 0) padded += '=';
    try {
      var parsed = JSON.parse(decodeURIComponent(escape(atob(padded))));
      if (!parsed || parsed.v !== 2 || !classes.some(function (c) { return c.id === parsed.c; })) return false;
      state.classId = parsed.c;
      state.points = sanitizePoints(parsed.p, parsed.c);
      state.title = typeof parsed.t === 'string' ? parsed.t.slice(0, 60) : '';
      return true;
    } catch (e) {
      return false;
    }
  }

  function buildUrl() {
    var base = window.location.origin + window.location.pathname;
    if (totalPoints() === 0) return base;
    return base + '#build=' + encodeBuild();
  }

  function syncHash() {
    if (window.history && typeof window.history.replaceState === 'function') {
      window.history.replaceState(null, '', buildUrl());
    }
  }

  function updateShareUrl() {
    var el = $('shareUrl');
    if (el) el.textContent = buildUrl();
  }

  function legacyCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    document.body.removeChild(textarea);
    return ok;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopy(text);
      });
    }
    return Promise.resolve(legacyCopy(text));
  }

  function showToast(message) {
    var toast = $('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('visible');
    window.clearTimeout(showToast.timer);
    showToast.timer = window.setTimeout(function () {
      toast.classList.remove('visible');
    }, 2400);
  }

  function readSaved() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.filter(function (e) { return e && typeof e.code === 'string'; }) : [];
    } catch (e) {
      return [];
    }
  }

  function writeSaved(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) { /* almacenamiento no disponible */ }
  }

  function saveCurrentBuild() {
    if (totalPoints() === 0) {
      showToast('La build está vacía: asigna talentos antes de guardar');
      return false;
    }
    var entry = {
      code: encodeBuild(),
      name: state.title || currentClass().name + ' · build',
      classId: state.classId,
      className: currentClass().name,
      total: totalPoints(),
      ts: Date.now(),
    };
    var list = readSaved();
    var existing = -1;
    for (var i = 0; i < list.length; i++) {
      if (list[i].code === entry.code) { existing = i; break; }
    }
    if (existing >= 0) list.splice(existing, 1);
    list.unshift(entry);
    if (list.length > MAX_SAVED) list.length = MAX_SAVED;
    writeSaved(list);
    renderSaved();
    showToast('Build guardada');
    return true;
  }

  function loadSaved(code) {
    var list = readSaved();
    var entry = null;
    for (var i = 0; i < list.length; i++) {
      if (list[i].code === code) { entry = list[i]; break; }
    }
    if (!entry) return false;
    if (!decodeBuild(entry.code)) return false;
    state.title = entry.name;
    render();
    syncHash();
    showToast('Build cargada');
    return true;
  }

  function deleteSaved(code) {
    var list = readSaved().filter(function (entry) { return entry.code !== code; });
    writeSaved(list);
    renderSaved();
    showToast('Build eliminada');
    return true;
  }

  function renderSaved() {
    var listEl = $('savedList');
    var emptyEl = $('savedEmpty');
    if (!listEl) return;
    var list = readSaved();
    listEl.innerHTML = list.map(function (entry) {
      var cls = classes.find(function (c) { return c.id === entry.classId; }) || classes[0];
      var code = encodeURIComponent(entry.code);
      return '<div class="saved-item" data-code="' + code + '">'
        + '<img class="saved-icon" src="/assets/icons/large/' + escapeHtml(cls.icon) + '" alt="' + escapeHtml(entry.className) + '" />'
        + '<span class="saved-name">' + escapeHtml(entry.name) + '</span>'
        + '<span class="saved-points">' + entry.total + ' / ' + MAX_POINTS + '</span>'
        + '<button class="btn saved-load" type="button" data-load="' + code + '">Cargar</button>'
        + '<button class="btn saved-del" type="button" data-del="' + code + '">Eliminar</button>'
        + '</div>';
    }).join('');
    if (emptyEl) emptyEl.hidden = list.length > 0;
  }

  function selectClass(id) {
    if (!classes.some(function (c) { return c.id === id; })) return;
    state.classId = id;
    state.points = {};
    state.title = '';
    var nameInput = $('buildName');
    if (nameInput) nameInput.value = '';
    render();
    syncHash();
  }

  function reset() {
    state.points = {};
    state.title = '';
    var nameInput = $('buildName');
    if (nameInput) nameInput.value = '';
    render();
    syncHash();
    showToast('Talentos reiniciados');
  }

  function buildForAnalysis() {
    var cls = currentClass();
    var talents = [];
    cls.trees.forEach(function (tree, treeIndex) {
      tree.talents.forEach(function (talent, talentIndex) {
        var rank = rankOf(treeIndex, talentIndex);
        if (rank > 0) {
          talents.push({ tree: tree.name, name: talent.name, rank: rank, maxRank: talent.maxRank });
        }
      });
    });
    var distribution = cls.trees.map(function (tree, treeIndex) {
      return { tree: tree.name, points: pointsInTree(treeIndex) };
    });
    return {
      class: cls.name,
      classId: state.classId,
      goal: state.goal,
      total: totalPoints(),
      distribution: distribution,
      talents: talents,
    };
  }

  function cellCenterX(col) { return col * STRIDE + CELL / 2; }
  function cellCenterY(row) { return row * STRIDE + CELL / 2; }

  function buildArrow(fromRow, fromCol, toRow, toCol, met) {
    var dRow = toRow - fromRow;
    var dCol = toCol - fromCol;
    var x1, y1, x2, y2;
    if (dCol === 0) {
      x1 = x2 = cellCenterX(fromCol);
      y1 = cellCenterY(fromRow) + CELL / 2;
      y2 = cellCenterY(toRow) - CELL / 2;
    } else if (dRow === 0) {
      y1 = y2 = cellCenterY(fromRow);
      x1 = cellCenterX(fromCol) + CELL / 2;
      x2 = cellCenterX(toCol) - CELL / 2;
      if (dCol < 0) { var swap = x1; x1 = x2; x2 = swap; }
    } else {
      x1 = cellCenterX(fromCol);
      y1 = cellCenterY(fromRow) + CELL / 2;
      x2 = cellCenterX(toCol);
      y2 = cellCenterY(toRow) - CELL / 2;
    }
    var cls = met ? 'met' : '';
    var mx = (x1 + x2) / 2;
    var my = (y1 + y2) / 2;
    var angle = Math.atan2(y2 - y1, x2 - x1);
    return '<line class="arrow-line ' + cls + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" />' + arrowHead(mx, my, angle, cls);
  }

  function arrowHead(x, y, angle, cls) {
    var size = 5;
    var x1 = x - size * Math.cos(angle - 0.4);
    var y1 = y - size * Math.sin(angle - 0.4);
    var x2 = x - size * Math.cos(angle + 0.4);
    var y2 = y - size * Math.sin(angle + 0.4);
    return '<polygon class="arrow-head ' + cls + '" points="' + x + ',' + y + ' ' + x1 + ',' + y1 + ' ' + x2 + ',' + y2 + '" />';
  }

  function renderClasses() {
    var classList = $('classList');
    if (!classList) return;
    classList.innerHTML = classes.map(function (c) {
      return '<button class="class-button ' + (c.id === state.classId ? 'active' : '') + '" type="button" data-class="' + escapeHtml(c.id) + '">'
        + '<img class="class-icon" src="/assets/icons/large/' + escapeHtml(c.icon) + '" alt="' + escapeHtml(c.name) + '" />'
        + '<span class="class-name">' + escapeHtml(c.name) + '</span>'
        + '</button>';
    }).join('');
  }

  function renderTrees() {
    var treesEl = $('trees');
    var cls = currentClass();
    var titleEl = $('buildTitle');
    var metaEl = $('buildMeta');
    var pointsEl = $('pointsNumber');
    if (titleEl) titleEl.textContent = state.title || cls.name + ' · Nueva combinación';
    if (metaEl) metaEl.textContent = cls.name + ' · Nivel 80 · WotLK 3.3.5a';
    if (pointsEl) {
      pointsEl.textContent = totalPoints() + ' / ' + MAX_POINTS;
      pointsEl.classList.toggle('is-full', totalPoints() >= MAX_POINTS);
    }
    if (!treesEl) return;
    treesEl.innerHTML = cls.trees.map(function (tree, treeIndex) {
      var spent = pointsInTree(treeIndex);
      var cells = [];
      var arrows = [];
      for (var row = 0; row < ROWS; row++) {
        for (var col = 0; col < COLS; col++) {
          var talentIndex = tree.talents.findIndex(function (t) { return t.row === row && t.col === col; });
          if (talentIndex === -1) {
            cells.push('<div class="talent-cell" style="left:' + (col * STRIDE) + 'px;top:' + (row * STRIDE) + 'px"><span class="talent-empty"></span></div>');
            continue;
          }
          var talent = tree.talents[talentIndex];
          var value = rankOf(treeIndex, talentIndex);
          var unlocked = spent >= talent.row * 5;
          var prereqMet = talent.requires === undefined || rankOf(treeIndex, talent.requires) >= talent.requiresRank;
          var iconCls = 'talent-icon';
          if (unlocked && prereqMet) iconCls += ' unlocked';
          if (value > 0) iconCls += ' has-points';
          if (value === talent.maxRank) iconCls += ' maxed';
          cells.push('<button class="talent-cell" type="button" style="left:' + (col * STRIDE) + 'px;top:' + (row * STRIDE) + 'px" data-tree="' + treeIndex + '" data-talent="' + talentIndex + '" aria-label="' + escapeHtml(talent.name) + ' (' + value + '/' + talent.maxRank + ')">'
            + '<img class="' + iconCls + '" src="' + talent.iconUrl + '" alt="" />'
            + '<span class="talent-bubble ' + (value === talent.maxRank ? 'maxed' : '') + ' ' + (value > 0 ? 'visible' : '') + '">' + value + '</span>'
            + '</button>');
          if (talent.requires !== undefined) {
            var reqTalent = tree.talents[talent.requires];
            var met = rankOf(treeIndex, talent.requires) >= talent.requiresRank;
            arrows.push(buildArrow(reqTalent.row, reqTalent.col, talent.row, talent.col, met));
          }
        }
      }
      return '<article class="tree" style="background-image:url(\'' + tree.background + '\')">'
        + '<header class="tree-head"><h3>' + escapeHtml(tree.name) + '</h3>'
        + '<div class="tree-count">' + spent + ' puntos</div>'
        + '<div class="tree-bar"><span style="width:' + Math.min(100, spent / MAX_POINTS * 100) + '%"></span></div></header>'
        + '<div class="tree-grid"><div class="tree-grid-inner" style="width:' + GRID_W + 'px;height:' + GRID_H + 'px">'
        + cells.join('')
        + '<svg class="arrow-layer" width="' + GRID_W + '" height="' + GRID_H + '" viewBox="0 0 ' + GRID_W + ' ' + GRID_H + '">' + arrows.join('') + '</svg>'
        + '</div></div></article>';
    }).join('');
  }

  function renderGoals() {
    if (typeof document.querySelectorAll !== 'function') return;
    document.querySelectorAll('.goal-button').forEach(function (button) {
      var active = button.getAttribute('data-goal') === state.goal;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function showTooltip(treeIndex, talentIndex, x, y) {
    var tooltip = $('tooltip');
    if (!tooltip) return;
    var cls = currentClass();
    var tree = cls.trees[treeIndex];
    if (!tree) return;
    var talent = tree.talents[talentIndex];
    if (!talent) return;
    var value = rankOf(treeIndex, talentIndex);
    var html = '<div class="tt-name">' + escapeHtml(talent.name) + '</div>'
      + '<div class="tt-rank">Rango ' + value + ' / ' + talent.maxRank + '</div>';
    var descIndex = value > 0 ? Math.min(value, talent.desc.length) - 1 : 0;
    if (talent.desc && talent.desc[descIndex]) {
      html += '<div class="tt-desc">' + escapeHtml(talent.desc[descIndex]) + '</div>';
    }
    if (talent.requires !== undefined) {
      var reqTalent = tree.talents[talent.requires];
      if (rankOf(treeIndex, talent.requires) < talent.requiresRank) {
        html += '<div class="tt-prereq">Requiere ' + talent.requiresRank + ' punto' + (talent.requiresRank > 1 ? 's' : '') + ' en ' + escapeHtml(reqTalent.name) + '</div>';
      }
    }
    if (pointsInTree(treeIndex) < talent.row * 5) {
      html += '<div class="tt-prereq">Requiere ' + (talent.row * 5) + ' puntos en ' + escapeHtml(tree.name) + '</div>';
    }
    tooltip.innerHTML = html;
    tooltip.style.left = Math.min(x + 12, window.innerWidth - 340) + 'px';
    tooltip.style.top = Math.max(8, y - 10) + 'px';
    tooltip.classList.add('visible');
  }

  function hideTooltip() {
    var tooltip = $('tooltip');
    if (tooltip) tooltip.classList.remove('visible');
  }

  function setAnalysis(message, isError) {
    var result = $('analysisResult');
    if (!result) return;
    result.hidden = false;
    result.classList.toggle('error', Boolean(isError));
    result.textContent = message;
  }

  function talentTarget(element) {
    if (!element || !element.closest) return null;
    var cell = element.closest('[data-talent]');
    if (!cell) return null;
    return {
      treeIndex: Number(cell.getAttribute('data-tree')),
      talentIndex: Number(cell.getAttribute('data-talent')),
    };
  }

  function render() {
    renderClasses();
    renderTrees();
    renderGoals();
    renderSaved();
    updateShareUrl();
    var nameInput = $('buildName');
    if (nameInput && document.activeElement !== nameInput && nameInput.value !== (state.title || '')) {
      nameInput.value = state.title || '';
    }
    var removeButton = $('removeMode');
    if (removeButton) {
      removeButton.setAttribute('aria-pressed', state.removeMode ? 'true' : 'false');
      removeButton.classList.toggle('active', state.removeMode);
    }
  }

  function bindEvents() {
    var classList = $('classList');
    if (classList) {
      classList.addEventListener('click', function (e) {
        var button = e.target.closest('[data-class]');
        if (button) selectClass(button.getAttribute('data-class'));
      });
    }

    var treesEl = $('trees');
    if (treesEl) {
      treesEl.addEventListener('click', function (e) {
        var target = talentTarget(e.target);
        if (!target) return;
        if (state.removeMode || e.shiftKey || e.altKey) removePoint(target.treeIndex, target.talentIndex);
        else addPoint(target.treeIndex, target.talentIndex);
      });
      treesEl.addEventListener('contextmenu', function (e) {
        e.preventDefault();
        var target = talentTarget(e.target);
        if (target) removePoint(target.treeIndex, target.talentIndex);
      });
      treesEl.addEventListener('mouseover', function (e) {
        var target = talentTarget(e.target);
        if (target) showTooltip(target.treeIndex, target.talentIndex, e.clientX, e.clientY);
      });
      treesEl.addEventListener('mousemove', function (e) {
        var tooltip = $('tooltip');
        if (tooltip && tooltip.classList.contains('visible')) {
          tooltip.style.left = Math.min(e.clientX + 12, window.innerWidth - 340) + 'px';
          tooltip.style.top = Math.max(8, e.clientY - 10) + 'px';
        }
      });
      treesEl.addEventListener('mouseout', function (e) {
        if (talentTarget(e.target)) hideTooltip();
      });
      treesEl.addEventListener('focusin', function (e) {
        var target = talentTarget(e.target);
        if (!target) return;
        var rect = e.target.getBoundingClientRect();
        showTooltip(target.treeIndex, target.talentIndex, rect.left, rect.bottom);
      });
      treesEl.addEventListener('focusout', function () { hideTooltip(); });
      treesEl.addEventListener('keydown', function (e) {
        if (e.key !== 'Backspace' && e.key !== 'Delete') return;
        var target = talentTarget(e.target);
        if (!target) return;
        e.preventDefault();
        removePoint(target.treeIndex, target.talentIndex);
      });
    }

    var nameInput = $('buildName');
    if (nameInput) {
      nameInput.addEventListener('input', function () {
        state.title = nameInput.value.slice(0, 60);
        render();
        syncHash();
      });
    }

    var resetButton = $('resetButton');
    if (resetButton) resetButton.addEventListener('click', reset);

    var removeModeButton = $('removeMode');
    if (removeModeButton) {
      removeModeButton.addEventListener('click', function () {
        state.removeMode = !state.removeMode;
        render();
        showToast(state.removeMode
          ? 'Modo quitar activado: haz clic en un talento para retirar un punto'
          : 'Modo quitar desactivado');
      });
    }

    var shareButton = $('shareButton');
    if (shareButton) {
      shareButton.addEventListener('click', function () {
        var url = buildUrl();
        copyText(url).then(function (copied) {
          showToast(copied === false ? 'Copia el enlace mostrado abajo' : 'Enlace copiado al portapapeles');
        });
        var status = $('shareStatus');
        if (status) status.textContent = 'Enlace listo para compartir';
      });
    }

    var saveButton = $('saveButton');
    if (saveButton) saveButton.addEventListener('click', saveCurrentBuild);

    var savedList = $('savedList');
    if (savedList) {
      savedList.addEventListener('click', function (e) {
        var load = e.target.closest('[data-load]');
        if (load) { loadSaved(load.getAttribute('data-load')); return; }
        var del = e.target.closest('[data-del]');
        if (del) { deleteSaved(del.getAttribute('data-del')); return; }
      });
    }

    var goalList = $('goalList');
    if (goalList) {
      goalList.addEventListener('click', function (e) {
        var button = e.target.closest('[data-goal]');
        if (!button) return;
        state.goal = button.getAttribute('data-goal');
        renderGoals();
      });
    }

    var analyzeButton = $('analyzeButton');
    if (analyzeButton) {
      analyzeButton.addEventListener('click', function () {
        var controller = typeof AbortController === 'function' ? new AbortController() : null;
        var timer = window.setTimeout(function () {
          if (controller) controller.abort();
        }, ANALYSIS_TIMEOUT);
        analyzeButton.disabled = true;
        analyzeButton.textContent = 'Analizando build...';
        setAnalysis('La IA está revisando tu distribución de talentos...', false);
        fetch(API_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildForAnalysis()),
          signal: controller ? controller.signal : undefined,
        }).then(function (response) {
          return response.json().then(function (data) {
            return { ok: response.ok, data: data };
          });
        }).then(function (result) {
          if (!result.ok || !result.data || typeof result.data.analysis !== 'string' || result.data.analysis === '') {
            throw new Error('invalid');
          }
          setAnalysis(result.data.analysis, false);
        }).catch(function () {
          setAnalysis('No se pudo completar el análisis ahora. Revisa la build e inténtalo de nuevo.', true);
        }).finally(function () {
          window.clearTimeout(timer);
          analyzeButton.disabled = false;
          analyzeButton.textContent = 'Analizar build con IA';
        });
      });
    }
  }

  function init() {
    var match = window.location.hash.match(/build=([^&]+)/);
    if (match) {
      try { decodeBuild(decodeURIComponent(match[1])); } catch (e) { /* hash inválido */ }
    }
    render();
    bindEvents();
  }

  init();

  window.TalentCalc = {
    MAX_POINTS: MAX_POINTS,
    state: state,
    classes: classes,
    currentClass: currentClass,
    key: key,
    rankOf: rankOf,
    pointsInTree: pointsInTree,
    totalPoints: totalPoints,
    pointsLeft: pointsLeft,
    canAdd: canAdd,
    canRemove: canRemove,
    addPoint: addPoint,
    removePoint: removePoint,
    sanitizePoints: sanitizePoints,
    selectClass: selectClass,
    reset: reset,
    saveCurrentBuild: saveCurrentBuild,
    readSaved: readSaved,
    loadSaved: loadSaved,
    deleteSaved: deleteSaved,
    renderSaved: renderSaved,
    encodeBuild: encodeBuild,
    decodeBuild: decodeBuild,
    buildForAnalysis: buildForAnalysis,
    render: render,
  };
}());
