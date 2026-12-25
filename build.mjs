import fs from 'node:fs/promises';
const root=new URL('./',import.meta.url);
const read=name=>fs.readFile(new URL(name,root),'utf8');
const [html,css,core,app,before,after]=await Promise.all([
  'src/index.html','src/style.css','src/core.js','src/app.js','examples/before.json','examples/after.json'
].map(read));
const samples='window.LOCKSCOPE_EXAMPLES='+JSON.stringify({before,after}).replaceAll('<','\\u003c')+';';
const scriptEscape=s=>s.replace(/<\/script/gi,'<\\/script');
const output=html
  .replace('/*__CSS__*/',()=>css)
  .replace('/*__CORE__*/',()=>scriptEscape(core))
  .replace('/*__SAMPLES__*/',()=>samples)
  .replace('/*__APP__*/',()=>scriptEscape(app));
if(output.includes('/*__'))throw Error('Unresolved build marker');
await fs.mkdir(new URL('dist/',root),{recursive:true});
await fs.writeFile(new URL('dist/LockScope.html',root),output);
console.log('Built dist/LockScope.html:',Buffer.byteLength(output),'bytes');
