const test=require('node:test');
const A=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const C=require('../src/core');
const read=name=>fs.readFileSync(path.join(__dirname,'..','examples',name+'.json'),'utf8');
const packageEntry=(v='1.0.0',extra={})=>({version:v,resolved:'https://registry.npmjs.org/demo/-/demo-'+v+'.tgz',integrity:'sha512-SYNTHETIC-DEMO-'+v,...extra});
const lock=(entries={},decls={dependencies:{demo:'^1.0.0'}},ver=3)=>({lockfileVersion:ver,packages:{'':decls,...entries}});
const j=JSON.stringify;
const p=x=>C.parseLock(j(x));
const compare=(a,b)=>C.compareTexts(j(a),j(b));
const row=(r,key='node_modules/demo')=>r.rows.find(x=>x.location===key);
const drow=(r,name='demo')=>r.rows.find(x=>x.type==='declaration'&&x.name===name);
const change=(a,b)=>row(compare(lock({'node_modules/demo':a}),lock({'node_modules/demo':b})));
const code=(r,c)=>A.ok(r.codes.includes(c),r.codes.join(','));
const reject=(x,err)=>A.throws(()=>C.parseLock(typeof x==='string'?x:j(x)),{code:err});

test('synthetic fixture exact totals, not guessed',()=>{
  let r=C.compareTexts(read('before'),read('after'));
  A.deepEqual(r.summary,{rows:13,review:9,info:4,added:1,removed:1,version:4,metadata:3,declaration:4,rootDirectChanges:5,workspaceRecords:1});
  A.deepEqual(r.before,{lockfileVersion:3,locations:9,workspaceRecords:1,rootDeclarations:5});
  A.equal(r.after.locations,9);
});
test('demo same-version source and integrity are explicit',()=>{
  const r=C.compareTexts(read('before'),read('after'));const x=row(r,'node_modules/tiny-cache');
  A.equal(x.severity,'review');code(x,'source-switch');code(x,'integrity-same-version');
  A.equal(x.before.source,'npm-registry');A.equal(x.after.source,'https-external');
});
test('demo direct version, workspace direct and separate declarations',()=>{
  const r=C.compareTexts(read('before'),read('after'));const a=row(r,'node_modules/@field/renderer');
  A.equal(a.scope,'root-direct');A.equal(a.delta.kind,'major');A.equal(a.delta.direction,'up');
  A.equal(row(r,'packages/module/node_modules/tile-stream').scope,'workspace-direct');
  A.deepEqual(drow(r,'test-sketch').codes,['decl-kind']);
});
test('v2 packages wins over legacy dependencies',()=>{
  const x=lock({'node_modules/demo':packageEntry()},undefined,2);
  x.dependencies={demo:{version:'999.0.0'}};
  const actual=p(x);A.equal(actual.entries.get('node_modules/demo').version,'1.0.0');A.equal(actual.lockfileVersion,2);
});
test('whitespace and UTF-8 BOM are supported',()=>A.equal(C.parseLock('\uFEFF '+j(lock())).rootCount,1));
test('reject malformed JSON without echoing',()=>reject('{"PRIVATE":"TOKEN_MUST_NOT_LEAK"', 'INVALID_JSON'));
test('reject arrays, scalar and null',()=>{for(const x of [[],null,9])reject(x,'INVALID_JSON')});
test('reject npm lockfile v1 and unknown versions',()=>{for(const v of [1,4,'3',null])reject(lock({},undefined,v),'UNSUPPORTED_VERSION')});
test('reject missing packages map',()=>reject({lockfileVersion:3},'NO_PACKAGES'));
test('reject hidden lockfile lacking root',()=>reject({lockfileVersion:3,packages:{'node_modules/demo':packageEntry()}},'NO_ROOT'));
test('reject malformed root declaration map',()=>reject(lock({}, {dependencies:[]}), 'INVALID_DECLARATION'));
test('reject malformed root dependency spec',()=>reject(lock({}, {dependencies:{demo:12}}), 'INVALID_DECLARATION'));
test('reject invalid package name injection',()=>reject(lock({}, {dependencies:{'<img src=secret>':'*'}}), 'INVALID_DECLARATION'));
test('reject traversal/absolute/control/backslash path',()=>{
  for(const name of ['../foo','/tmp/foo','C:/secret','node_modules\\foo','node_modules/a\u0000','node_modules/a\u202e','foo//bar','foo/../x','node_modules/a/b']){
    reject(lock({[name]:packageEntry()}),'INVALID_PATH');
  }
});
test('reject non-object package entry',()=>reject(lock({'node_modules/demo':[]}), 'INVALID_ENTRY'));
test('reject non-boolean flag',()=>reject(lock({'node_modules/demo':packageEntry('1.0.0',{hasInstallScript:'true'})}), 'INVALID_ENTRY'));
test('reject unsupported resolved object',()=>reject(lock({'node_modules/demo':packageEntry('1.0.0',{resolved:{url:'hidden'}})}), 'INVALID_ENTRY'));
test('reject unsupported platform metadata',()=>reject(lock({'node_modules/demo':packageEntry('1.0.0',{os:'win32'})}), 'INVALID_ENTRY'));
test('reject unsupported engines metadata',()=>reject(lock({'node_modules/demo':packageEntry('1.0.0',{engines:{node:{v:1}}})}), 'INVALID_ENTRY'));
test('8 MiB byte limit uses encoded text',()=>{reject(' '.repeat(C.MAX_BYTES+1),'TOO_LARGE');reject('é'.repeat(C.MAX_BYTES/2+1),'TOO_LARGE')});
test('more than 50,000 entries rejected',()=>{
  let entries={};for(let i=0;i<50001;i++)entries['node_modules/p'+i]={};
  reject(lock(entries),'TOO_MANY_ENTRIES');
});
test('JSON own-property __proto__ is not inherited',()=>{
  const x=C.parseLock('{"lockfileVersion":3,"packages":{"":{"dependencies":{"__proto__":"1.0.0"}},"node_modules/__proto__":{"version":"1.0.0"}}}');
  A.equal(x.rootDecls.get('__proto__').get('dependencies'),'1.0.0');A.equal(x.entries.get('node_modules/__proto__').scope,'root-direct');A.equal({}.version,undefined)
});
test('valid nested scoped paths separate duplicate locations',()=>{
  let r=p(lock({'node_modules/@a/x':packageEntry(),'node_modules/b/node_modules/@a/x':packageEntry()}));
  A.equal(r.entries.size,2);A.equal(r.entries.get('node_modules/b/node_modules/@a/x').depth,2);
});
test('workspace record and link are distinguishable',()=>{
  const q=p(lock({'packages/core':{name:'core',dependencies:{demo:'*'}},'node_modules/core':{link:true,resolved:'packages/core'},'packages/core/node_modules/demo':packageEntry()},{}));
  A.equal(q.locationCount,2);A.equal(q.workspaceCount,1);
  A.equal(q.entries.get('packages/core').scope,'workspace');
  A.equal(q.entries.get('node_modules/core').scope,'workspace-link');
  A.equal(q.entries.get('packages/core/node_modules/demo').scope,'workspace-direct');
});
test('root declaration does not make arbitrary nested path direct',()=>{
  let x=p(lock({'node_modules/a/node_modules/demo':packageEntry()}));
  A.equal(x.entries.get('node_modules/a/node_modules/demo').scope,'other');
});
test('reordered maps and platform lists do not create noise',()=>{
  const a=packageEntry('1.0.0',{dependencies:{a:'1.0.0',b:'*'},os:['linux','win32']});
  const b={os:['win32','linux'],dependencies:{b:'*',a:'1.0.0'},integrity:a.integrity,resolved:a.resolved,version:a.version};
  A.equal(compare(lock({'node_modules/demo':a}),lock({'node_modules/demo':b})).rows.length,0);
});
test('absent/empty optional maps and lists compare equally',()=>{
   let a=packageEntry(),b={...a,os:[],peerDependencies:{},optionalDependencies:{}};
   A.equal(compare(lock({'node_modules/demo':a}),lock({'node_modules/demo':b})).rows.length,0);
});
test('root version and ignored fields do not imply tracked changes',()=>{
  let a=lock({'node_modules/demo':packageEntry()},{name:'proj',version:'1.0.0'}),b=lock({'node_modules/demo':{...packageEntry(),unknownFlag:3}},{name:'proj',version:'2.0.0'});
  A.equal(compare(a,b).rows.length,0);
});
test('same snapshot does not report existing non-registry issues',()=>{
  let a=lock({'node_modules/demo':packageEntry('1.0.0',{resolved:'http://example.invalid/foo',hasInstallScript:true})});
  A.equal(compare(a,a).rows.length,0);
});
test('new install location includes new lifecycle-script and registry integrity absence flags',()=>{
  let r=compare(lock({}),lock({'node_modules/demo':packageEntry('1.0.0',{hasInstallScript:true,integrity:null})}));
  const x=row(r);A.equal(x.type,'added');A.equal(x.severity,'review');code(x,'install-script-added');code(x,'integrity-missing');
});
test('removed location info no version direction',()=>{
  let x=row(compare(lock({'node_modules/demo':packageEntry()}),lock({})));A.equal(x.type,'removed');A.equal(x.severity,'info');A.equal(x.after,null);
});
test('move remains distinct added and removed location',()=>{
  let a=lock({'node_modules/demo':packageEntry()}),b=lock({'node_modules/a/node_modules/demo':packageEntry()});
  let r=compare(a,b);A.equal(r.summary.added,1);A.equal(r.summary.removed,1);
});
test('root added and removed declarations distinct from locations',()=>{
  let r=compare(lock({}, {dependencies:{demo:'1'}}),lock({}, {dependencies:{other:'1'}}));
  A.equal(r.summary.declaration,2);A.equal(r.summary.added,0);A.equal(r.summary.removed,0);
  code(drow(r),'decl-removed');code(drow(r,'other'),'decl-added');
});
test('move between dependency kinds no false spec change',()=>{
  let r=compare(lock({}, {devDependencies:{demo:'*'}}),lock({}, {dependencies:{demo:'*'}}));
  A.deepEqual(drow(r).codes,['decl-kind']);
});
test('declaration move plus actual range change tracked',()=>{
  let r=compare(lock({}, {devDependencies:{demo:'1'}}),lock({}, {dependencies:{demo:'2'}}));
  A.deepEqual(drow(r).codes,['decl-kind','decl-spec']);
});
test('complex spec redacted even for local UI',()=>{
  let r=compare(lock({}, {dependencies:{}}),lock({}, {dependencies:{demo:'git+https://'+['fixture-user','fixture-password'].join(':')+'@private.invalid/foo'}}));
  const x=drow(r);A.equal(x.after[0].spec,'[non-semver]');code(x,'decl-nonsemver');
});
test('major/minor/patch and downgrades compare numeric',()=>{
  for(const [a,b,k,d] of [['1.2.3','2.0.0','major','up'],['1.2.3','1.10.0','minor','up'],['1.2.3','1.2.2','patch','down'],['10.0.0','2.0.0','major','down']])
    A.deepEqual(C.delta(a,b),{kind:k,direction:d});
});
test('prerelease precedence numeric and stable',()=>{
  for(const [a,b,d] of [['1.0.0-alpha.9','1.0.0-alpha.10','up'],['1.0.0-1','1.0.0-alpha','up'],['1.0.0-alpha','1.0.0-alpha.1','up'],['1.0.0-rc.1','1.0.0','up'],['1.0.0','1.0.0-beta','down']])
    A.deepEqual(C.delta(a,b),{kind:'pre',direction:d});
});
test('build metadata preserves precedence',()=>A.deepEqual(C.delta('1.2.3+a','1.2.3+b'),{kind:'build',direction:'same'}));
test('strict semver invalid leading zeros and arbitrary spec',()=>{
  for(const s of ['01.2.3','1.2.3-a.01','v1.2.3','https://private.invalid','1.2'])A.equal(C.semver(s),null);
  A.equal(C.delta('git://x','git://y').kind,'other');
});
test('lower versions require review without exact content claims',()=>{
  let x=change(packageEntry('1.2.3'),packageEntry('1.2.1'));code(x,'version-downgrade');A.equal(x.severity,'review');
});
test('major upgrades review, ordinary patch informational',()=>{
  A.equal(change(packageEntry('1.0.0'),packageEntry('2.0.0')).severity,'review');
  A.equal(change(packageEntry('1.0.0'),packageEntry('1.0.1')).severity,'info');
});
test('same-version integrity change requires review',()=>{
   let a=packageEntry(),b={...a,integrity:'sha512-NOTREALCHANGED'};
   code(change(a,b),'integrity-same-version');
});
test('integrity lost and gained classified',()=>{
   let a=packageEntry(),b={...a};delete b.integrity;
   code(change(a,b),'integrity-lost');code(change(b,a),'integrity-added');
});
test('source parsed exact host and insecure protocol',()=>{
  A.equal(C.source('https://registry.npmjs.org/f').type,'npm-registry');
  A.equal(C.source('https://registry.npmjs.org.evil.invalid/f').type,'https-external');
  A.equal(C.source('http://registry.npmjs.org/f').type,'http');
  A.equal(C.source('file:../path').type,'local');
  A.equal(C.source('git+https://git.example.invalid/a#sha').type,'git');
  A.equal(C.source('packages/a',true).type,'workspace-link');
});
test('same-version source moved across host requires review',()=>{
  let a=packageEntry(),b={...a,resolved:'https://another.invalid/demo.tgz'};
  let x=change(a,b);code(x,'source-switch');code(x,'source-external');A.equal(x.after.source,'https-external');
});
test('source credential hint only exposes boolean',()=>{
  let r=change(packageEntry(),packageEntry('1.0.0',{resolved:'https://'+['fixture-user','supersecret'].join(':')+'@private.invalid/a?'+['token','TOKENHIDDEN'].join('=')+''}));
  code(r,'credential-hint');A.ok(!j(r).includes('supersecret'));A.ok(!j(r).includes('TOKENHIDDEN'));A.ok(!j(r).includes('private.invalid'));
});
test('license/engine/platform metadata comparison and UI values',()=>{
  let a=packageEntry('1.0.0',{license:'MIT',engines:{node:'>=18'},os:['win32']});
  let b={...a,license:'Apache-2.0',engines:{node:'>=20'},os:['linux','win32']};
  let x=change(a,b);
  for(const c of ['license-changed','engine-changed','platform-changed'])code(x,c);
  A.equal(x.before.licenseValue,'MIT');A.equal(x.after.licenseValue,'Apache-2.0');A.equal(x.after.engines.node,'>=20');A.deepEqual(x.after.platform.os,['linux','win32']);
});
test('metadata flag changes and alias tracked',()=>{
  const a=packageEntry(),b={...a,dev:true,link:true,hasShrinkwrap:true,name:'alias-demo'};let x=change(a,b);for(const c of ['link-changed','flags-changed','alias-changed','shrinkwrap-changed'])code(x,c);
});
test('declared edges report names but never specs; sample cap 20',()=>{
  const old=packageEntry('1.0.0',{dependencies:{one:'1',two:'2'}});
  const next=packageEntry('1.0.0',{dependencies:{one:'9',three:'git+https://'+['fixture-user','fixture-password'].join(':')+'@private.invalid/a'}});
  const x=change(old,next);A.equal(x.edgeChanges.count,3);A.deepEqual(x.edgeChanges.items.map(x=>[x.name,x.change]),[['one','modified'],['three','added'],['two','removed']]);
  A.ok(!j(x).includes('private.invalid'));
  let dep={};for(let i=0;i<25;i++)dep['item'+i]='*';
  let y=change(packageEntry(),packageEntry('1.0.0',{dependencies:dep}));
  A.equal(y.edgeChanges.count,25);A.equal(y.edgeChanges.items.length,20);
});
test('default exports redact all paths, names, URL, integrity, specs, and sensitive metadata',()=>{
  const a=lock({'node_modules/private-package':packageEntry('1.0.0',{license:'MY_PRIVATE_LICENSE',engines:{node:'>=18'},dependencies:{'private-edge':'*'}})},{dependencies:{'private-package':'1.0.0'}});
  const b=lock({'node_modules/private-package':packageEntry('1.0.1',{resolved:'https://'+['fixture-user','fixture-password'].join(':')+'@private.invalid/t?'+['token','X_SECRET_TOKEN'].join('=')+'',integrity:'SECRET_HASH',license:'MY_PRIVATE_LICENSE_2',engines:{node:'>=20'},dependencies:{'private-edge2':'*'}})},{dependencies:{'private-package':'git+https://secret-spec.invalid/a'}});
  const report=compare(a,b),out=j(C.exportReport(report)),md=C.exportMarkdown(report);
  for(const str of ['private-package','private-edge','private.invalid','X_SECRET_TOKEN','SECRET_HASH','MY_PRIVATE_LICENSE','secret-spec','>=20','node_modules']){
    A.ok(!out.includes(str),str);A.ok(!md.includes(str),str);
  }
  A.equal(C.exportReport(report).privacy,'redacted-locations');
});
test('identified export only opts into names/paths, still omits raw values',()=>{
  let a=lock({'node_modules/private-candidate':packageEntry('1.0.0')});
  let b=lock({'node_modules/private-candidate':packageEntry('1.1.0-hidden-pre+private-build',{resolved:'https://'+['fixture-user','fixture-password'].join(':')+'@private.invalid/a',integrity:'RAW_INTEGRITY'})});
  let out=j(C.exportReport(compare(a,b),true));
  A.ok(out.includes('node_modules/private-candidate'));for(const s of ['hidden-pre','private-build','private.invalid','RAW_INTEGRITY','username:secret'])A.ok(!out.includes(s),s)
});
test('markdown identifiers are escaped, not interpreted as HTML',()=>{
  let a=lock(),b=lock({'packages/<img>|x':{name:'workspace'}});
  let md=C.exportMarkdown(compare(a,b),true);A.ok(md.includes('&lt;img&gt;&#124;x'));A.ok(!md.includes('<img>'));
});
test('export numerically equivalent semver labels only, no raw prerelease',()=>{
  let a=lock({'node_modules/demo':packageEntry('1.0.0-a1')});
  let b=lock({'node_modules/demo':packageEntry('1.0.0-SECRET+PRIVATE')});
  const out=C.exportReport(compare(a,b));A.equal(out.rows[0].after.version,'1.0.0-[prerelease]+[build]');
});
test('sorting stable independent of snapshot key insertion',()=>{
  let entries={'node_modules/z':packageEntry(),'node_modules/a':packageEntry(),'node_modules/b':packageEntry('2.0.0',{hasInstallScript:true})};
  let b=lock(entries),reordered=lock(Object.fromEntries(Object.entries(entries).reverse()));
  A.deepEqual(C.exportReport(compare(lock(),b)),C.exportReport(compare(lock(),reordered)));
});
test('large realistic snapshot 2,000 entries and exact one changed',()=>{
  let a={},b={};for(let i=0;i<2000;i++){const k='node_modules/p'+i;a[k]=packageEntry();b[k]=packageEntry(i===127?'1.0.1':'1.0.0')}
  let r=compare(lock(a,{}),lock(b,{}));A.equal(r.before.locations,2000);A.equal(r.summary.rows,1);A.equal(r.rows[0].location,'node_modules/p127');
});
test('actual npm 11 generated package-lock v2/v3 with local tarball and workspace',()=>{
  const readActual=n=>fs.readFileSync(path.join(__dirname,'..','examples','npm-generated',n+'.json'),'utf8');
  for(const suffix of ['', '-v2']){
    const r=C.compareTexts(readActual('before'+suffix),readActual('after'+suffix));
    A.equal(r.before.lockfileVersion,suffix?2:3);A.equal(r.before.locations,2);A.equal(r.before.workspaceRecords,1);
    A.equal(r.summary.rows,3);A.equal(r.summary.review,2);A.equal(r.summary.version,2);A.equal(r.summary.declaration,1);
    const tar=row(r,'node_modules/@lockscope/demo');A.equal(tar.before.source,'local');A.equal(tar.after.source,'local');code(tar,'install-script-added');
    A.equal(row(r,'packages/panel').scope,'workspace');code(drow(r,'@lockscope/demo'),'decl-nonsemver');
  }
});
test('Markdown includes redacted version and integrity comparison, not raw identity',()=>{
  let a=lock({'node_modules/private-name':packageEntry('1.0.0')});
  let b=lock({'node_modules/private-name':packageEntry('2.0.0-PRIVATE',{integrity:'FIXTURE_INTEGRITY_VALUE'})});
  let md=C.exportMarkdown(compare(a,b));
  A.ok(md.includes('1.0.0'));A.ok(md.includes('2.0.0-&#91;prerelease&#93;'));A.ok(md.includes('integrity present'));
  for(const s of ['private-name','PRIVATE','FIXTURE_INTEGRITY_VALUE'])A.ok(!md.includes(s));
});
test('actual name metadata is local evidence only, even when identified export is enabled',()=>{
  let a=lock({'node_modules/demo':packageEntry('1.0.0',{name:'old-alias'})}),b=lock({'node_modules/demo':packageEntry('1.0.0',{name:'new-alias'})});
  let r=compare(a,b);A.equal(row(r).before.packageName,'old-alias');A.equal(row(r).after.packageName,'new-alias');
  let out=j(C.exportReport(r,true));A.ok(!out.includes('old-alias'));A.ok(!out.includes('new-alias'));
});
