const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'flipper');
const {actions,groups}=JSON.parse(fs.readFileSync(path.join(dir,'actions.json'),'utf8'));
const header='FlipperOps 0.4.1\n';let data=header;const notices=[];
const metadata=actions.map(a=>{
  const command=a.kind==='tool'?a.command:"Write-Host 'FlipperOps 0.4.1 - Created by Dewald'; "+a.command.replaceAll('FlipperOps 0.4.0','FlipperOps 0.4.1')+"Write-Host 'Finished. Review results above; close this window when done.'";
  if(!/^[\x20-\x7e]+$/.test(command)||command.length>8000)throw Error('Invalid command');
  const offset=data.length;data+=command;
  let sum=0;for(const c of command)sum=(sum+c.charCodeAt(0))%65521;
  if(!notices.includes(a.notice))notices.push(a.notice);
  return [a.label,offset,command.length,sum,a.kind==='tool'?1:0,notices.indexOf(a.notice)];
});
const declarations='let actions = '+JSON.stringify(metadata)+';\nlet groups = '+JSON.stringify(groups.map(g=>[g.label,g.ids]))+';\nlet notices = '+JSON.stringify(notices)+';\nlet pack = '+JSON.stringify({header,size:data.length})+';';
const source=fs.readFileSync(path.join(dir,'menu.template.js'),'utf8').replace(/\r\n/g,'\n').replace('/* CATALOG */',declarations);
if(process.argv.includes('--check')){
 if(fs.readFileSync(path.join(dir,'FlipperOps.js'),'utf8').replace(/\r\n/g,'\n')!==source||fs.readFileSync(path.join(dir,'FlipperOps-0.4.1.dat'),'ascii')!==data)throw Error('Generated files stale');
}else{
 fs.writeFileSync(path.join(dir,'FlipperOps.js'),source);fs.writeFileSync(path.join(dir,'FlipperOps-0.4.1.dat'),data,'ascii');
}
console.log('Menu: '+Buffer.byteLength(source)+' bytes; command data: '+data.length+' bytes');
