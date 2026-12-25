#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const C=require('../src/core');
const HELP=`LockScope 1.0 — local npm lockfile diff
Usage:
  node bin/lockscope.cjs BEFORE.json AFTER.json [--format=summary|json|md]
                         [--check=review|changed] [--include-names]

Default: readable aggregate summary; no names or paths.
--format=json or md       Export redacted structured report.
--include-names           Include package names + relative paths in JSON/MD only.
--check=review            Exit 1 if any review-priority change is present.
--check=changed           Exit 1 if any tracked change is present.
Otherwise exit 0 after a completed comparison; input/usage error = 2.
No installation, external requests or file writes.
`;
function fail(code){process.stderr.write('LockScope: '+code+'\n');process.exitCode=2}
function readLocal(p){
  let fd;
  try{
    fd=fs.openSync(p,fs.constants.O_RDONLY|(fs.constants.O_NONBLOCK??0));
    const st=fs.fstatSync(fd);
    if(!st.isFile())throw Object.assign(new Error(),{code:'NOT_REGULAR_FILE'});
    if(st.size>C.MAX_BYTES)throw Object.assign(new Error(),{code:'TOO_LARGE'});
    // Bound the actual read as well as file size; a file could grow after stat().
    const buf=Buffer.alloc(C.MAX_BYTES+1);let n=0;
    while(n<buf.length){
      const size=fs.readSync(fd,buf,n,buf.length-n,null);if(size===0)break;n+=size;
    }
    if(n>C.MAX_BYTES)throw Object.assign(new Error(),{code:'TOO_LARGE'});
    try{return new TextDecoder('utf-8',{fatal:true}).decode(buf.subarray(0,n))}
    catch{throw Object.assign(new Error(),{code:'INVALID_ENCODING'})}
  }finally{if(fd!==undefined)fs.closeSync(fd)}
}
function main(args){
  if(args.length===1&&['--help','-h'].includes(args[0])){process.stdout.write(HELP);return}
  let names=false,format='summary',gate=null;const files=[];
  const flags=new Set();let positionalOnly=false;
  for(const a of args){
    if(a==='--'&&!positionalOnly){positionalOnly=true;continue}
    let key=positionalOnly?null:a.startsWith('--format=')?'format':a.startsWith('--check=')?'check':a==='--include-names'?'names':null;
    if(key){
      if(flags.has(key))return fail('DUPLICATE_OPTION');flags.add(key);
      if(key==='format')format=a.slice(9);
      if(key==='check')gate=a.slice(8);
      if(key==='names')names=true;
    }else if(!positionalOnly&&a.startsWith('-'))return fail('UNKNOWN_OPTION');
    else files.push(a);
  }
  if(files.length!==2||!['summary','json','md'].includes(format)||gate!==null&&!['review','changed'].includes(gate)||names&&format==='summary')return fail('USAGE_ERROR (see --help)');
  let snapshots=[];
  for(let i=0;i<2;i++){
    try{snapshots.push(C.parseLock(readLocal(files[i])))}
    catch(e){
      // Never echo raw parser exceptions or the user's filesystem location.
      const allow=new Set(['NOT_REGULAR_FILE','TOO_LARGE','INVALID_ENCODING','READ_ERROR','INVALID_JSON','UNSUPPORTED_VERSION','NO_PACKAGES','TOO_MANY_ENTRIES','NO_ROOT','INVALID_DECLARATION','INVALID_PATH','INVALID_ENTRY']);
      return fail((i===0?'BEFORE':'AFTER')+' '+(allow.has(e.code)?e.code:'READ_ERROR'));
    }
  }
  const r=C.compareLocks(...snapshots);
  if(names)process.stderr.write('LockScope: names/relative paths included; review before sharing.\n');
  if(format==='json')process.stdout.write(JSON.stringify(C.exportReport(r,names),null,2)+'\n');
  else if(format==='md')process.stdout.write(C.exportMarkdown(r,names));
  else{
    const s=r.summary;
    process.stdout.write([
      'LockScope 1.0 — tracked npm lockfile changes',
      'Install locations A → B: '+r.before.locations+' → '+r.after.locations,
      'Workspace records A → B: '+r.before.workspaceRecords+' → '+r.after.workspaceRecords,
      'Rows: '+s.rows+' · Review: '+s.review+' · Info: '+s.info,
      'Added: '+s.added+' · Removed: '+s.removed+' · Versions: '+s.version+' · Metadata: '+s.metadata+' · Root declarations: '+s.declaration,
      'No package content, vulnerability or installation verification. Use --format=json for detailed redacted output.',
      ''
    ].join('\n'));
  }
  if((gate==='review'&&r.summary.review>0)||(gate==='changed'&&r.summary.rows>0))process.exitCode=1;
}
main(process.argv.slice(2));
