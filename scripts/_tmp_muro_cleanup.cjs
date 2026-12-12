#!/usr/bin/env node
'use strict';
const fs = require('fs');

const file = 'comunidad.html';
let src = fs.readFileSync(file, 'utf8');
let ok = 0, fail = 0;

function cutBetween(startMarker, endMarker, replacement, label) {
  const s = src.indexOf(startMarker);
  if (s === -1) { console.log('FAIL start: ' + label); fail++; return; }
  const e = src.indexOf(endMarker, s);
  if (e === -1) { console.log('FAIL end: ' + label); fail++; return; }
  src = src.slice(0, s) + replacement + src.slice(e);
  ok++;
  console.log('ok: ' + label);
}

function replaceOnce(from, to, label) {
  if (!src.includes(from)) { console.log('FAIL notfound: ' + label); fail++; return; }
  src = src.split(from).join(to);
  ok++;
  console.log('ok: ' + label);
}

// 1. CSS del muro (desde el comentario del panel hasta el banner Armería)
cutBetween(
  '    /* ===== Muro panel (gold, like changelog) ===== */\n',
  '    /* ===== Banner horizontal: Armería ===== */',
  '',
  'CSS muro eliminado'
);

// 2. Regla responsive del grid de logros
replaceOnce('\n      .achievement-grid { grid-template-columns: 1fr !important; }', '', 'regla responsive achievement-grid');

// 3. Comentario de la columna izquierda
replaceOnce(
  '<!-- ===== Left column (70%): Muro de Primeros del Reino ===== -->',
  '<!-- ===== Left column (70%): Muro teaser + Armería ===== -->',
  'comentario columna izquierda'
);

// 4. HTML del panel del muro -> tarjeta teaser con enlace a la landing
const teaser = [
  '          <div class="hl-panel" style="width:100%; border-color:#d4a84344; box-shadow:0 0 25px rgba(212,168,67,0.08), 0 12px 40px rgba(0,0,0,0.5);">',
  '            <div class="hl-panel-header" style="background:linear-gradient(180deg, rgba(212,168,67,0.12) 0%, rgba(5,13,24,0.3) 100%); border-bottom-color:#d4a84322;">',
  '              <img src="/public/muro.png" alt="Muro de Primeros del Reino" loading="lazy" decoding="async" style="width:36px; height:36px; object-fit:cover; border-radius:8px; border:1px solid #f0c85055; box-shadow:0 0 10px rgba(240,200,80,0.2);" />',
  '              <span class="hl-panel-title" style="color:#f0c850; text-shadow:0 0 10px rgba(212,168,67,0.3);">Muro de Primeros del Reino</span>',
  '            </div>',
  '            <div class="hl-panel-body">',
  '              <p style="font-family:\'Cinzel\',Georgia,serif; font-size:0.9rem; line-height:1.8; color:#d4c080; margin-bottom:1rem;">',
  '                ¿Quién será el primero en llegar al nivel 80, derrotar a un jefe de banda o dominar una profesión? La carrera ya ha empezado: consulta qué logros tienen dueño, cuáles siguen libres y prepara tu propia hazaña en la nueva página de <strong style="color:#f0c850;">Primeros del Reino</strong>.',
  '              </p>',
  '              <a href="/primeros-del-reino"',
  '                 style="display:inline-flex; align-items:center; gap:0.5rem; padding:0.7rem 1.75rem;',
  '                        font-family:\'Cinzel Decorative\',\'Cinzel\',Georgia,serif; font-size:0.85rem; font-weight:700; letter-spacing:0.06em;',
  '                        color:#1a1208; background:linear-gradient(135deg,#f0c850 0%,#d4a843 50%,#b8861e 100%);',
  '                        border:1px solid #f0c85088; border-radius:10px; text-decoration:none; cursor:pointer;',
  '                        box-shadow:0 0 20px rgba(212,168,67,0.3), 0 4px 16px rgba(0,0,0,0.3); transition:all 0.3s ease;"',
  '                 onmouseover="this.style.boxShadow=\'0 0 32px rgba(212,168,67,0.5), 0 6px 20px rgba(0,0,0,0.4)\'; this.style.transform=\'translateY(-2px)\';"',
  '                 onmouseout="this.style.boxShadow=\'0 0 20px rgba(212,168,67,0.3), 0 4px 16px rgba(0,0,0,0.3)\'; this.style.transform=\'translateY(0)\';">',
  '                Abrir el Muro de Primeros',
  '              </a>',
  '            </div>',
  '          </div>',
  '',
  '',
].join('\n');
cutBetween(
  '          <div class="muro-panel" style="width:100%;">',
  '          <!-- ===== Banner horizontal: Armería ===== -->',
  teaser,
  'HTML muro -> teaser'
);

// 5. Script del muro (IIFE con CATEGORY_LABELS ... fetchRealmFirst)
cutBetween(
  '  <script>\n  (function () {\n    \'use strict\';\n\n    var CATEGORY_LABELS = {',
  '    fetchRealmFirst();\n  })();\n  </script>\n\n',
  '',
  'JS muro eliminado'
);

// 6. SEO/textos
replaceOnce('Comunidad CoRe Legacy: Primeros, Arena y Guías', 'Comunidad CoRe Legacy: Eventos, Arena y Guías', 'title/og/twitter');
replaceOnce(
  'Descubre la comunidad de CoRe Legacy: primeros del reino, rankings de arena, guías, eventos y soporte.',
  'Descubre la comunidad de CoRe Legacy: rankings de arena, guías, eventos y soporte.',
  'meta description'
);
replaceOnce(
  'Descubre la comunidad de CoRe Legacy: muro de primeros del reino, rankings de arena',
  'Descubre la comunidad de CoRe Legacy: rankings de arena',
  'og/twitter description'
);
replaceOnce('comunidad core legacy, primeros del reino wow, rankings arena wotlk', 'comunidad core legacy, rankings arena wotlk', 'keywords');
replaceOnce('CoRe Legacy — Comunidad: primeros del reino, arena y guías', 'CoRe Legacy — Comunidad: arena y guías', 'og:image:alt');
replaceOnce('Muro de Primeros del Reino y guías de la comunidad de CoRe Legacy.', 'Guías, destacados y novedades de la comunidad de CoRe Legacy.', 'JSON-LD WebPage');
replaceOnce(
  'El reino abre sus puertas y cada hito está por escribirse. Sigue el progreso de los pioneros, consulta las guías de la comunidad y forma parte de la historia de CoRe Legacy.',
  'Consulta las guías de la comunidad, envía tus mejores momentos y forma parte de la historia de CoRe Legacy.',
  'hero texto'
);

fs.writeFileSync(file, src);
console.log('guardado. ok=' + ok + ' fail=' + fail);
if (fail > 0) process.exit(1);
