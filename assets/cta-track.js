// Seguimiento GA de clics en los botones principales (CTA).
// Delegación global: funciona en todas las páginas sin modificar el HTML.
(function () {
  'use strict';

  function track(action, label) {
    try {
      if (typeof window.gtag === 'function') {
        window.gtag('event', action, { event_category: 'cta', event_label: label, transport_type: 'beacon' });
      }
    } catch (e) { /* sin op */ }
  }

  function classify(link) {
    var href = link.getAttribute('href') || '';
    var text = (link.textContent || '').trim().toLowerCase();

    if (href.indexOf('accounts.corelegacy.gg/compra-de-creditos') !== -1 || href.indexOf('/donaciones') !== -1) {
      return { action: 'donaciones_click', label: text || link.className || 'creditos' };
    }
    if (href.indexOf('crear-cuenta') !== -1) {
      return { action: 'crear_cuenta_click', label: text || 'crear cuenta' };
    }
    if (href.indexOf('discord.gg') !== -1 || href.indexOf('/discord') !== -1) {
      return { action: 'discord_click', label: text || 'discord' };
    }
    if (href.indexOf('armeria.corelegacy.gg') !== -1) {
      return { action: 'armeria_click', label: text || 'armeria' };
    }
    return null;
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[href]');
    if (!link) return;
    var ev = classify(link);
    if (ev) track(ev.action, ev.label);
  }, { passive: true });
})();
