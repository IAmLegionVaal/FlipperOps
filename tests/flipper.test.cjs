const { test } = require('node:test');
const assert = require('node:assert/strict');
const { app, commands, source } = require('./flipper-harness.cjs');
const input = a => a.actions.filter(x => x[0] === 'print' || x[0] === 'press');

test('startup is silent and exit releases USB after event handling', () => {
  const a = app(a => { assert.equal(a.current, a.views[0]); assert.deepEqual(input(a), []); a.choose(6); assert.ok(a.stopped); });
  assert.deepEqual(a.imports, ['event_loop','gui','gui/submenu','gui/dialog','badusb']);
  assert.equal(a.views[0].children.length, 7);
  assert.deepEqual(a.actions, [['setup'], ['release'], ['quit']]);
});
test('each confirmed action launches PowerShell and submits exactly once', () => {
  for (let index = 0; index < 5; index++) {
    app(a => {
      a.choose(index); assert.deepEqual(input(a), []);
      assert.equal(a.current.props.right, 'Run'); a.confirm('right');
      const sent = input(a);
      assert.deepEqual(sent.slice(0,4), [['press','GUI','r'], ['press','CTRL','a'], ['print','powershell.exe -NoLogo -NoProfile -NoExit',20], ['press','ENTER']]);
      assert.equal(sent[4][0], 'print'); assert.match(sent[4][1], /Get-CimInstance/);
      assert.deepEqual(sent[5], ['press','ENTER']); assert.equal(sent.length, 6);
      assert.match(a.current.props.text, /Command sent/);
      a.confirm('right'); assert.deepEqual(input(a), sent);
      assert.deepEqual(a.actions.filter(x => x[0] === 'delay'), [['delay',750], ['delay',5000]]);
    });
  }
});
test('cancel, Back, help, invalid indices and unrelated buttons never launch', () => {
  app(a => {
    a.choose(0); a.confirm('center'); a.confirm('left'); a.confirm('right');
    a.choose(1); a.back(); a.confirm('right'); a.choose(-1); a.choose(99); a.choose(5);
    assert.deepEqual(input(a), []); a.back(); a.back(); assert.ok(a.stopped);
  });
});
test('disconnected USB sends nothing', () => {
  app(a => { a.choose(4); a.confirm('right'); assert.deepEqual(input(a), []); assert.match(a.current.props.text, /Nothing sent/); }, { connected: false });
});
test('disconnect at each stage prevents the next submission without retry', () => {
  for (const stage of ['run-dialog','launcher','startup','command']) {
    app(a => {
      a.choose(0); a.confirm('right');
      assert.equal(input(a).filter(x => x[0] === 'press' && x[1] === 'ENTER').length, ['startup','command'].includes(stage) ? 1 : 0);
      assert.match(a.current.props.text, /No automatic retry/);
      const before = input(a); a.confirm('right'); assert.deepEqual(input(a), before);
    }, {
      onDelay(ms, connected) { return (stage === 'run-dialog' && ms === 750) || (stage === 'startup' && ms === 5000) ? false : connected; },
      onHid(kind, args, connected) { return kind === 'print' && ((stage === 'launcher' && args[0].startsWith('powershell.exe')) || (stage === 'command' && args[0].startsWith('Write-Host'))) ? false : connected; }
    });
  }
});
test('incompatible SDK fails before starting', () => {
  assert.throws(() => app(() => assert.fail('must not start'), { compatible: false }), /needs JS SDK/);
});
test('explicit HID setup initializes the built-in US map', () => {
  const a = app(); assert.ok(a.setupOptions);
  assert.equal(a.setupOptions.vid, 0x046D); assert.equal(a.setupOptions.pid, 0xC529);
  assert.equal(a.setupOptions.layoutPath, undefined);
});
test('commands contain expected local queries and no downloads or host changes', () => {
  const scripts = commands();
  assert.deepEqual(scripts.map(s => (s.match(/Get-CimInstance/g) || []).length), [1,2,1,1,5]);
  for (const s of scripts) {
    assert.doesNotMatch(s, /[\r\n]|EncodedCommand|ExecutionPolicy|Invoke-Expression|Invoke-WebRequest|DownloadString|Start-Process|Out-File|Set-Content|Remove-Item|ComputerName|CimSession/i);
    assert.ok(/^[\x20-\x7e]+$/.test(s));
  }
});

