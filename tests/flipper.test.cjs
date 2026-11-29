const { test } = require('node:test');
const assert = require('node:assert/strict');
const { app, commands, manifest, source } = require('./flipper-harness.cjs');
const input = a => a.actions.filter(x => x[0] === 'print' || x[0] === 'press');
const select = (a, section = 0, index = 0) => { a.choose(section); a.pick(index); };
test('silent startup, five sections and clean exit', () => {
  const a = app(a => { assert.equal(a.current, a.views[0]); assert.deepEqual(input(a), []); a.choose(6); assert.ok(a.stopped); });
  assert.equal(a.views[0].children.length, 7);
  assert.equal(a.views.length,4); assert.ok(!a.imports.includes('badusb')); assert.ok(!a.imports.includes('storage')); assert.equal(a.reads,0);
  assert.deepEqual(a.actions, []);
});
test('all 28 actions show confirmation and send exactly their own command', () => {
  const catalog = manifest(); assert.equal(catalog.length, 28);
  for (const item of catalog) {
    app(a => {
      select(a, item.section, item.index); assert.deepEqual(input(a), []);
      assert.equal(a.current.props.header, item.label); assert.equal(a.current.props.right, 'Run');
      a.confirm('right'); const sent = input(a);
      assert.deepEqual(sent.slice(0,2), [['press','GUI','r'], ['press','CTRL','a']]);
      if (item.kind === 'ps') {
        assert.deepEqual(sent[2], ['print','powershell.exe -NoLogo -NoProfile -NoExit',20]);
        assert.deepEqual(sent[3], ['press','ENTER']); assert.equal(sent.slice(4,-1).map(x=>x[1]).join(''),item.command); assert.ok(sent.slice(4,-1).every(x=>x[0]==='print'&&x[2]===5&&x[1].length<=256));
      } else {
        assert.deepEqual(sent[2], ['print',item.command,20]); assert.equal(sent.length, 4);
        assert.deepEqual(a.actions.filter(x => x[0] === 'delay'), [['delay',1500],['delay',750]]);
      }
      assert.deepEqual(sent.at(-1), ['press','ENTER']);
      a.confirm('right'); assert.deepEqual(input(a), sent);
    });
  }
});
test('Cancel, Back and status return to the correct submenu', () => {
  for (let section = 0; section < 5; section++) {
    app(a => {
      select(a, section); a.confirm('left'); assert.equal(a.current, a.views[1]);
      a.pick(0); a.back(); assert.equal(a.current, a.views[1]);
      assert.deepEqual(input(a), []);
      a.pick(0); a.confirm('right'); a.menu(); assert.equal(a.current, a.views[1]);
      a.back(); assert.equal(a.current, a.views[0]); a.back(); assert.ok(a.stopped);
    });
  }
});
test('help, invalid indices and unrelated buttons do not launch', () => {
  app(a => {
    a.choose(-1); a.choose(99); a.choose(0.5); a.choose(5); a.menu();
    a.choose(0); a.pick(-1); a.pick(99); a.pick(0.5); a.pick(0); a.confirm('center');
    a.confirm('left'); a.confirm('right'); assert.deepEqual(input(a), []);
  });
});
test('disconnected USB sends nothing in every category', () => {
  for (let section = 0; section < 5; section++) {
    app(a => { select(a,section); a.confirm('right'); assert.deepEqual(input(a), []); assert.match(a.current.props.text,/Nothing sent/); }, { connected: false });
  }
});
test('disconnect at each PowerShell stage prevents further submission', () => {
  for (const stage of ['run-dialog','launcher','startup','command']) {
    app(a => {
      select(a); a.confirm('right');
      assert.equal(input(a).filter(x=>x[0]==='press'&&x[1]==='ENTER').length, ['startup','command'].includes(stage)?1:0);
      assert.match(a.current.props.text,/No automatic retry/); const before=input(a);
      a.confirm('right'); assert.deepEqual(input(a),before);
    }, {
      onDelay(ms,connected) { return (stage==='run-dialog'&&ms===750)||(stage==='startup'&&ms===5000)?false:connected; },
      onHid(kind,args,connected) { return kind==='print'&&((stage==='launcher'&&args[0].startsWith('powershell.exe'))||(stage==='command'&&args[0].startsWith('Write-Host')))?false:connected; }
    });
  }
});
test('tool launch disconnect suppresses Enter', () => {
  app(a=>{select(a,3); a.confirm('right'); assert.equal(input(a).filter(x=>x[1]==='ENTER').length,0);}, {onHid(kind,args,connected){return kind==='print'?false:connected;}});
});
test('network probes are separate from both aggregate local checks', () => {
  const m=manifest();
  for (const item of m.filter(x=>x.section<2)) assert.doesNotMatch(item.command,/Test-Connection|Test-NetConnection|Resolve-DnsName/);
  for (const item of m.filter(x=>x.section===2&&x.index>0)) assert.match(item.notice,/Sends network traffic/);
  assert.match(m[12].notice,/example.com/); assert.match(m[13].notice,/example.com:443/);
});
test('Windows tool shortcuts are a fixed allowlist', () => {
  assert.deepEqual(manifest().filter(x=>x.kind==='tool').map(x=>x.command), ['taskmgr.exe','eventvwr.msc','services.msc','devmgmt.msc','resmon.exe','ncpa.cpl']);
});
test('incompatible SDK fails before starting', () => {
  assert.throws(()=>app(()=>assert.fail('must not start'),{compatible:false}),/needs JS SDK/);
});
test('explicit setup preserves built-in keyboard mapping', () => {
  const a=app(a=>{select(a);a.confirm('right');}); assert.ok(a.setupOptions); assert.equal(a.setupOptions.vid,0x046D); assert.equal(a.setupOptions.pid,0xC529); assert.equal(a.setupOptions.layoutPath,undefined);
});
test('legacy diagnostics remain available; commands are plain single-line text', () => {
  assert.deepEqual(commands().map(s=>(s.match(/Get-CimInstance/g)||[]).length),[1,2,1,1,5]);
  for (const item of manifest()) {
    assert.doesNotMatch(item.command,/[\r\n]|EncodedCommand|ExecutionPolicy|Invoke-Expression|Invoke-WebRequest|DownloadString|Start-Process|Out-File|Set-Content|Remove-Item|CimSession/i);
    assert.ok(/^[\x20-\x7e]+$/.test(item.command));
  }
});


test('report writes are opt-in and Windows health has no network probes', () => {
  const m=manifest();
  for (const item of m.filter(x=>x.section===4)) assert.doesNotMatch(item.command,/Test-Connection|Test-NetConnection|Resolve-DnsName/);
  const report=m.find(x=>x.label==='Save local report');
  assert.match(report.notice,/Writes report on PC/);
  assert.match(report.command,/FileMode]::CreateNew/);
  assert.ok(report.command.length<8000, 'single-line input stays below 8000 characters');
  for (const item of m.filter(x=>x!==report)) assert.doesNotMatch(item.command,/IO.File|StreamWriter|CreateDirectory/);
  app(a=>{select(a,4,4);a.confirm('left');assert.deepEqual(input(a),[]);});
});

test('missing, corrupt, truncated or unseekable command data sends nothing',()=>{
 for(const failure of ['missing','corrupt','shortRead','seekFailure']){
  const a=app(a=>{select(a);a.confirm('right');assert.deepEqual(input(a),[]);assert.match(a.current.props.text,/Nothing sent/);},{[failure]:true});
  assert.equal(a.opened,false);assert.equal(a.setupOptions,undefined);
 }
});
test('file read failure during send suppresses final Enter and releases resources',()=>{
 const a=app(a=>{select(a);a.confirm('right');assert.equal(input(a).filter(x=>x[0]==='press'&&x[1]==='ENTER').length,1);assert.match(a.current.props.text,/interrupted/);},{shortDuringSend:true});
 assert.equal(a.opened,false);assert.deepEqual(a.actions.slice(-2),[['release'],['quit']]);
});
test('menus reuse four views over repeated navigation and send cycles',()=>{
 const a=app(a=>{for(let cycle=0;cycle<10;cycle++){for(let group=0;group<5;group++){select(a,group);a.confirm('right');a.menu();a.back();}}});
 assert.equal(a.views.length,4);assert.equal(a.opened,false);
 assert.equal(a.actions.filter(x=>x[0]==='setup').length,50);
 assert.equal(a.actions.filter(x=>x[0]==='quit').length,50);
});

test('startup source stays small and has no embedded diagnostic bodies',()=>{assert.ok(Buffer.byteLength(source)<8500);assert.doesNotMatch(source,/Get-CimInstance|Get-WinEvent|Test-NetConnection|IO.StreamWriter/);});

test('new membership, time and policy checks are passive and separately confirmed',()=>{
 const m=manifest().slice(25);
 assert.equal(m.length,3);
 for(const item of m){
  assert.match(item.notice,/No network requests/);
  assert.doesNotMatch(item.command,/Test-ComputerSecureChannel|nltest|dsregcmd|w32tm|Get-AD|Set-Item|Restart-Service|Reset-|Clear-Tpm|Get-Credential/);
  app(a=>{select(a,item.section,item.index);a.confirm('left');assert.deepEqual(input(a),[]);});
 }
 assert.match(m[0].command,/Select-Object PartOfDomain,DomainRole/);
 assert.match(m[1].command,/Select-Object Status,StartType/);
 assert.match(m[2].command,/policy unknown/);
});
