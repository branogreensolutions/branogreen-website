const ts=require('typescript'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
require.extensions['.ts']=(mod,filename)=>mod._compile(ts.transpileModule(fs.readFileSync(filename,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022,esModuleInterop:true}}).outputText,filename);
const {POST}=require('../app/api/quote/route.ts');
const temp=fs.mkdtempSync(path.join(os.tmpdir(),'branogreen-leads-'));
function request(fields={}){const f=new FormData();Object.entries({name:'Test Buyer',email:'buyer@example.com',message:'Please quote',division:'Agro Export',...fields}).forEach(([k,v])=>f.set(k,v));return new Request('http://localhost/api/quote',{method:'POST',body:f,headers:{Accept:'application/json'}})}
async function result(req,status){const res=await POST(req);assert.equal(res.status,status);return await res.json()}
(async()=>{
 delete process.env.RESEND_API_KEY;delete process.env.QUOTE_FROM_EMAIL;delete process.env.QUOTE_LEADS_DIR;
 await result(request(),503);
 await result(request({email:'invalid'}),400);
 await result(request({website:'spam'}),400);
 await result(request({message:'a'.repeat(5001)}),400);
 await result(request({message:'a'.repeat(20001)}),413);
 const f=new FormData();f.append('name','one');f.append('name','two');await result(new Request('http://localhost/api/quote',{method:'POST',body:f,headers:{Accept:'application/json'}}),400);
 process.env.RESEND_API_KEY='test';process.env.QUOTE_FROM_EMAIL='Website <website@branogreen.com>';
 global.fetch=async(url,options)=>{const body=JSON.parse(options.body);assert.deepEqual(body.to,['contact@branogreen.com']);assert.equal(body.reply_to,'buyer@example.com');assert.match(body.subject,/BG-[A-F0-9]{16}/);return new Response('{}',{status:200})};
 const mail=await result(request(),200);assert.match(mail.reference,/^BG-[A-F0-9]{16}$/);
 global.fetch=async()=>new Response('{}',{status:500});await result(request(),502);
 global.fetch=async()=>{throw new Error('network')};await result(request(),502);
 // Durable storage wins over notification failure. No public lookup endpoint.
 process.env.QUOTE_LEADS_DIR=temp;
 const stored=await result(request({division:'Information Technology',incoterm:'FOB',timeline:'next quarter',name:'=2+2'}),200);
 const lead=JSON.parse(fs.readFileSync(path.join(temp,stored.reference+'.json'),'utf8'));
 assert.equal(lead.reference,stored.reference);assert.equal(lead.timeline,'next quarter');assert.equal(lead.name,'=2+2');assert.ok(!('incoterm' in lead));
 assert.equal(fs.statSync(path.join(temp,stored.reference+'.json')).mode&0o777,0o600);
 assert.equal(JSON.parse(fs.readFileSync(path.join(temp,stored.reference+'.notification.json'),'utf8')).state,'pending');
 const cli=(...args)=>execFileSync(process.execPath,['scripts/leads.mjs',...args],{encoding:'utf8',env:process.env});
 assert.match(cli('list'),new RegExp(stored.reference));cli('mark',stored.reference,'qualified');assert.match(cli('list'),/qualified/);
 assert.match(cli('export'),/"'=2\+2"/);
 const second=await result(request({division:'Green Energy'}),200);assert.notEqual(second.reference,stored.reference);
 global.fetch=async()=>new Response('{}',{status:200});
 const sent=await result(request(),200);assert.equal(JSON.parse(fs.readFileSync(path.join(temp,sent.reference+'.notification.json'),'utf8')).state,'sent');
 process.env.QUOTE_LEADS_DIR=path.join(process.cwd(),'public');await result(request(),503);
 console.log('PASS: validation, provider failure, durable persistence, permissions, reference, conditional fields, lead tracking and CSV safety');
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(temp,{recursive:true,force:true}));
