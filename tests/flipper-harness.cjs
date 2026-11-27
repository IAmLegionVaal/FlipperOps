const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const data = fs.readFileSync(path.join(__dirname, '../flipper/FlipperOps-0.4.1.dat'), 'ascii');
const source = fs.readFileSync(path.join(__dirname, '../flipper/FlipperOps.js'), 'utf8');
function app(scenario = () => {}, options = {}) {
  const subscriptions = new Map(), views = [], actions = [], imports = [];
  let running = false, active = false, connected = options.connected !== false, stopped = false, current, setupOptions;
  const factory = { makeWith(props, children) {
    assert.ok(!('items' in props));
    const view = { setChildren(children) { this.children=children; }, props: {...props}, children, chosen: {}, input: {}, set(k, v) { this.props[k] = v; } };
    views.push(view); return view;
  }};
  function emit(event, value) {
    assert.ok(running, 'events must run inside event loop');
    const { fn, args } = subscriptions.get(event);
    const isolatedArgs = args.map(arg => typeof arg === 'function' ? vm.runInNewContext('(' + arg.toString() + ')', { delay, require: load }) : arg);
    vm.runInNewContext('(' + fn.toString() + ')', { delay, require: load })({}, value, ...isolatedArgs);
  }
  function delay(ms) { actions.push(['delay', ms]); if (options.onDelay) connected = options.onDelay(ms, connected); }
  function hid(kind, ...args) {
    assert.ok(active, 'HID must be initialized'); actions.push([kind, ...args]);
    if (options.onHid) connected = options.onHid(kind, args, connected);
  }
  let position=0, reads=0, opened=false;
  const file = {
    size:()=>data.length, seekAbsolute(n){position=n;return options.seekFailure!==true;},
    read(mode,count){
      assert.equal(mode,'ascii'); assert.ok(count<=256, 'bounded file read'); reads++;
      let chunk=data.slice(position,position+count); position+=chunk.length;
      if(options.corrupt && reads===2) chunk='!'+chunk.slice(1);
      if(options.shortRead && reads===2) chunk=chunk.slice(1);
      if(options.shortDuringSend && active) chunk=chunk.slice(1);
      return chunk;
    }, close(){opened=false;return true;}
  };
  function load(name) { imports.push(name); assert.ok(modules[name]); return modules[name]; }
  const modules = {
    storage: {openFile(name,access,mode){assert.equal(name,'/ext/apps/Scripts/FlipperOps-0.4.1.dat');assert.equal(access,'r');assert.equal(mode,'open_existing');if(options.missing)return undefined;opened=true;position=0;return file;}},
    event_loop: { subscribe(event, fn, ...args) { subscriptions.set(event, { fn, args }); }, run() { running=true; scenario(api); running=false; }, stop() { stopped = true; } },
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
    choose: i => emit(views[0].chosen, i), pick: i => emit(current.chosen, i), confirm: b => emit(views[2].input, b),
    back: () => emit(modules.gui.viewDispatcher.navigation), menu: () => emit(views[3].input, 'center'),
    get opened() { return opened; }, get reads() { return reads; }, get current() { return current; }, get stopped() { return stopped; }, get setupOptions() { return setupOptions; } };
  vm.runInNewContext(source, { delay,
    isSdkCompatible(major, minor) { assert.equal(major, 1); assert.equal(minor, 0); return options.compatible !== false; },
    die(message) { throw Error(message); }, require: load
  });
  return api;
}
function commands() {
  return [0,1,2,3,4].map(index => {
    const a = app(a => { a.choose(0); a.pick(index); a.confirm('right'); });
    return a.actions.filter(x => x[0] === 'print').slice(1).map(x=>x[1]).join('');
  });
}
function manifest() {
  const results = [];
  [5,5,4,6,5].forEach((count, section) => {
    for (let index = 0; index < count; index++) {
      let label, notice;
      const a = app(a => { a.choose(section); a.pick(index); label = a.current.props.header; notice = a.current.props.text; a.confirm('right'); });
      const prints = a.actions.filter(x => x[0] === 'print');
      results.push({ section, index, label, notice, kind: prints[0][1].startsWith('powershell.exe') ? 'ps' : 'tool', command: (prints[0][1].startsWith('powershell.exe') ? prints.slice(1) : prints).map(x=>x[1]).join('') });
    }
  });
  return results;
}
module.exports = { app, commands, manifest, source };
if (require.main === module) process.stdout.write(JSON.stringify(process.argv.includes('--all') ? manifest() : commands()));


