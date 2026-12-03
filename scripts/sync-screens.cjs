// Keep index.html's embedded screens aligned with screens/*.js.
// Usage: node scripts/sync-screens.cjs [--check]
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const indexPath = path.join(root, 'index.html');
const names = ['start-assessment', 'diagnose', 'prioritise', 'select-quick-win', 'readiness', 'implementation', 'evaluation', 'summary'];
const args = process.argv.slice(2);
if (args.some(arg => arg !== '--check') || args.length > 1) throw new Error('Usage: node scripts/sync-screens.cjs [--check]');
const original = fs.readFileSync(indexPath, 'utf8');
let result = original;
for (const [i, name] of names.entries()) {
  const marker = `// Screen ${i + 1}: ${name}`;
  const source = fs.readFileSync(path.join(root, 'screens', name + '.js'), 'utf8');
  if (!source.startsWith(marker + '\n') || /<\/script|<!--/i.test(source)) throw new Error(`Invalid screen source: ${name}`);
  const open = '<script>\n' + marker;
  const start = result.indexOf(open);
  if (start < 0 || result.indexOf(open, start + 1) !== -1) throw new Error(`Expected exactly one embedded screen: ${name}`);
  const end = result.indexOf('</script>', start);
  if (end < 0) throw new Error(`Missing script end for ${name}`);
  const bodyStart = start + '<script>\n'.length;
  result = result.slice(0, bodyStart) + source + '\n' + result.slice(end);
}
if (args.includes('--check')) {
  if (result !== original) { console.error('Screen files and index.html differ. Run node scripts/sync-screens.cjs'); process.exitCode = 1; }
  else console.log('All embedded screens match their source files.');
} else if (result !== original) {
  fs.writeFileSync(indexPath, result);
  console.log('Updated embedded screens in index.html.');
} else console.log('Embedded screens are already up to date.');
