const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');
const match = html.match(/async function readCloudPayload\(meta,getChunk\)\{[\s\S]*?\n\}/);
assert.ok(match, 'readCloudPayload must exist');
const sandbox = {};
vm.runInNewContext(match[0] + '\nthis.readCloudPayload = readCloudPayload;', sandbox);
const readCloudPayload = sandbox.readCloudPayload;

(async () => {
  const ordered = await readCloudPayload({ rev: 'r1', n: 3 }, async id => ({
    exists: true,
    data: { s: ({ 'r1_0': '{"a":', 'r1_1': '1,', 'r1_2': '"b":2}' })[id] }
  }));
  assert.deepEqual(JSON.parse(JSON.stringify(ordered)), { a: 1, b: 2 });

  let started = 0;
  await readCloudPayload({ rev: 'r2', n: 3 }, async id => {
    started++;
    return { exists: true, data: { s: id.endsWith('_0') ? '{}' : '' } };
  });
  assert.equal(started, 3, 'all chunk reads should be scheduled');

  await assert.rejects(() => readCloudPayload({ rev: 'r', n: 0 }, async () => ({})), /Invalid cloud metadata/);
  await assert.rejects(() => readCloudPayload({ rev: 'r', n: 21 }, async () => ({})), /Invalid cloud metadata/);
  await assert.rejects(() => readCloudPayload({ rev: 'r', n: 1 }, async () => ({ exists: false })), /Cloud data incomplete/);
  await assert.rejects(() => readCloudPayload({ rev: 'r', n: 1 }, async () => ({ exists: true, data: {} })), /Cloud data incomplete/);
  await assert.rejects(() => readCloudPayload({ rev: 'r', n: 1 }, async () => ({ exists: true, data: { s: '{bad' } })));
  console.log('Cloud sync tests passed: ordering, parallel reads, metadata validation, missing chunks, and JSON validation.');
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
