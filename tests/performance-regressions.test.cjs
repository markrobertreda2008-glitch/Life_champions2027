const fs = require('node:fs');
const assert = require('node:assert/strict');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));

assert.ok(html.includes('const APP_TRANSLATION_RULES={}'), 'translation rules should be cached between text nodes');
assert.ok(!html.includes('Object.entries(dict).sort'), 'translation dictionary must not be sorted for every text node');
assert.ok(!html.includes("const _renderView=renderView;renderView=function(){_renderView();if(active==='bible')"), 'legacy Bible loader wrapper must not duplicate the religion-aware loader');
assert.ok(html.includes("renderView=function(){_lcRenderView();if(active==='bible'){"), 'religion-aware reading loader must remain active');
assert.ok(!html.includes('function toggleRead(n){if(state.readingDone[n])delete state.readingDone[n];else state.readingDone[n]=true;save();render();loadChapters(n)}'), 'Bible reading toggle must not reload chapters after render');
assert.ok(!html.includes('save();render();lcLoadQuranPages(n);'), 'Quran reading toggle must not reload pages after render');
assert.equal(html.split('loadChapters(readNo(selectedDate))').length - 1, 1, 'Bible chapters should be loaded once by the final page renderer');
assert.ok(html.includes('function ensureChapterCache('), 'scripture cache must remain deferred');
assert.ok(html.includes('raw.githubusercontent.com/midvash/bible-data/main/versions/ar/svd/books/'), 'Bible chapters must load from the verified per-book source on demand');

const planStart = html.indexOf('const READING_PLAN=') + 'const READING_PLAN='.length;
const planEnd = html.indexOf('];', planStart) + 1;
const mapStart = html.indexOf('const BIBLE_BOOK_FILES=') + 'const BIBLE_BOOK_FILES='.length;
const mapEnd = html.indexOf('\n};', mapStart) + 2;
assert.ok(planStart >= 'const READING_PLAN='.length && planEnd > planStart && mapEnd > mapStart, 'Bible plan and book map must both exist');
const plan = JSON.parse(html.slice(planStart, planEnd));
const bookFiles = vm.runInNewContext('(' + html.slice(mapStart, mapEnd) + ')');
const missingBooks = [...new Set(plan.flatMap(day => day.chapters.map(chapter => chapter.book)))].filter(book => !bookFiles[book]);
assert.deepEqual(missingBooks, [], 'every book in the 365-day plan must map to a text file');

assert.ok(!html.includes('LIFE_CHAMPIONSHIP_ENABLE_NOTIFICATIONS'), 'notification activation must stay removed');
assert.ok(!html.includes('firebase-messaging-compat'), 'Firebase Messaging must not load in the app page');
assert.ok(!sw.includes('firebase-messaging'), 'service worker must not load push messaging');
const pullStart = html.indexOf('async function pullCloud(uid,meta){');
const pullEnd = html.indexOf('\nasync function pushCloud(uid){', pullStart);
assert.ok(pullStart >= 0 && pullEnd > pullStart, 'cloud pull and push functions must remain present');
const pullBody = html.slice(pullStart, pullEnd);
assert.ok(pullBody.indexOf("if(localStorage.getItem(STORE+'_dirty')==='1'){schedulePush();return;}") < pullBody.indexOf('writing=true'), 'cloud pull must re-check dirty local state after download and before applying remote data');
const pushStart = html.indexOf('async function pushCloud(uid){');
const pushEnd = html.indexOf('\nfunction schedulePush()', pushStart);
const pushBody = html.slice(pushStart, pushEnd);
assert.ok(pushBody.includes('const latestRaw=JSON.stringify({...state,chapterCache:{}});'), 'cloud push must compare the latest local snapshot before clearing dirty state');
assert.ok(pushBody.includes("else{localStorage.setItem(STORE+'_dirty','1');schedulePush()}"), 'cloud push must queue a follow-up sync when local data changed during upload');
assert.ok(html.includes('content="width=device-width,initial-scale=1"'), 'mobile viewport must use the device width');
assert.ok(html.includes('MOBILE VIEWPORT WIDTH GUARD'), 'mobile viewport width guard must remain present');
assert.ok(html.includes('.app{display:block!important;grid-template-columns:minmax(0,1fr)!important;width:100%!important'), 'mobile app shell must never retain a desktop-width grid');
assert.ok(html.includes('.main,#viewContent{width:100%!important;max-width:100%!important;min-width:0!important'), 'mobile content containers must shrink to the device width');
assert.ok(html.includes('window.installApp=async function('), 'PWA install flow must remain available');
assert.equal(manifest.start_url, './');
assert.equal(manifest.scope, './');
assert.ok(manifest.icons.some(icon => icon.src === './icon.svg'));
for (const path of ['./index.html', './manifest.webmanifest', './icon.svg', './apple-touch-icon.png', './privacy.html', './terms.html']) {
  assert.ok(fs.existsSync(path.replace(/^\.\//, '')), 'missing app-shell asset: ' + path);
}
const cacheName = sw.match(/^const CACHE_NAME = '([^']+)'/m)?.[1] || '';
assert.match(cacheName, /^life-championship-2027(?:-beta)?-v[0-9]+$/, 'service-worker cache must use the app release naming scheme, with an optional Beta suffix');
assert.ok(sw.includes("'./icon-maskable.svg'"), 'maskable icon must be precached for installed PWAs');
assert.ok(fs.existsSync('icon-maskable.svg'), 'maskable icon asset must exist');
console.log('Performance/PWA regression checks passed.');

assert.ok(html.includes('ANDROID VERTICAL SCROLL FIX'), 'Android vertical scroll compatibility fix must remain present');
assert.ok(html.includes('overflow-x:clip!important') || html.includes('overflow-x: clip !important'), 'mobile document must avoid hidden-overflow scroll-container behavior');
assert.ok(html.includes('touch-action:pan-y pinch-zoom!important') || html.includes('touch-action: pan-y pinch-zoom !important'), 'mobile document must allow native vertical touch scrolling');
