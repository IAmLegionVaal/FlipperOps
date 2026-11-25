const { test } = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../flipper/FlipperOps.js'), 'utf8');

function app(connected = true, compatible = true) {
  const subscriptions = new Map(), views = [], sent = [], calls = [], imports = [];
  let stopped = false, current, setupOptions;
  const factory = { makeWith(props, children) {
    assert.ok(!('items' in props), 'SDK 0.4 submenu uses children, not items prop');
    const view = { props: {...props}, children, chosen: {}, input: {}, set(k, v) { this.props[k] = v; } };
    views.push(view); return view;
  }};
  const modules = {
    event_loop: { subscribe(event, fn, ...args) { subscriptions.set(event, { fn, args }); },
      run() {}, stop() { stopped = true; } },
    gui: { viewDispatcher: { navigation: {}, switchTo(view) { current = view; } } },
    'gui/submenu': factory, 'gui/dialog': factory,
    badusb: { setup(options) { setupOptions = options; calls.push('setup'); }, isConnected() { return connected; },
      print(token) { sent.push(token); }, release() { calls.push('release'); }, quit() { calls.push('quit'); } }
  };
  vm.runInNewContext(source, { isSdkCompatible(major, minor) { assert.equal(major, 1); assert.equal(minor, 0); return compatible; },
    die(message) { throw Error(message); }, require(name) {
    imports.push(name); assert.ok(modules[name], `Unexpected module ${name}`); return modules[name];
  }});
  function emit(event, value) {
    const {fn, args} = subscriptions.get(event);
    // Execute callback in an empty global scope: catches unsupported closures.
    const isolated = vm.runInNewContext('(' + fn.toString() + ')');
    isolated({}, value, ...args);
  }
  return { views, sent, calls, imports, setupOptions, choose: i => emit(views[0].chosen, i),
    confirm: b => emit(views[1].input, b), back: () => emit(modules.gui.viewDispatcher.navigation),
    menu: () => emit(views[2].input, 'center'), get current() { return current; }, get stopped() { return stopped; } };
}

test('imports are ordered; startup sends nothing; normal exit releases USB', () => {
  const a = app();
  assert.deepEqual(a.imports, ['event_loop','gui','gui/submenu','gui/dialog','badusb']);
  assert.deepEqual(a.sent, []);
  assert.equal(a.views[0].children.length, 7);
  assert.deepEqual(a.calls, ['setup','release','quit']);
});
test('each operation requires Type and sends one fixed token, never Enter', () => {
  const a = app();
  ['system','hardware','network','dns','all'].forEach((token, i) => {
    a.choose(i); assert.equal(a.current, a.views[1]);
    a.confirm('right'); assert.equal(a.sent.at(-1), token);
    a.confirm('right'); assert.equal(a.sent.length, i + 1); // stale double click
    a.menu();
  });
  assert.ok(a.sent.every(s => /^[a-z]+$/.test(s)));
});
test('cancel, back, invalid indices and help never type', () => {
  const a = app();
  a.choose(0); a.confirm('left'); a.confirm('right');
  a.choose(1); a.back(); a.confirm('right');
  a.choose(-1); a.choose(99); a.choose(5);
  assert.deepEqual(a.sent, []);
  a.back(); a.back(); assert.equal(a.stopped, true);
});
test('disconnected USB reports no transmission and permits retry', () => {
  const a = app(false); a.choose(4); a.confirm('right');
  assert.deepEqual(a.sent, []); assert.match(a.current.props.text, /Nothing sent/);
  a.menu(); assert.equal(a.current, a.views[0]);
});
test('Exit stops loop; source does not use unsupported JS syntax', () => {
  const a = app(); a.choose(6); assert.equal(a.stopped, true);
  assert.doesNotMatch(source, /\b(?:const|class|try|catch|throw)\b|=>|`/);
});
test('incompatible SDK fails closed before importing HID', () => {
  assert.throws(() => app(true, false), /needs JS SDK/);
});

test('HID initializes a built-in keyboard map without requiring an SD layout file', () => {
  const a = app();
  assert.ok(a.setupOptions && typeof a.setupOptions === 'object', 'Momentum needs the setup configuration-object path');
  assert.equal(a.setupOptions.vid, 0x046D);
  assert.equal(a.setupOptions.pid, 0xC529);
  assert.equal(a.setupOptions.layoutPath, undefined, 'use the built-in US map');
});

