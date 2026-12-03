const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

test('saved bottleneck remains intact and exposes separate perspective fields', () => {
  const root = path.join(__dirname, '..');
  const screen = fs.readFileSync(path.join(root, 'screens/diagnose.js'), 'utf8');
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(index.includes(screen), 'bundled diagnosis must match individual screen');
  const data = { journey: [], bottlenecks: [{ name: 'Wait', effects: 'Existing saved effects' }] };
  const calls = [];
  const collect = (label, field) => { calls.push(field); return label; };
  const context = { data, pageHeader: () => '', f: collect, t: collect, select: collect };
  vm.createContext(context);
  vm.runInContext(screen, context);
  context.renderScreen1();
  for (const key of ['effects', 'patientPerspective', 'patientSource', 'patientAvailability', 'staffPerspective', 'staffSource', 'staffAvailability'])
    assert.ok(calls.includes('bottlenecks.0.' + key), key);
  assert.deepEqual(data.bottlenecks[0], { name: 'Wait', effects: 'Existing saved effects' });
});
