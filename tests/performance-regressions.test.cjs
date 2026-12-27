const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));

assert.match(html, /const APP_TRANSLATION_RULES=\{\}/, 'translation rules should be cached between text nodes');
assert.doesNotMatch(html, /Object\.entries\(dict\)\.sort/, 'translation dictionary must not be sorted for every text node');
assert.doesNotMatch(html, /const _renderView=renderView;renderView=function\(\)\{_renderView\(\);if\(active==='bible'\)/, 'legacy Bible loader wrapper must not duplicate the religion-aware loader');
assert.match(html, /renderView=function\(\)\{_lcRenderView\(\);if\(active==='bible'\)/, 'religion-aware reading loader must remain active');
assert.doesNotMatch(html, /function toggleRead\(n\)\{[^}]*render\(\);loadChapters\(n\)/, 'Bible reading toggle must not reload chapters after render');
assert.doesNotMatch(html, /window\.LC_TOGGLE_QURAN_READ=function\(n\)\{[^}]*render\(\);lcLoadQuranPages\(n\)/, 'Quran reading toggle must not reload pages after render');
assert.match(html, /function ensureChapterCache\\(/, 'scripture cache must remain deferred');
assert.match(html, /raw\\.githubusercontent\\.com\\/midvash\\/bible-data\\/main\\/versions\\/ar\\/svd\\/books\\//, 'Bible chapters must load from the verified per-book source on demand');
const planMatch = html.match(/const READING_PLAN=(\\[[\\s\\S]*?\\]);/);
const booksMatch = html.match(/const BIBLE_BOOK_FILES=(\\{[\\s\\S]*?\\n\\});/);
assert.ok(planMatch && booksMatch, 'Bible plan and book map must both exist');
const plan = JSON.parse(planMatch[1]);
const bookFiles = vm.runInNewContext('(' + booksMatch[1] + ')');
const missingBooks = [...new Set(plan.flatMap(day => day.chapters.map(chapter => chapter.book)))].filter(book => !bookFiles[book]);
assert.deepEqual(missingBooks, [], 'every book in the 365-day plan must map to a text file');
assert.match(html, /LIFE_CHAMPIONSHIP_ENABLE_NOTIFICATIONS/, 'notification opt-in must remain available');
assert.match(html, /window\.installApp=async function\(/, 'PWA install flow must remain available');

assert.equal(manifest.start_url, './');
assert.equal(manifest.scope, './');
assert.ok(manifest.icons.some(icon => icon.src === './icon.svg'));
for (const path of ['./index.html', './manifest.webmanifest', './icon.svg', './apple-touch-icon.png', './privacy.html', './terms.html']) {
  assert.ok(fs.existsSync(path.replace(/^\.\//, '')), 'missing app-shell asset: ' + path);
}
assert.match(sw, /const CACHE_NAME = 'life-championship-2027-v17'/, 'service-worker cache version must be bumped with this release');
console.log('Performance/PWA regression checks passed.');
