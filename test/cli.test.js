'use strict';
const test=require('node:test');
const A=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const os=require('node:os');
const {spawnSync}=require('node:child_process');
const root=path.join(__dirname,'..');
const bin=path.join(root,'bin','lockscope.cjs');
const a=path.join(root,'examples','before.json'),b=path.join(root,'examples','after.json');
function cli(...args){const result=spawnSync(process.execPath,[bin,...args],{encoding:'utf8',timeout:10000});A.ok(!result.error,result.error?.message);return result}
test('CLI help provides documented exit codes',()=>{let x=cli('--help');A.equal(x.status,0);A.ok(x.stdout.includes('input/usage error = 2'))});
test('CLI summary defaults to private output',()=>{let x=cli(a,b);A.equal(x.status,0);A.ok(x.stdout.includes('Rows: 13 · Review: 9'));A.ok(!x.stdout.includes('@field/renderer'));A.equal(x.stderr,'')});
test('CLI JSON structured output matches core',()=>{let x=cli(a,b,'--format=json'),r=JSON.parse(x.stdout);A.equal(x.status,0);A.equal(r.summary.rows,13);A.equal(r.privacy,'redacted-locations');A.ok(!x.stdout.includes('mirror.invalid'))});
test('CI review gate is opt-in and returns 1 when present',()=>{let x=cli(a,b,'--format=json','--check=review');A.equal(x.status,1);A.equal(JSON.parse(x.stdout).summary.review,9)});
test('CI changed gate returns 1 only when tracked change exists',()=>{A.equal(cli(a,b,'--check=changed').status,1);A.equal(cli(a,a,'--check=changed').status,0);A.equal(cli(a,a,'--check=review').status,0)});
test('CLI Markdown identified opt-in still no raw URLs or integrity',()=>{let x=cli(a,b,'--format=md','--include-names');A.equal(x.status,0);A.ok(x.stderr.includes('review before sharing'));A.ok(x.stdout.includes('node_modules/@field/renderer'));A.ok(!x.stdout.includes('registry.npmjs.org'));A.ok(!x.stdout.includes('NOTREALFIXTURE'))});
test('CLI malformed arguments fail fast',()=>{for(const args of [[],[a],[a,b,'--format=xml'],[a,b,'--unknown'],[a,b,'--check=wrong'],[a,b,'--include-names'],[a,b,'--format=json','--format=md']])A.equal(cli(...args).status,2)});
test('missing file path is not echoed',()=>{let x=cli('/private/missing/KEY_MUST_NOT_BE_ECHOED.json',b);A.equal(x.status,2);A.ok(x.stderr.includes('BEFORE READ_ERROR'));A.ok(!x.stderr.includes('KEY_MUST_NOT_BE_ECHOED'));A.equal(x.stdout,'')});
test('invalid input rejects malformed JSON without echoing',()=>{
  let t=fs.mkdtempSync(path.join(os.tmpdir(),'lockscope-cli-'));try{
    let f=path.join(t,'input.json');fs.writeFileSync(f,'PRIVATE_SECRET_INVALID_JSON');
    let x=cli(a,f);A.equal(x.status,2);A.ok(x.stderr.includes('AFTER INVALID_JSON'));A.ok(!x.stderr.includes('PRIVATE_SECRET'));A.equal(x.stdout,'');
  }finally{fs.rmSync(t,{recursive:true,force:true})}
});
test('CLI UTF-8 validation rejects invalid bytes',()=>{
  let t=fs.mkdtempSync(path.join(os.tmpdir(),'lockscope-cli-'));try{
    let f=path.join(t,'input.json');fs.writeFileSync(f,Buffer.from([0xff,0xff]));
    let x=cli(f,b);A.equal(x.status,2);A.ok(x.stderr.includes('BEFORE INVALID_ENCODING'));
  }finally{fs.rmSync(t,{recursive:true,force:true})}
});
test('CLI byte cap and regular file requirement',()=>{
  let t=fs.mkdtempSync(path.join(os.tmpdir(),'lockscope-cli-'));try{
    let f=path.join(t,'input.json');fs.closeSync(fs.openSync(f,'w'));fs.truncateSync(f,8*1024*1024+1);
    A.ok(cli(f,b).stderr.includes('BEFORE TOO_LARGE'));A.ok(cli(t,b).stderr.includes('NOT_REGULAR_FILE'));
  }finally{fs.rmSync(t,{recursive:true,force:true})}
});
test('CI review gate permits info-only patch comparison',()=>{
  let t=fs.mkdtempSync(path.join(os.tmpdir(),'lockscope-cli-'));try{
    let aa=path.join(t,'a.json'),bb=path.join(t,'b.json');
    fs.writeFileSync(aa,JSON.stringify({lockfileVersion:3,packages:{'':{},'node_modules/demo':{version:'1.0.0'}}}));
    fs.writeFileSync(bb,JSON.stringify({lockfileVersion:3,packages:{'':{},'node_modules/demo':{version:'1.0.1'}}}));
    A.equal(cli(aa,bb,'--check=review').status,0);A.equal(cli(aa,bb,'--check=changed').status,1);
  }finally{fs.rmSync(t,{recursive:true,force:true})}
});
