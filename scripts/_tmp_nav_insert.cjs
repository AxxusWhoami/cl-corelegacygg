#!/usr/bin/env node
'use strict';
const fs = require('fs');
const path = require('path');

const roots = ['.', 'guias'];
const files = [];
for (const dir of roots) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.html')) files.push(path.join(dir, entry.name));
  }
}

const anchorDesktop = '<a class="nav-dropdown-item" href="/challenge-tops">Ranking Desafíos</a>';
const anchorMobile = '<a class="nav-link block" href="/challenge-tops">Ranking Desafíos</a>';
const insertDesktop = '<a class="nav-dropdown-item" href="/primeros-del-reino">Primeros del Reino</a>';
const insertMobile = '<a class="nav-link block" href="/primeros-del-reino">Primeros del Reino</a>';

let ok = 0, fail = 0;
for (const file of files) {
  let src = fs.readFileSync(file, 'utf8');
  if (src.includes('/primeros-del-reino"')) {
    console.log('skip (ya presente): ' + file);
    continue;
  }
  const before = src;
  src = src.split(anchorDesktop).join(anchorDesktop + insertDesktop);
  src = src.split(anchorMobile).join(anchorMobile + insertMobile);
  if (src === before) {
    console.log('FAIL (sin anclas): ' + file);
    fail++;
    continue;
  }
  fs.writeFileSync(file, src);
  ok++;
  console.log('ok: ' + file);
}
console.log('resumen ok=' + ok + ' fail=' + fail);
if (fail > 0) process.exit(1);
