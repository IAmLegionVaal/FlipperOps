const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../flipper/FlipperOps.js'), 'utf8');
function app(scenario = () => {}, options = {}) {
  const subscriptions = new Map(), views = [], actions = [], imports = [];
  let active = false, connected = options.connected !== false, stopped = false, current, setupOptions;
  const factory = { makeWith(props, children) {
    assert.ok(!('items' in props));
    const view = { props: {...props}, children, chosen: {}, input: {}, set(k, v) { this.props[k] = v; } };
    views.push(view); return view;
  }};
  function emit(event, value) {
    assert.ok(active, 'events must run before USB cleanup');
    const { fn, args } = subscriptions.get(event);
    vm.runInNewContext('(' + fn.toString() + ')', { delay })({}, value, ...args);
  }
  function delay(ms) { actions.push(['delay', ms]); if (options.onDelay) connected = options.onDelay(ms, connected); }
  function hid(kind, ...args) {
    assert.ok(active, 'HID must be initialized'); actions.push([kind, ...args]);
    if (options.onHid) connected = options.onHid(kind, args, connected);
  }
  const modules = {
    event_loop: { subscribe(event, fn, ...args) { subscriptions.set(event, { fn, args }); }, run() { scenario(api); }, stop() { stopped = true; } },
    gui: { viewDispatcher: { navigation: {}, switchTo(view) { current = view; } } },
    'gui/submenu': factory, 'gui/dialog': factory,
    badusb: {
      setup(config) { active = true; setupOptions = config; actions.push(['setup']); },
      isConnected() { assert.ok(active); return connected; },
      print(text, pace) { hid('print', text, pace); }, press(...keys) { hid('press', ...keys); },
      release() { hid('release'); }, quit() { active = false; actions.push(['quit']); }
    }
  };
  const api = { views, actions, imports,
    choose: i => emit(views[0].chosen, i), confirm: b => emit(views[1].input, b),
    back: () => emit(modules.gui.viewDispatcher.navigation), menu: () => emit(views[2].input, 'center'),
    get current() { return current; }, get stopped() { return stopped; }, get setupOptions() { return setupOptions; } };
  vm.runInNewContext(source, { delay,
    isSdkCompatible(major, minor) { assert.equal(major, 1); assert.equal(minor, 0); return options.compatible !== false; },
    die(message) { throw Error(message); }, require(name) { imports.push(name); assert.ok(modules[name]); return modules[name]; }
  });
  return api;
}
function commands() {
  return [0,1,2,3,4].map(index => {
    const a = app(a => { a.choose(index); a.confirm('right'); });
    return a.actions.filter(x => x[0] === 'print')[1][1];
  });
}
module.exports = { app, commands, source };
if (require.main === module) process.stdout.write(JSON.stringify(commands()));
