/* Tests for js/scheduler.js — run with: npm test  (or: node tests/scheduler.test.js)
   The scheduler is a classic browser script, so it is loaded into a Node vm context. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const assert = require('assert');

const ctx = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'scheduler.js'), 'utf8'), ctx);
// Results are created inside the vm realm; round-trip through JSON so deepStrictEqual compares plain objects.
const simulate = (...args) => JSON.parse(JSON.stringify(ctx.simulate(...args)));

// Same data as the "Mixed workload" preset in js/data.js
const mixed = [[0, 6, 3], [1, 3, 1], [2, 8, 4], [3, 2, 2]]
  .map((r, i) => ({ id: 'P' + (i + 1), arrival: r[0], burst: r[1], priority: r[2] }));

let passed = 0;
const test = (name, fn) => { fn(); passed++; console.log('  ✓ ' + name); };
const approx = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} !== ${b}`);

console.log('Scheduler tests');

test('FCFS matches hand-calculated result', () => {
  const r = simulate(mixed, 'FCFS', 2);
  assert.deepStrictEqual(r.timeline.map(t => [t.id, t.start, t.end]),
    [['P1', 0, 6], ['P2', 6, 9], ['P3', 9, 17], ['P4', 17, 19]]);
  approx(r.summary.avgWaiting, 6.5);
});

test('SJF (non-preemptive) matches hand-calculated result', () => {
  const r = simulate(mixed, 'SJF', 2);
  assert.deepStrictEqual(r.timeline.map(t => t.id), ['P1', 'P4', 'P2', 'P3']);
  approx(r.summary.avgWaiting, 4.75);
});

test('SRTF never has a higher average waiting time than SJF', () => {
  assert.ok(simulate(mixed, 'SRTF', 2).summary.avgWaiting <= simulate(mixed, 'SJF', 2).summary.avgWaiting + 1e-9);
});

test('Round Robin respects the time quantum', () => {
  const r = simulate(mixed, 'RR', 2);
  r.timeline.filter(t => t.id !== 'Idle').forEach(t => assert.ok(t.end - t.start <= 2 * 3, 'slice too long'));
  assert.strictEqual(r.timeline[0].id, 'P1');
  assert.strictEqual(r.timeline[0].end, 2);
});

test('Idle time is inserted when the CPU waits for an arrival', () => {
  const r = simulate([{ id: 'A', arrival: 3, burst: 2, priority: 1 }], 'FCFS', 2);
  assert.deepStrictEqual(r.timeline[0], { id: 'Idle', start: 0, end: 3 });
  approx(r.summary.utilization, 40);
});

test('Invariants hold for every algorithm', () => {
  for (const type of ['FCFS', 'SJF', 'SRTF', 'Priority', 'Priority-P', 'RR']) {
    const r = simulate(mixed, type, 2);
    const busy = r.timeline.filter(t => t.id !== 'Idle').reduce((s, t) => s + t.end - t.start, 0);
    assert.strictEqual(busy, mixed.reduce((s, p) => s + p.burst, 0), type + ': total busy time');
    r.timeline.forEach((t, i) => i && assert.strictEqual(t.start, r.timeline[i - 1].end, type + ': gap in timeline'));
    r.rows.forEach(p => {
      assert.strictEqual(p.turnaround, p.completion - p.arrival, type + ': turnaround');
      assert.strictEqual(p.waiting, p.turnaround - p.burst, type + ': waiting');
      assert.ok(p.response >= 0 && p.response <= p.waiting, type + ': response');
    });
  }
});

test('Invalid input is rejected', () => {
  assert.throws(() => ctx.simulate([], 'FCFS', 2));
  assert.throws(() => ctx.simulate(mixed, 'RR', 0));
});

console.log(`\n${passed} tests passed`);
