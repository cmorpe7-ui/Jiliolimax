// Exercise the actual browser evaluation functions with known deterministic boards.
const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const win = {};
vm.runInNewContext(fs.readFileSync('games/slot-configs.js', 'utf8'), { window: win });
const html = fs.readFileSync('games/slot-studio.html', 'utf8');
const block = (a, b) => html.slice(html.indexOf(a), html.indexOf(b, html.indexOf(a)));
const source =
  block('const PAYLINES_3x3', 'const state =') +
  block('function eval3x3Paylines', 'async function runHoldAndSpin');
assert.equal(Object.keys(win.SLOT_CONFIGS).length, 9);
for (const CFG of Object.values(win.SLOT_CONFIGS)) {
  const state = { grid: [] };
  const ctx = vm.createContext({ CFG, state });
  vm.runInContext(source, ctx);
  const [cols, rows] = vm.runInContext('[COLS,ROWS]', ctx);
  const sym = CFG.symbols[1];
  assert(CFG.symbols.every((s) => s.weight > 0));
  const board = (fn) =>
    Array.from({ length: cols }, (_, c) => Array.from({ length: rows }, (_, r) => fn(c, r)));
  const evaluate = cols === 3 ? ctx.eval3x3Paylines : ctx.evalWays;
  state.grid = board((c) => ({ type: 'sym', id: CFG.symbols[c + 1].id }));
  assert.equal(evaluate(10).win, 0);
  state.grid = board(() => ({ type: 'sym', id: sym.id }));
  const expected = cols === 3 ? 50 * sym.pay3 : 10 * sym.pay[5] * rows ** 5;
  assert(Math.abs(evaluate(10).win - expected) < 1e-6);
  assert.equal(evaluate(10).winSet.size, cols * rows);
  state.grid[1][0] = { type: 'wild', id: 'W' };
  assert(Math.abs(evaluate(10).win - expected) < 1e-6);
  if (cols === 5) {
    state.grid[3] = Array(rows).fill({ type: 'orb' });
    assert(Math.abs(evaluate(10).win - 10 * sym.pay[3] * rows ** 3) < 1e-6);
  }
}
const bounty = fs.readFileSync('games/wild_bounty_showdown_demo.html', 'utf8');
const fn = bounty.slice(
  bounty.indexOf('function evaluateWins'),
  bounty.indexOf('function countScatters'),
);
const rules = { REGULAR_IDS: ['hat'], SYMBOLS: { hat: { pays: { 6: 1 } } }, getBet: () => 20 };
vm.runInNewContext(fn, rules);
const grid = [3, 4, 5, 5, 4, 3].map((n) => Array(n).fill({ id: 'hat' }));
assert.equal(rules.evaluateWins(grid).wins[0].ways, 3600);
assert.equal(rules.evaluateWins(grid).winCoords.size, 24);
console.log('Passed all nine slot configurations and Wild Bounty 3,600 ways');
