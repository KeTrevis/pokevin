const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');

test('built-in preserves native countdowns across ticks, berries, redraws, stop and restart', async () => {
  class Element {
    constructor(id) { this.id = id; this.attributes = new Map(); }
    matches(selector) { return selector === 'small' && !this.id; }
    querySelector(selector) {
      return selector === '.pen-does' || selector === `img[data-id="${this.id}"]` ? this : null;
    }
    getAttribute(key) { return this.attributes.get(key) ?? null; }
    setAttribute(key, value) { this.attributes.set(key, value); }
    removeAttribute(key) { this.attributes.delete(key); }
    closest() { return this; }
  }
  const timer = new Element(), ditto = new Element(132), other = new Element(113);
  timer.textContent = 'Prochain œuf 2:15:00';
  let rows = [other, ditto, timer];
  const observers = [], intervals = new Set(), cleanups = new Set();
  let active = true;
  const context = {
    console, Element, setTimeout, clearTimeout,
    setInterval(callback) { intervals.add(callback); return callback; },
    clearInterval(callback) { intervals.delete(callback); },
    document: {
      documentElement: {}, addEventListener() {}, querySelector: () => null,
      querySelectorAll: selector => selector === '#pen-eggs .pen-nest.next small, #pen-sup .pen-guest' ? rows : [],
    },
    MutationObserver: class {
      constructor(callback) { this.callback = callback; observers.push(this); }
      observe() { this.connected = true; }
      disconnect() { this.connected = false; }
    },
  };
  const sdk = fs.readFileSync(require.resolve('../plugin/sdk/ui.js'), 'utf8').replace(/^import .*;$/m, '');
  vm.runInNewContext(sdk, context);
  const source = fs.readFileSync(require.resolve('../plugin/scripts/pension-countdown.js'), 'utf8');
  const start = () => {
    active = true;
    // Execute the exact built-in against its public scoped UI API.
    vm.runInNewContext(source, { pokevin: context.PokevinCreateUI(cleanups, () => active) });
  };
  const refresh = async () => {
    for (const observer of observers) if (observer.connected) observer.callback([{target: rows[0], addedNodes: [], removedNodes: []}]);
    await new Promise(resolve => setTimeout(resolve, 10));
  };
  start();
  const key = 'data-pc-egg-next';
  assert.equal(ditto.getAttribute(key), timer.textContent);
  assert.equal(other.getAttribute(key), null);
  timer.textContent = 'Prochain œuf 2:09:59';
  await refresh();
  assert.equal(ditto.getAttribute(key), timer.textContent);
  const replacement = new Element(132);
  timer.textContent = 'Next egg 1:00:00';
  rows = [timer, replacement];
  await refresh();
  assert.equal(ditto.getAttribute(key), null);
  assert.equal(replacement.getAttribute(key), timer.textContent);
  rows = [replacement]; // Full incubator.
  await refresh();
  assert.equal(replacement.getAttribute(key), null);
  rows.push(timer);
  await refresh();
  // Stop before the observer's pending refresh: it must not revive the display.
  for (const observer of observers) if (observer.connected) observer.callback([{target: rows[0], addedNodes: [], removedNodes: []}]);
  active = false;
  for (const cleanup of [...cleanups]) cleanup();
  await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(replacement.getAttribute(key), null);
  assert.equal(cleanups.size, 0);
  assert.equal(intervals.size, 1, 'only the chapter SDK interval remains');
  await refresh();
  assert.equal(replacement.getAttribute(key), null);
  start();
  assert.equal(replacement.getAttribute(key), timer.textContent);
  active = false;
  for (const cleanup of [...cleanups]) cleanup();
  assert.equal(replacement.getAttribute(key), null);
});
