// Run only on a trusted server account that can access QUOTE_LEADS_DIR.
import { readdir, readFile, writeFile, rename } from 'node:fs/promises';
import path from 'node:path';
import { randomBytes } from 'node:crypto';
const referencePattern=/^BG-[A-F0-9]{16}$/;
const stages=['new','contacted','qualified','proposal','won','lost'];
const directory=process.env.QUOTE_LEADS_DIR;
if(!directory||!path.isAbsolute(directory))throw new Error('Configure QUOTE_LEADS_DIR (private absolute directory).');
const read=async(file,optional=false)=>{
 try{return JSON.parse(await readFile(path.join(directory,file),'utf8'));}
 catch(e){if(optional&&e.code==='ENOENT')return null;throw e;}
};
const [command='list',reference,stage]=process.argv.slice(2);
if(command==='mark'){
 if(!referencePattern.test(reference||'')||!stages.includes(stage))throw new Error('Use mark BG-REFERENCE new|contacted|qualified|proposal|won|lost');
 await read(reference+'.json');
 const temp=path.join(directory,'.'+reference+'.stage.'+randomBytes(6).toString('hex'));
 await writeFile(temp,JSON.stringify({stage,updatedAt:new Date().toISOString()})+'\n',{flag:'wx',mode:0o600});
 await rename(temp,path.join(directory,reference+'.stage.json'));
 console.log(reference,stage);
}else if(command==='list'||command==='export'){
 const files=(await readdir(directory)).filter(file=>referencePattern.test(file.replace(/\.json$/,''))&&file.endsWith('.json'));
 const records=await Promise.all(files.map(async file=>{
  const lead=await read(file);
  const ref=file.slice(0,-5);
  const notification=await read(ref+'.notification.json',true),status=await read(ref+'.stage.json',true);
  return {...lead,stage:status?.stage||'new',notification:notification?.state||'pending'};
 }));
 records.sort((a,b)=>String(b.createdAt).localeCompare(String(a.createdAt)));
 if(command==='list'){
  console.table(records.map(({reference,createdAt,division,product,stage,notification})=>({reference,createdAt,division,product,stage,notification})));
 }else{
  const keys=['reference','createdAt','stage','notification','division','product','name','email','phone','quantity','incoterm','timeline','message'];
  // Prevent spreadsheet formula injection from customer-provided values.
  const csv=value=>{let s=String(value??'');if(/^[\s\uFEFF]*[=+@-]/.test(s)||/^[\t\r\n]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
  console.log(keys.join(','));
  for(const lead of records) console.log(keys.map(key=>csv(lead[key])).join(','));
 }
}else throw new Error('Use list, export, or mark BG-REFERENCE STAGE');
