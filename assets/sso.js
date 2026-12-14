(function () {
  'use strict';

  var SSO_COOKIE = 'cl_sso_token';
  // La API de sesion vive en accounts.corelegacy.gg (apis.corelegacy.gg devuelve 404)
  var API_URL = 'https://accounts.corelegacy.gg/api.php';
  var ACCOUNTS_URL = 'https://accounts.corelegacy.gg';
  var SESSION_CACHE_KEY = 'cl_sso_session';
  var CACHE_TTL_MS = 5 * 60 * 1000;
  var TOKEN_RE = /^[0-9a-f]{64}$/;

  function readToken() {
    try {
      var cookies = document.cookie ? document.cookie.split(';') : [];
      for (var i = 0; i < cookies.length; i++) {
        var parts = cookies[i].trim();
        var eq = parts.indexOf('=');
        if (eq === -1) continue;
        if (parts.slice(0, eq).trim() !== SSO_COOKIE) continue;
        var value = decodeURIComponent(parts.slice(eq + 1).trim());
        return TOKEN_RE.test(value) ? value : null;
      }
    } catch (e) { /* cookie bloqueada: tratar como sin token */ }
    return null;
  }

  function readCache(token) {
    try {
      var raw = sessionStorage.getItem(SESSION_CACHE_KEY);
      if (!raw) return null;
      var cached = JSON.parse(raw);
      if (!cached || cached.token !== token) return null;
      if (!cached.ts || Date.now() - cached.ts > CACHE_TTL_MS) return null;
      if (!cached.ok || !cached.data || !cached.data.username) return null;
      return cached;
    } catch (e) { return null; }
  }

  function writeCache(token, data) {
    try {
      sessionStorage.setItem(SESSION_CACHE_KEY, JSON.stringify({ token: token, ts: Date.now(), ok: true, data: data }));
    } catch (e) { /* storage no disponible: la validación en memoria sigue funcionando */ }
  }

  function clearCache() {
    try { sessionStorage.removeItem(SESSION_CACHE_KEY); } catch (e) { /* noop */ }
  }

  function validateSession(token) {
    var cached = readCache(token);
    if (cached) return Promise.resolve({ ok: true, data: cached.data, fromCache: true });
    var headers = { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' };
    return fetch(API_URL + '?function=validate-session', {
      method: 'POST',
      headers: headers,
      body: '{}',
      credentials: 'omit',
      mode: 'cors'
    }).then(function (res) {
      if (!res.ok) return { ok: false, status: res.status };
      return res.json().then(function (json) {
        var data = json && json.data;
        if (!data || !data.username) return { ok: false, status: res.status };
        // La validacion no incluye el apodo; pedirlo por separado y fallar en silencio
        return fetch(API_URL + '?function=get-account-data', {
          method: 'POST',
          headers: headers,
          body: '{}',
          credentials: 'omit',
          mode: 'cors'
        }).then(function (res2) {
          if (res2 && res2.ok) {
            return res2.json().then(function (json2) {
              var d2 = json2 && json2.data;
              if (d2 && d2.nickname) data.nickname = d2.nickname;
              return { ok: true, data: data };
            }).catch(function () { return { ok: true, data: data }; });
          }
          return { ok: true, data: data };
        }).catch(function () { return { ok: true, data: data }; });
      });
    }).catch(function () {
      return { ok: false, status: 0, networkError: true };
    });
  }

  function logout(token) {
    clearCache();
    return fetch(API_URL + '?function=logout', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: '{}',
      credentials: 'omit',
      mode: 'cors'
    }).catch(function () { /* la limpieza local se aplica igual */ });
  }

  function loginUrl() {
    return ACCOUNTS_URL + '/?return_to=' + encodeURIComponent(window.location.href);
  }

  window.CoreSSO = {
    readToken: readToken,
    validateSession: validateSession,
    logout: logout,
    loginUrl: loginUrl,
    clearCache: clearCache
  };

  function svgUser(size) {
    return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
  }

  var menuHtml =
    '<div class="nav-dropdown" id="ssoDropdown">' +
      '<button type="button" class="nav-link nav-dropdown-toggle" id="ssoToggle" aria-haspopup="true" aria-expanded="false" aria-label="Cuenta de usuario">' +
        '<span id="ssoIcon">' + svgUser(18) + '</span>' +
      '</button>' +
      '<div class="nav-dropdown-panel" id="ssoPanel">' +
        '<div id="ssoPanelName" style="display:none;padding:0.55rem 1rem 0.4rem;font-family:\'Cinzel\',Georgia,serif;font-size:0.8rem;font-weight:700;letter-spacing:0.06em;color:var(--gold-bright,#f0c850);border-bottom:1px solid rgba(212,168,67,0.25);margin-bottom:0.35rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:14rem;"></div>' +
        '<a class="nav-dropdown-item" id="ssoPanelAccount" href="' + ACCOUNTS_URL + '/resumen" target="_blank" rel="noopener noreferrer">Gestión de cuentas</a>' +
        '<a class="nav-dropdown-item" id="ssoPanelShop" href="' + ACCOUNTS_URL + '/compra-de-creditos" target="_blank" rel="noopener noreferrer">Tienda</a>' +
        '<a class="nav-dropdown-item" id="ssoPanelLogin" style="display:none;">Iniciar sesión</a>' +
        '<a class="nav-dropdown-item" id="ssoPanelLogout" style="display:none;">Cerrar sesión</a>' +
      '</div>' +
    '</div>';

  var mobileHtml =
    '<button type="button" class="nav-link block nav-mobile-dropdown-toggle" id="ssoMobileToggle" aria-expanded="false" style="display:none;color:var(--gold-bright,#f0c850);font-family:\'Cinzel\',Georgia,serif;font-size:0.8rem;font-weight:700;letter-spacing:0.06em;text-align:left;">' +
      '<span id="ssoMobileName"></span>' +
      '<span class="nav-dropdown-arrow" aria-hidden="true">&#9662;</span>' +
    '</button>' +
    '<div class="nav-mobile-dropdown-panel" id="ssoMobilePanel">' +
      '<a class="nav-link block" id="ssoMobileAccount" href="' + ACCOUNTS_URL + '/resumen" target="_blank" rel="noopener noreferrer" style="display:none;">Gestión de cuentas</a>' +
      '<a class="nav-link block" id="ssoMobileShop" href="' + ACCOUNTS_URL + '/compra-de-creditos" target="_blank" rel="noopener noreferrer" style="display:none;">Tienda</a>' +
      '<a class="nav-link block" id="ssoMobileLogout" style="display:none;">Cerrar sesión</a>' +
    '</div>' +
    '<a class="nav-link block" id="ssoMobileLogin" style="display:none;">Iniciar sesión</a>';

  function insertSlots() {
    var desktopAnchor = document.querySelector('#navMenu a[href="https://armeria.corelegacy.gg"]');
    if (desktopAnchor && !document.getElementById('ssoDropdown')) {
      desktopAnchor.insertAdjacentHTML('afterend', menuHtml);
    }
    var mobileNav = document.getElementById('mobileNav');
    if (mobileNav && !document.getElementById('ssoMobileToggle')) {
      mobileNav.insertAdjacentHTML('beforeend', mobileHtml);
    }
  }

  function setMenuMode(authed) {
    var drop = document.getElementById('ssoDropdown');
    var panelName = document.getElementById('ssoPanelName');
    var panelAccount = document.getElementById('ssoPanelAccount');
    var panelShop = document.getElementById('ssoPanelShop');
    var panelLogin = document.getElementById('ssoPanelLogin');
    var panelLogout = document.getElementById('ssoPanelLogout');
    if (!drop) return;
    if (authed) {
      if (panelName) { panelName.style.display = 'block'; panelName.textContent = window.__clSsoUsername || 'Cuenta'; }
      if (panelAccount) panelAccount.style.display = '';
      if (panelShop) panelShop.style.display = '';
      if (panelLogin) panelLogin.style.display = 'none';
      if (panelLogout) panelLogout.style.display = '';
    } else {
      if (panelName) panelName.style.display = 'none';
      if (panelAccount) panelAccount.style.display = 'none';
      if (panelShop) panelShop.style.display = 'none';
      if (panelLogin) panelLogin.style.display = '';
      if (panelLogout) panelLogout.style.display = 'none';
    }
  }

  function setMobileMode(authed) {
    var toggle = document.getElementById('ssoMobileToggle');
    var login = document.getElementById('ssoMobileLogin');
    var account = document.getElementById('ssoMobileAccount');
    var shop = document.getElementById('ssoMobileShop');
    var logoutLink = document.getElementById('ssoMobileLogout');
    if (toggle) { toggle.style.display = authed ? 'flex' : 'none'; toggle.style.alignItems = 'center'; toggle.style.justifyContent = 'space-between'; toggle.style.width = '100%';
      var nameSpan = document.getElementById('ssoMobileName');
      if (nameSpan) nameSpan.textContent = window.__clSsoUsername || 'Cuenta';
    }
    if (login) login.style.display = authed ? 'none' : '';
    if (account) account.style.display = authed ? '' : 'none';
    if (shop) shop.style.display = authed ? '' : 'none';
    if (logoutLink) logoutLink.style.display = authed ? '' : 'none';
  }

  function applyAuthed(data) {
    var nickname = (data && (data.nickname || data.display_name)) || (data && data.username) || 'Cuenta';
    window.__clSsoUsername = nickname;
    setMenuMode(true);
    setMobileMode(true);
    document.dispatchEvent(new CustomEvent('cl:sso-authenticated', { detail: { username: data && data.username, nickname: nickname } }));
  }

  function applyAnonymous() {
    setMenuMode(false);
    setMobileMode(false);
  }

  function bindInteractions() {
    var toggle = document.getElementById('ssoToggle');
    var panel = document.getElementById('ssoPanel');
    var drop = document.getElementById('ssoDropdown');
    if (toggle && panel && drop && !toggle.__ssoBound) {
      toggle.__ssoBound = true;
      toggle.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = drop.classList.toggle('open');
        toggle.setAttribute('aria-expanded', String(open));
        document.querySelectorAll('.nav-dropdown').forEach(function (other) {
          if (other !== drop) {
            other.classList.remove('open');
            var t = other.querySelector('.nav-dropdown-toggle');
            if (t) t.setAttribute('aria-expanded', 'false');
          }
        });
      });
      document.addEventListener('click', function (e) {
        if (!drop.contains(e.target)) {
          drop.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
          drop.classList.remove('open');
          toggle.setAttribute('aria-expanded', 'false');
        }
      });
    }
    var mobileToggle = document.getElementById('ssoMobileToggle');
    var mobilePanel = document.getElementById('ssoMobilePanel');
    if (mobileToggle && mobilePanel && !mobileToggle.__ssoBound) {
      mobileToggle.__ssoBound = true;
      mobileToggle.addEventListener('click', function () {
        var open = mobilePanel.style.display === 'block';
        mobilePanel.style.display = open ? 'none' : 'block';
        mobileToggle.setAttribute('aria-expanded', String(!open));
        mobileToggle.classList.toggle('open', !open);
      });
    }
    var loginLink = document.getElementById('ssoPanelLogin');
    if (loginLink && !loginLink.__ssoBound) {
      loginLink.__ssoBound = true;
      loginLink.addEventListener('click', function () { window.location.href = loginUrl(); });
    }
    var mobileLogin = document.getElementById('ssoMobileLogin');
    if (mobileLogin && !mobileLogin.__ssoBound) {
      mobileLogin.__ssoBound = true;
      mobileLogin.addEventListener('click', function () { window.location.href = loginUrl(); });
    }
    var logoutLink = document.getElementById('ssoPanelLogout');
    if (logoutLink && !logoutLink.__ssoBound) {
      logoutLink.__ssoBound = true;
      logoutLink.addEventListener('click', function () {
        clearCache();
        var token = readToken();
        var here = window.location.href;
        var finish = function () { window.location.href = here; if (window.location.href === here) window.location.reload(); };
        if (token) { logout(token).then(finish); } else { finish(); }
      });
    }
    var mobileLogout = document.getElementById('ssoMobileLogout');
    if (mobileLogout && !mobileLogout.__ssoBound) {
      mobileLogout.__ssoBound = true;
      mobileLogout.addEventListener('click', function () {
        var l = document.getElementById('ssoPanelLogout');
        if (l) l.click();
      });
    }
  }

  function init() {
    insertSlots();
    bindInteractions();
    var token = readToken();
    if (!token) { applyAnonymous(); return; }
    validateSession(token).then(function (result) {
      if (result.ok) { applyAuthed(result.data); }
      else { clearCache(); applyAnonymous(); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
