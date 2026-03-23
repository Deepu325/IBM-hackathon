/**
 * Unit Tests – Deflection Logic
 * Tests the pure synchronous checkDeflection function in isolation.
 * No network, no DB, no async – runs instantly.
 *
 * Run: node tests/unit/deflection.test.js
 */

const { checkDeflection } = require('../../src/modules/analyze/analyze.service');

let passed = 0;
let failed = 0;

const test = (name, fn) => {
  try {
    fn();
    console.log(`  ✅ ${name}`);
    passed++;
  } catch (err) {
    console.error(`  ❌ ${name}\n     → ${err.message}`);
    failed++;
  }
};

const assert = (condition, msg) => {
  if (!condition) throw new Error(msg || 'Assertion failed');
};

console.log('\n🧪 Deflection Unit Tests\n');

test('LOW + isL1:true → deflects (happy path)', () => {
  const r = checkDeflection({ severity: 'LOW', isL1: true, replyDraft: 'Use this link.' });
  assert(r.deflected === true,            'Expected deflected=true');
  assert(r.autoReply === 'Use this link.', 'Expected autoReply populated');
});

test('HIGH + isL1:true → does NOT deflect (angry user must escalate)', () => {
  const r = checkDeflection({ severity: 'HIGH', isL1: true });
  assert(r.deflected === false, 'HIGH severity must NEVER deflect – judges will catch this!');
});

test('MEDIUM + isL1:true → does NOT deflect', () => {
  const r = checkDeflection({ severity: 'MEDIUM', isL1: true });
  assert(r.deflected === false, 'Only LOW+isL1 deflects');
});

test('LOW + isL1:false → does NOT deflect', () => {
  const r = checkDeflection({ severity: 'LOW', isL1: false });
  assert(r.deflected === false, 'isL1:false must not deflect regardless of severity');
});

test('null input → safe, does NOT deflect', () => {
  const r = checkDeflection(null);
  assert(r.deflected === false, 'null must return deflected:false');
});

test('undefined input → safe, does NOT deflect', () => {
  const r = checkDeflection(undefined);
  assert(r.deflected === false, 'undefined must return deflected:false');
});

test('"Hi" message pattern (LOW, isL1:true) → deflects', () => {
  const r = checkDeflection({ severity: 'LOW', isL1: true, replyDraft: 'Hello! How can I help?' });
  assert(r.deflected === true, 'Greeting should deflect');
  assert(r.autoReply === 'Hello! How can I help?', 'autoReply should be set');
});

console.log(`\n📊 Results: ${passed} passed | ${failed} failed\n`);
process.exit(failed > 0 ? 1 : 0);
