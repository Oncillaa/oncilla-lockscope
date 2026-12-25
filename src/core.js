/* LockScope 1.0 — dependency-free, local npm lockfile comparison. MIT. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory();
  else root.LockScope=factory();
})(typeof globalThis!=='undefined'?globalThis:this,function(){
  'use strict';
  const MAX_BYTES=8*1024*1024, MAX_ENTRIES=50000;
  const TYPES=['dependencies','devDependencies','optionalDependencies','peerDependencies'];
  const FLAGS=['dev','optional','devOptional','peer','inBundle','link','hasInstallScript','hasShrinkwrap'];
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const sorted=x=>x.slice().sort((a,b)=>a<b?-1:a>b?1:0);
  const eq=(a,b)=>a===b;
  function error(code){const e=new Error(code);e.code=code;throw e}
  function validRel(p){
    return typeof p==='string'&&p.length>0&&p.length<=1024&&!p.startsWith('/')&&
      !p.includes('\\')&&!/[:\x00-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(p)&&
      p.split('/').every(x=>x&&x!=='.'&&x!=='..');
  }
  function validName(n){return typeof n==='string'&&n.length<=214&&/^(?:@[A-Za-z0-9._~!-]+\/)?[A-Za-z0-9._~!-]+$/.test(n)&&!n.split('/').some(x=>x==='.'||x==='..'||x==='@.')}
  function semver(s){
    if(typeof s!=='string'||s.length>180) return null;
    const m=/^(0|[1-9]\d{0,14})\.(0|[1-9]\d{0,14})\.(0|[1-9]\d{0,14})(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?(?:\+([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/.exec(s);
    if(!m)return null;
    if(m[4]&&m[4].split('.').some(v=>/^0\d+$/.test(v)))return null;
    return {n:m.slice(1,4).map(Number),pre:m[4]?m[4].split('.'):[],build:m[5]||'',full:s};
  }
  function comparePre(a,b){
    if(!a.length||!b.length) return a.length===b.length?0:(a.length?-1:1);
    for(let i=0;i<Math.max(a.length,b.length);i++){
      if(a[i]===undefined)return -1;
      if(b[i]===undefined)return 1;
      if(a[i]===b[i])continue;
      const an=/^\d+$/.test(a[i]),bn=/^\d+$/.test(b[i]);
      if(an&&bn){if(a[i].length!==b[i].length)return a[i].length>b[i].length?1:-1;return a[i]>b[i]?1:-1}
      if(an!==bn)return an?-1:1;
      return a[i]>b[i]?1:-1;
    } return 0;
  }
  function delta(a,b){
    if(a===b)return {kind:'same',direction:'same'};
    if(a==null||b==null)return {kind:'other',direction:'unknown'};
    const x=semver(a),y=semver(b);
    if(!x||!y)return {kind:'other',direction:'unknown'};
    for(let i=0;i<3;i++)if(x.n[i]!==y.n[i])return {kind:['major','minor','patch'][i],direction:y.n[i]>x.n[i]?'up':'down'};
    const d=comparePre(x.pre,y.pre);
    if(d)return {kind:'pre',direction:d<0?'up':'down'};
    return {kind:'build',direction:'same'};
  }
  function versionLabel(v){
    if(v==null)return '—';
    const s=semver(v);return s?s.full:'[non-semver]';
  }
  function exportVersion(v){
    if(v==null||v==='—')return null;
    const s=semver(v);return s?s.n.join('.')+(s.pre.length?'-[prerelease]':'')+(s.build?'+[build]':''):'[non-semver]';
  }
  function specLabel(s){
    if(typeof s!=='string')return '[non-semver]';
    if(s==='*'||s==='latest'||semver(s))return s;
    // Show normal numeric ranges, never a URL, branch, credential, arbitrary spec, or local path.
    if(s.length<=80&&/^[0-9xXv~^.*<>=| \t-]+$/.test(s)&&/[0-9xX*]/.test(s)) return s;
    return '[non-semver]';
  }
  function source(s,link){
    if(link)return {type:'workspace-link',credential:false,origin:null};
    if(s==null||s==='')return {type:'absent',credential:false,origin:null};
    if(typeof s!=='string')return {type:'unknown',credential:false,origin:null};
    if(/^(?:file:|link:|workspace:|\.\.?[\\/]|[\\/]|[A-Za-z]:[\\/])/i.test(s))return {type:'local',credential:false,origin:null};
    const git=/^(?:git(?:\+|:|@)|github:|gitlab:|bitbucket:|ssh:)/i.test(s);
    let u; try{u=new URL(s.replace(/^git\+/i,''))}catch{}
    const credential=!!(u&&(u.username||u.password||[...u.searchParams.keys()].some(k=>/token|auth|secret|password|signature|api.?key|credential/i.test(k)))) ||
      /[?&](?:access_token|token|password|signature|api[_-]?key)=/i.test(s);
    if(git)return {type:'git',credential,origin:u?.origin??null};
    if(u?.protocol==='https:')return {type:u.hostname.toLowerCase()==='registry.npmjs.org'&&!u.port&&!credential?'npm-registry':'https-external',credential,origin:u.origin};
    if(u?.protocol==='http:')return {type:'http',credential,origin:u.origin};
    return {type:'unknown',credential,origin:null};
  }
  function normalizedValue(v){
    if(v===null||typeof v!=='object')return JSON.stringify(v)??'undefined';
    if(Array.isArray(v))return '['+v.map(normalizedValue).join(',')+']';
    return '{'+sorted(Object.keys(v)).map(k=>JSON.stringify(k)+':'+normalizedValue(v[k])).join(',')+'}';
  }
  function decls(meta){
    const map=new Map();
    for(const kind of TYPES){
      if(!own(meta,kind))continue;
      const d=meta[kind]; if(!object(d))error('INVALID_DECLARATION');
      for(const [name,spec] of Object.entries(d)){
        if(!validName(name)||typeof spec!=='string'||spec.length>4096)error('INVALID_DECLARATION');
        if(!map.has(name))map.set(name,new Map());
        map.get(name).set(kind,spec);
      }
    }return map;
  }
  function normalizedString(x,k){
    if(!own(x,k)||x[k]===null)return null;
    if(typeof x[k]!=='string'||x[k].length>32768)error('INVALID_ENTRY');
    return x[k]||null;
  }
  function booleanField(x,k){
    if(!own(x,k))return false;
    if(typeof x[k]!=='boolean')error('INVALID_ENTRY');
    return x[k];
  }
  function normalizeList(x,k){
    if(!own(x,k))return '[]';
    if(!Array.isArray(x[k])||x[k].some(v=>typeof v!=='string'||v.length>256))error('INVALID_ENTRY');
    return JSON.stringify(sorted([...new Set(x[k])]));
  }
  function normalizeDependencyMap(x,k){
    if(!own(x,k))return '{}';
    const v=x[k];
    if(!object(v))error('INVALID_DECLARATION');
    for(const [name,spec] of Object.entries(v))if(!validName(name)||typeof spec!=='string'||spec.length>4096)error('INVALID_DECLARATION');
    return normalizedValue(v);
  }
  function parsePath(p,meta){
    if(!validRel(p))error('INVALID_PATH');
    const parts=p.split('/'), at=parts.lastIndexOf('node_modules');
    if(at<0){
      const name=validName(meta.name)?meta.name:'[workspace]';
      return {location:p,name,owner:null,depth:0,isWorkspace:true};
    }
    const after=parts.slice(at+1);
    if(after.length!==1&&!(after.length===2&&after[0].startsWith('@')))error('INVALID_PATH');
    const name=after.join('/'); if(!validName(name))error('INVALID_PATH');
    if(after.length===1&&after[0].startsWith('@'))error('INVALID_PATH');
    const depth=parts.filter(s=>s==='node_modules').length;
    return {location:p,name,owner:parts.slice(0,at).join('/'),depth,isWorkspace:false};
  }
  function parseLock(text){
    if(typeof text!=='string')error('READ_ERROR');
    if(text.length>MAX_BYTES||new TextEncoder().encode(text).length>MAX_BYTES)error('TOO_LARGE');
    let raw;try{raw=JSON.parse(text.replace(/^\uFEFF/,''))}catch{error('INVALID_JSON')}
    if(!object(raw))error('INVALID_JSON');
    if(raw.lockfileVersion!==2&&raw.lockfileVersion!==3)error('UNSUPPORTED_VERSION');
    if(!object(raw.packages))error('NO_PACKAGES');
    const keys=Object.keys(raw.packages);
    if(keys.length>MAX_ENTRIES+1)error('TOO_MANY_ENTRIES');
    if(!own(raw.packages,'')||!object(raw.packages['']))error('NO_ROOT');
    const rootDecls=decls(raw.packages['']), entries=new Map(), workspaces=new Map();
    for(const key of keys){
      if(key==='')continue;
      const p=raw.packages[key];
      if(!object(p))error('INVALID_ENTRY');
      const path=parsePath(key,p);
      if(path.isWorkspace)workspaces.set(key,decls(p));
      const flag=Object.fromEntries(FLAGS.map(k=>[k,booleanField(p,k)]));
      const version=normalizedString(p,'version'),resolved=normalizedString(p,'resolved'),integrity=normalizedString(p,'integrity');
      const license=normalizedString(p,'license');
      const deprecated=normalizedString(p,'deprecated');
      const actualName=normalizedString(p,'name');
      const engines=own(p,'engines')?p.engines:null;
      if(engines!==null&&(!object(engines)||Object.entries(engines).some(([k,v])=>k.length>256||typeof v!=='string'||v.length>4096)))error('INVALID_ENTRY');
      const edge=Object.fromEntries(TYPES.map(k=>[k,normalizeDependencyMap(p,k)]));
      const platform=Object.fromEntries(['os','cpu','libc'].map(k=>[k,normalizeList(p,k)]));
      entries.set(key,{
        ...path,version,resolved,integrity,license,deprecated,actualName,
        flag,platform,edge,engineNode:engines&&own(engines,'node')?engines.node:null,engineNpm:engines&&own(engines,'npm')?engines.npm:null,
        source:source(resolved,flag.link),scope:'other'
      });
    }
    for(const p of entries.values()){
      if(p.isWorkspace)p.scope='workspace';
      else if(p.owner===''&&rootDecls.has(p.name))p.scope='root-direct';
      else if(p.owner&&workspaces.has(p.owner)&&workspaces.get(p.owner).has(p.name))p.scope='workspace-direct';
      else if(p.flag.link)p.scope='workspace-link';
    }
    return {lockfileVersion:raw.lockfileVersion,rootDecls,entries,workspaceCount:workspaces.size,
      locationCount:entries.size-workspaces.size,rootCount:rootDecls.size};
  }
  const WATCH=new Set(['version-major','version-downgrade','version-unknown','source-switch','source-external','credential-hint',
    'integrity-lost','integrity-same-version','integrity-missing','install-script-added','license-changed','engine-changed',
    'platform-changed','link-changed','alias-changed','decl-kind','decl-nonsemver','decl-added','decl-removed','deprecated-added']);
  function distinct(a,b){return a!==b}
  function reasons(a,b,d){
    const r=[];const add=x=>{if(!r.includes(x))r.push(x)};
    if(!a){
      add('location-added');
      if(b.flag.hasInstallScript)add('install-script-added');
      if(!b.isWorkspace&&!b.flag.inBundle&&!b.flag.link&&b.source.type!=='npm-registry'&&b.source.type!=='absent')add('source-external');
      if(!b.isWorkspace&&!b.flag.inBundle&&!b.flag.link&&b.source.type==='npm-registry'&&!b.integrity)add('integrity-missing');
      if(b.source.credential)add('credential-hint');
      if(b.deprecated)add('deprecated-added');
      return r;
    }
    if(!b){add('location-removed');return r}
    if(d.kind!=='same'){
      add(d.kind==='major'?'version-major':d.kind==='other'?'version-unknown':'version-'+d.kind);
      if(d.direction==='down')add('version-downgrade');
    }
    if(a.resolved!==b.resolved||a.source.type!==b.source.type){
      if(a.source.type!==b.source.type||a.source.origin!==b.source.origin||a.version===b.version)add('source-switch');
      else add('source-changed');
      if(!b.isWorkspace&&!b.flag.inBundle&&!b.flag.link&&!['npm-registry','absent'].includes(b.source.type))add('source-external');
      if(b.source.credential)add('credential-hint');
    }
    if(a.integrity!==b.integrity){
      if(a.integrity&&!b.integrity)add('integrity-lost');
      else if(!a.integrity&&b.integrity)add('integrity-added');
      else if(a.version===b.version)add('integrity-same-version');
      else add('integrity-changed');
    }
    if(a.flag.hasInstallScript!==b.flag.hasInstallScript)add(b.flag.hasInstallScript?'install-script-added':'install-script-removed');
    if(a.flag.link!==b.flag.link)add('link-changed');
    if(a.flag.hasShrinkwrap!==b.flag.hasShrinkwrap)add('shrinkwrap-changed');
    if(['dev','optional','devOptional','peer','inBundle'].some(k=>a.flag[k]!==b.flag[k]))add('flags-changed');
    if(a.license!==b.license)add('license-changed');
    if(a.deprecated!==b.deprecated)add(b.deprecated&&!a.deprecated?'deprecated-added':'deprecated-changed');
    if(a.actualName!==b.actualName)add('alias-changed');
    if(a.engineNode!==b.engineNode||a.engineNpm!==b.engineNpm)add('engine-changed');
    if(Object.keys(a.platform).some(k=>a.platform[k]!==b.platform[k]))add('platform-changed');
    if(TYPES.some(k=>a.edge[k]!==b.edge[k]))add('edges-changed');
    if(a.scope!==b.scope)add('scope-changed');
    return r;
  }
  function metadataLabel(value){
    if(value===null)return null;
    return /^[A-Za-z0-9 .()+_-]{1,120}$/.test(value)?value:'[complex metadata]';
  }
  function platformLabels(p){
    return Object.fromEntries(Object.entries(p).map(([field,value])=>[
      field,JSON.parse(value).map(v=>/^[!A-Za-z0-9._-]{1,40}$/.test(v)?v:'[complex metadata]')
    ]));
  }
  function edgeCounts(p){
    return Object.fromEntries(TYPES.map(k=>[k,Object.keys(JSON.parse(p.edge[k])).length]));
  }
  function changedEdges(a,b){
    if(!a||!b)return null;
    const differences=[];
    for(const kind of TYPES){
      const x=JSON.parse(a.edge[kind]),y=JSON.parse(b.edge[kind]);
      for(const name of sorted([...new Set([...Object.keys(x),...Object.keys(y)])])){
        if(!own(x,name))differences.push({name,kind,change:'added'});
        else if(!own(y,name))differences.push({name,kind,change:'removed'});
        else if(x[name]!==y[name])differences.push({name,kind,change:'modified'});
      }
    }
    return {count:differences.length,items:differences.slice(0,20)};
  }
  function side(p){
    if(!p)return null;
    return {
      version:versionLabel(p.version),source:p.source.type,
      integrity:p.integrity?'present':'absent',script:p.flag.hasInstallScript,
      license:p.license?'present':'absent',scope:p.scope,
      flags:FLAGS.filter(k=>p.flag[k]),deprecated:!!p.deprecated,
      licenseValue:metadataLabel(p.license),packageName:validName(p.actualName)?p.actualName:(p.actualName?'[complex metadata]':null),
      engines:{node:p.engineNode===null?null:specLabel(p.engineNode),npm:p.engineNpm===null?null:specLabel(p.engineNpm)},
      platform:platformLabels(p.platform),edgeCounts:edgeCounts(p)
    };
  }
  function declarationSide(m){
    if(!m)return null;
    return TYPES.filter(k=>m.has(k)).map(k=>({kind:k,spec:specLabel(m.get(k))}));
  }
  function compareLocks(before,after){
    const rows=[];
    for(const key of sorted([...new Set([...before.entries.keys(),...after.entries.keys()])])){
      const a=before.entries.get(key),b=after.entries.get(key),d=a&&b?delta(a.version,b.version):{kind:'same',direction:'same'};
      const codes=reasons(a,b,d);
      if(!codes.length)continue;
      const p=b??a;
      const scope=[a?.scope,b?.scope].includes('root-direct')?'root-direct':[a?.scope,b?.scope].includes('workspace-direct')?'workspace-direct':p.scope;
      const type=!a?'added':!b?'removed':d.kind!=='same'?'version':'metadata';
      rows.push({id:'location:'+key,location:key,name:p.name,depth:p.depth,scope,type,severity:codes.some(x=>WATCH.has(x))?'review':'info',delta:d,before:side(a),after:side(b),codes,edgeChanges:codes.includes('edges-changed')?changedEdges(a,b):null});
    }
    for(const name of sorted([...new Set([...before.rootDecls.keys(),...after.rootDecls.keys()])])){
      const a=before.rootDecls.get(name),b=after.rootDecls.get(name);
      const codes=[];
      if(!a)codes.push('decl-added');
      else if(!b)codes.push('decl-removed');
      else{
        const ka=TYPES.filter(k=>a.has(k)),kb=TYPES.filter(k=>b.has(k));
        const sameKinds=ka.join()===kb.join();
        if(!sameKinds)codes.push('decl-kind');
        const commonChanged=TYPES.some(k=>a.has(k)&&b.has(k)&&a.get(k)!==b.get(k));
        const valuesChanged=JSON.stringify(sorted([...new Set(a.values())]))!==JSON.stringify(sorted([...new Set(b.values())]));
        if(commonChanged||valuesChanged)codes.push('decl-spec');
      }
      if(!codes.length)continue;
      if(b&&[...b.values()].some(s=>specLabel(s)==='[non-semver]'))codes.push('decl-nonsemver');
      rows.push({id:'contract:'+name,location:null,name,depth:0,scope:'root-declaration',type:'declaration',
        severity:codes.some(x=>WATCH.has(x))?'review':'info',delta:{kind:'same',direction:'same'},
        before:declarationSide(a),after:declarationSide(b),codes});
    }
    rows.sort((a,b)=>(a.severity==='review'?0:1)-(b.severity==='review'?0:1)||(a.name<b.name?-1:a.name>b.name?1:0)||(a.id<b.id?-1:a.id>b.id?1:0));
    const stat={rows:rows.length,review:0,info:0,added:0,removed:0,version:0,metadata:0,declaration:0,rootDirectChanges:0,workspaceRecords:0};
    for(const row of rows){stat[row.severity]++;stat[row.type]++;if(row.scope==='root-direct')stat.rootDirectChanges++;if(row.scope==='workspace')stat.workspaceRecords++}
    const snap=x=>({lockfileVersion:x.lockfileVersion,locations:x.locationCount,workspaceRecords:x.workspaceCount,rootDeclarations:x.rootCount});
    return {schema:1,before:snap(before),after:snap(after),summary:stat,rows};
  }
  function compareTexts(a,b){return compareLocks(parseLock(a),parseLock(b))}
  function exportReport(report,includeNames=false){
    return {
      schema:1,tool:'LockScope 1.0',format:'npm-lock-diff',privacy:includeNames?'identified-locations':'redacted-locations',
      before:report.before,after:report.after,summary:report.summary,
      limits:['selected-lockfile-metadata-only','no-vulnerability-database','no-package-content-or-integrity-validation','no-dependency-graph-resolution','no-url-or-integrity-value-export'],
      rows:report.rows.map((r,i)=>{
        const cv=s=>{
          if(!s)return null;
          if(Array.isArray(s))return s.map(x=>({kind:x.kind})); // Do not export even numeric ranges.
          return {
            version:exportVersion(s.version),source:s.source,integrity:s.integrity,script:s.script,
            license:s.license,scope:s.scope,flags:s.flags.slice(),deprecated:s.deprecated,edgeCounts:{...s.edgeCounts}
          };
        };
        return {
          item:'change-'+String(i+1).padStart(4,'0'),...(includeNames?{name:r.name,location:r.location}:{}),
          scope:r.scope,type:r.type,severity:r.severity,delta:r.delta,codes:r.codes.slice(),edgeChangeCount:r.edgeChanges?.count??null,before:cv(r.before),after:cv(r.after)
        }
      })
    };
  }
  function exportMarkdown(report,includeNames=false){
    const out=exportReport(report,includeNames), esc=s=>String(s??'').replace(/[<>&|\\`\[\]()*!#]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','|':'&#124;'}[c]??'&#'+c.charCodeAt(0)+';')).replace(/\r?\n/g,' ');
    const lines=['# LockScope 1.0 — npm lock diff','', 'Privacy: '+out.privacy,'',
      'Before: '+out.before.locations+' install locations · after: '+out.after.locations,
      'Changes: '+out.summary.rows+' · Review: '+out.summary.review+' · Info: '+out.summary.info,'',
      '| Item | Scope | Type | Attention | Before | After | Tracked changes |',
      '|---|---|---|---|---|---|---|'];
    for(const r of out.rows){
      const label=includeNames?r.name+(r.location?' · '+r.location:''):r.item;
      const describe=v=>{
        if(v==null)return '—';
        if(Array.isArray(v))return v.map(x=>x.kind).join(', ');
        return [v.version??'—',v.source,'integrity '+v.integrity,v.script?'install script':'no install-script flag'].join(' / ');
      };
      lines.push('| '+[label,r.scope,r.type,r.severity,describe(r.before),describe(r.after),r.codes.join(', ')].map(esc).join(' | ')+' |');
    }
    lines.push('','Signals are metadata evidence, not a vulnerability scan or a validation of installed content. Raw resolved URLs and integrity values are omitted.','');
    return lines.join('\n');
  }
  return {MAX_BYTES,MAX_ENTRIES,parseLock,compareLocks,compareTexts,delta,semver,source,specLabel,exportReport,exportMarkdown,validName};
});
