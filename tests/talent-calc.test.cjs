'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert');

const root = path.join(__dirname, '..');

function makeSandbox() {
  const store = new Map();
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    escape,
    unescape,
    btoa: (value) => Buffer.from(value, 'binary').toString('base64'),
    atob: (value) => Buffer.from(value, 'base64').toString('binary'),
    navigator: {},
    location: { origin: 'https://corelegacy.gg', pathname: '/calculadora', hash: '' },
    history: { replaceState() {} },
    fetch: () => Promise.reject(new Error('fetch no disponible en tests')),
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
      clear: () => store.clear(),
    },
    document: {
      getElementById: () => null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ style: {}, setAttribute() {}, select() {} }),
      execCommand: () => false,
      addEventListener() {},
      body: { appendChild() {}, removeChild() {} },
      activeElement: null,
    },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  return sandbox;
}

function loadMotor() {
  const sandbox = makeSandbox();
  vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'talent_data.js'), 'utf8'), sandbox, { filename: 'talent_data.js' });
  vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'talent-calc.js'), 'utf8'), sandbox, { filename: 'talent-calc.js' });
  const motor = sandbox.window.TalentCalc;
  assert.ok(motor, 'talent-calc.js debe exponer window.TalentCalc');
  return motor;
}

function treeSpent(TC, treeIndex) {
  return TC.pointsInTree(treeIndex);
}

test('el motor se expone con 10 clases y tope de 71 puntos', () => {
  const TC = loadMotor();
  assert.equal(TC.MAX_POINTS, 71);
  assert.equal(TC.classes.length, 10);
  assert.equal(TC.classes[0].id, 'warrior');
  assert.equal(TC.state.classId, 'warrior');
});

test('cada clase tiene exactamente 3 árboles de talento', () => {
  const TC = loadMotor();
  for (const cls of TC.classes) {
    assert.equal(cls.trees.length, 3, `la clase ${cls.id} debe tener 3 árboles`);
  }
});

test('no se pueden gastar más de 71 puntos', () => {
  const TC = loadMotor();
  const cls = TC.currentClass();
  for (let guard = 0; guard < 400; guard++) {
    if (TC.totalPoints() >= 71) break;
    let added = false;
    for (let ti = 0; ti < cls.trees.length && !added; ti++) {
      for (let tidx = 0; tidx < cls.trees[ti].talents.length && !added; tidx++) {
        if (TC.canAdd(ti, tidx)) {
          assert.ok(TC.addPoint(ti, tidx));
          added = true;
        }
      }
    }
    if (!added) break;
  }
  assert.equal(TC.totalPoints(), 71);
  let anyAddable = false;
  cls.trees.forEach((tree, ti) => tree.talents.forEach((talent, tidx) => {
    if (TC.canAdd(ti, tidx)) anyAddable = true;
  }));
  assert.equal(anyAddable, false, 'con 71 puntos ningún talento debe aceptar más');
});

test('regla de 5 puntos por fila: la fila 2 exige 10 puntos en el árbol', () => {
  const TC = loadMotor();
  assert.equal(TC.canAdd(0, 8), false, 'Empalar (fila 2) no está disponible al inicio');
  for (let i = 0; i < 5; i++) assert.ok(TC.addPoint(0, 1), 'Desvío admite 5 rangos');
  assert.equal(treeSpent(TC, 0), 5);
  assert.equal(TC.canAdd(0, 3), true, 'la fila 1 se desbloquea con 5 puntos');
  assert.equal(TC.canAdd(0, 8), false, 'la fila 2 sigue bloqueada con 5 puntos');
});

test('no se puede quitar un punto que rompe un prerrequisito', () => {
  const TC = loadMotor();
  const clean = TC.sanitizePoints({
    'warrior-0-0': 3,
    'warrior-0-1': 5,
    'warrior-0-2': 2,
    'warrior-0-3': 2,
    'warrior-0-8': 2,
    'warrior-0-9': 1,
  }, 'warrior');
  assert.equal(clean['warrior-0-8'], 2);
  assert.equal(clean['warrior-0-9'], 1);
  TC.state.classId = 'warrior';
  TC.state.points = clean;
  assert.equal(TC.canRemove(0, 8), false, 'Heridas profundas depende de Empalar rango 2');
  assert.equal(TC.canRemove(0, 2), true, 'Desgarrar mejorado no tiene dependientes y la fila 2 sigue accesible');
});

test('no se puede quitar un punto que rompe el suelo de fila', () => {
  const TC = loadMotor();
  const clean = TC.sanitizePoints({
    'warrior-0-0': 3,
    'warrior-0-1': 5,
    'warrior-0-2': 2,
    'warrior-0-8': 1,
  }, 'warrior');
  TC.state.classId = 'warrior';
  TC.state.points = clean;
  assert.equal(TC.totalPoints(), 11);
  assert.equal(TC.canRemove(0, 0), false, 'quitar dejaría 9 puntos, por debajo del suelo de la fila 2');
  assert.equal(TC.canRemove(0, 8), true, 'quitar el talento de la fila 2 no rompe a nadie');
});

test('sanitizePoints corrige rangos imposibles, claves ajenas, índices inexistentes, negativos y filas sin base', () => {
  const TC = loadMotor();
  const clean = TC.sanitizePoints({
    'warrior-0-1': 99,
    'mago-0-0': 3,
    'warrior-0-999': 3,
    'warrior-99-0': 3,
    'warrior-0-0': -2,
    'warrior-0-8': 1,
  }, 'warrior');
  assert.deepEqual(clean, { 'warrior-0-1': 5 });
});

test('sanitizePoints limita el total a 71 puntos', () => {
  const TC = loadMotor();
  const raw = {};
  TC.classes.find((c) => c.id === 'warrior').trees.forEach((tree, ti) => {
    tree.talents.forEach((talent, tidx) => {
      raw[`warrior-${ti}-${tidx}`] = talent.maxRank;
    });
  });
  const clean = TC.sanitizePoints(raw, 'warrior');
  const total = Object.values(clean).reduce((sum, value) => sum + value, 0);
  assert.ok(total <= 71, `el total saneado debe ser ≤ 71 y es ${total}`);
});

test('encode/decode hace roundtrip de clase, puntos y título', () => {
  const TC = loadMotor();
  const mago = TC.classes.find((c) => c.id === 'mago');
  const t0 = mago.trees[0].talents[0];
  const t1 = mago.trees[0].talents[1];
  TC.state.classId = 'mago';
  TC.state.points = TC.sanitizePoints({
    [`mago-0-0`]: Math.min(3, t0.maxRank),
    [`mago-0-1`]: Math.min(2, t1.maxRank),
  }, 'mago');
  TC.state.title = 'Build de prueba ñ';
  const code = TC.encodeBuild();
  const expectedPoints = { ...TC.state.points };
  TC.selectClass('warrior');
  assert.equal(TC.state.classId, 'warrior');
  assert.equal(TC.totalPoints(), 0);
  assert.ok(TC.decodeBuild(code));
  assert.equal(TC.state.classId, 'mago');
  assert.equal(TC.state.title, 'Build de prueba ñ');
  assert.deepEqual(TC.state.points, expectedPoints);
});

test('decodeBuild rechaza códigos corruptos sin alterar el estado', () => {
  const TC = loadMotor();
  const before = JSON.stringify({ c: TC.state.classId, p: TC.state.points, t: TC.state.title });
  assert.equal(TC.decodeBuild('%%%no-es-base64%%%'), false);
  assert.equal(TC.decodeBuild(''), false);
  assert.equal(TC.decodeBuild(null), false);
  const after = JSON.stringify({ c: TC.state.classId, p: TC.state.points, t: TC.state.title });
  assert.equal(after, before);
});

test('buildForAnalysis solo incluye talentos con puntos y distribución de 3 árboles', () => {
  const TC = loadMotor();
  const mago = TC.classes.find((c) => c.id === 'mago');
  const t0 = mago.trees[0].talents[0];
  TC.state.classId = 'mago';
  TC.state.goal = 'pvp';
  TC.state.points = TC.sanitizePoints({ [`mago-0-0`]: Math.min(2, t0.maxRank) }, 'mago');
  const payload = TC.buildForAnalysis();
  assert.equal(payload.classId, 'mago');
  assert.equal(payload.goal, 'pvp');
  assert.ok(payload.class && payload.class.length > 0);
  assert.equal(payload.total, TC.totalPoints());
  assert.ok(payload.total > 0);
  assert.equal(payload.distribution.length, 3);
  assert.ok(payload.talents.length >= 1);
  for (const talent of payload.talents) {
    assert.ok(talent.rank > 0, 'solo talentos con puntos');
    assert.ok(talent.maxRank >= talent.rank, 'el rango no puede superar el máximo');
    assert.ok(talent.tree && talent.name);
  }
});

test('builds guardadas: listar, cargar y eliminar en localStorage sin duplicados, y no guarda builds vacías', () => {
  const TC = loadMotor();
  TC.state.points = TC.sanitizePoints({ 'warrior-0-1': 3 }, 'warrior');
  assert.equal(TC.saveCurrentBuild(), true);
  let saved = TC.readSaved();
  assert.equal(saved.length, 1);
  assert.equal(saved[0].total, 3);
  assert.equal(TC.saveCurrentBuild(), true, 'guardar la misma build actualiza en lugar de duplicar');
  assert.equal(TC.readSaved().length, 1);
  const code = TC.readSaved()[0].code;
  TC.state.points = {};
  assert.ok(TC.loadSaved(code));
  assert.equal(TC.state.points['warrior-0-1'], 3);
  assert.ok(TC.deleteSaved(code));
  assert.equal(TC.readSaved().length, 0);
  TC.state.points = {};
  assert.equal(TC.saveCurrentBuild(), false, 'una build vacía no se guarda');
  assert.equal(TC.readSaved().length, 0);
});
