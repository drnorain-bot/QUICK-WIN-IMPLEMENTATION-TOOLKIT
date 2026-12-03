const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const run = dir => spawnSync(process.execPath, [path.join(dir, 'scripts/sync-screens.cjs'), '--check'], { encoding: 'utf8' });

test('all embedded screens match their source files', () => {
  const result = run(root);
  assert.equal(result.status, 0, result.stderr);
});

test('unsafe inline script text is rejected without changing the page', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'screen-sync-'));
  try {
    fs.cpSync(path.join(root, 'scripts'), path.join(dir, 'scripts'), { recursive: true });
    fs.cpSync(path.join(root, 'screens'), path.join(dir, 'screens'), { recursive: true });
    fs.copyFileSync(path.join(root, 'index.html'), path.join(dir, 'index.html'));
    const screen = path.join(dir, 'screens', 'diagnose.js');
    const originalScreen = fs.readFileSync(screen, 'utf8');
    const originalPage = fs.readFileSync(path.join(dir, 'index.html'));
    for (const unsafe of ['</script/>', '<!--', '</SCRIPT >']) {
      fs.writeFileSync(screen, originalScreen + '\n// ' + unsafe + '\n');
      for (const args of [[], ['--check']]) {
        const result = spawnSync(process.execPath, [path.join(dir, 'scripts/sync-screens.cjs'), ...args], { encoding: 'utf8' });
        assert.notEqual(result.status, 0, unsafe);
        assert.deepEqual(fs.readFileSync(path.join(dir, 'index.html')), originalPage);
      }
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
