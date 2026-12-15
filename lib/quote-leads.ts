import { randomBytes } from 'node:crypto';
import { mkdir, open, rename, unlink, link, stat, realpath } from 'node:fs/promises';
import path from 'node:path';

export const referencePattern=/^BG-[A-F0-9]{16}$/;
export type LeadPayload=Record<string,string>;

export function leadDirectory():string|null{
 const configured=process.env.QUOTE_LEADS_DIR?.trim();
 if(!configured)return null;
 if(!path.isAbsolute(configured))throw new Error('QUOTE_LEADS_DIR must be an absolute private directory.');
 const directory=path.resolve(configured);
 const relative=path.relative(process.cwd(),directory);
 if(relative===''||(!relative.startsWith('..'+path.sep)&&relative!=='..'&&!path.isAbsolute(relative)))throw new Error('Lead directory must be outside the website checkout.');
 return directory;
}
export function makeReference(){return 'BG-'+randomBytes(8).toString('hex').toUpperCase();}
async function writePrivateFile(file:string,record:unknown){
 const handle=await open(file,'wx',0o600);
 try{await handle.writeFile(JSON.stringify(record)+'\n','utf8');await handle.sync();}finally{await handle.close();}
}
export async function persistLead(directory:string,reference:string,payload:LeadPayload){
 if(!referencePattern.test(reference))throw new Error('Invalid reference');
 await mkdir(directory,{recursive:true,mode:0o700});
 const resolved=await realpath(directory);
 const outside=path.relative(await realpath(process.cwd()),resolved);
 if(outside===''||(!outside.startsWith('..'+path.sep)&&outside!=='..'&&!path.isAbsolute(outside)))throw new Error('Lead directory must resolve outside the checkout.');
 const permissions=await stat(resolved);
 if(!permissions.isDirectory()||(permissions.mode&0o077)!==0)throw new Error('Lead directory permissions must restrict access to the service account.');
 // Commit the complete record atomically. Reference is unpredictable.
 const temporary=path.join(directory,'.'+reference+'.'+randomBytes(6).toString('hex')+'.tmp');
 const destination=path.join(directory,reference+'.json');
 try{await writePrivateFile(temporary,{reference,createdAt:new Date().toISOString(),...payload});await link(temporary,destination);}
 finally{await unlink(temporary).catch(()=>{});}
}
export async function recordNotification(directory:string,reference:string,state:'sent'|'pending'){
 if(!referencePattern.test(reference))throw new Error('Invalid reference');
 const temporary=path.join(directory,'.'+reference+'.notification.'+randomBytes(6).toString('hex')+'.tmp');
 try{await writePrivateFile(temporary,{state,updatedAt:new Date().toISOString()});await rename(temporary,path.join(directory,reference+'.notification.json'));}
 finally{await unlink(temporary).catch(()=>{});}
}
