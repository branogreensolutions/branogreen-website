import { NextResponse } from 'next/server';
import { leadDirectory, makeReference, persistLead, recordNotification } from '../../../lib/quote-leads';

export const runtime='nodejs';
const recipient='contact@branogreen.com';
const limit=20_000;
const divisions=new Set(['Agro Export','Information Technology','Green Energy']);

async function readForm(request:Request){
 if(Number(request.headers.get('content-length'))>limit)return null;
 const body=request.body;
 if(!body)return null;
 const reader=body.getReader(),chunks:Uint8Array[]=[];
 let size=0;
 try{
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>limit){await reader.cancel();return null;}
   chunks.push(value);
  }
 }finally{reader.releaseLock();}
 const bytes=new Uint8Array(size);let offset=0;
 for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.byteLength;}
 return new Response(bytes,{headers:{'content-type':request.headers.get('content-type')||''}}).formData();
}

async function notify(reference:string,payload:Record<string,string>){
 const key=process.env.RESEND_API_KEY,from=process.env.QUOTE_FROM_EMAIL;
 if(!key||!from)return false;
 try {
  const response=await fetch('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(10000),headers:{Authorization:`Bearer ${key}`,'Content-Type':'application/json'},body:JSON.stringify({from,to:[recipient],reply_to:payload.email,subject:`Website enquiry: ${payload.division} [${reference}]`,text:`Reference: ${reference}\n`+Object.entries(payload).map(([k,v])=>`${k}: ${v}`).join('\n')})});
  return response.ok;
 }catch{return false;}
}
export async function POST(request:Request){
 const json=request.headers.get('accept')?.includes('application/json');
 const fail=(error:string,status:number)=>json?NextResponse.json({error},{status}):new NextResponse(error,{status,headers:{'Content-Type':'text/plain; charset=utf-8'}});
 let form:FormData|null;
 try{form=await readForm(request);}catch{return fail('Unable to read enquiry. Please check the form and retry.',400);}
 if(!form)return fail('Enquiry is too long or missing.',413);
 const limits:Record<string,number>={name:150,email:254,phone:50,division:40,product:200,quantity:100,incoterm:20,timeline:100,message:5000};
 const payload:Record<string,string>={};
 if(form.get('website'))return fail('Unable to accept this submission.',400);
 for(const [field,max] of Object.entries(limits)){
  const values=form.getAll(field);
  if(values.length>1||values.some(v=>typeof v!=='string'))return fail('Invalid enquiry fields.',400);
  payload[field]=String(values[0]||'').trim();
  if(payload[field].length>max)return fail('Please shorten your enquiry fields.',400);
 }
 if(!payload.name||!payload.message||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)||/[\r\n]/.test(payload.email))return fail('Please enter your name, a valid email and your requirements.',400);
 if(!divisions.has(payload.division))return fail('Please select a valid division.',400);
 if(payload.division!=='Agro Export')delete payload.incoterm;
 else if(payload.incoterm&&!['Not sure','Local delivery','FOB','CFR','CIF'].includes(payload.incoterm))return fail('Please select valid shipping terms.',400);
 const reference=makeReference();
 let directory:string|null;
 try{directory=leadDirectory();if(directory)await persistLead(directory,reference,payload);}
 catch{console.error('Website enquiry persistence unavailable.');return fail('Online enquiries are temporarily unavailable. Please email contact@branogreen.com.',503);}
 // Backwards compatibility: without a configured store, verified email
 // delivery remains mandatory. With a store, persist first before notifying.
 if(!directory&&(!process.env.RESEND_API_KEY||!process.env.QUOTE_FROM_EMAIL))return fail('Online enquiries are temporarily unavailable. Please email contact@branogreen.com.',503);
 const delivered=await notify(reference,payload);
 if(directory){
  try{await recordNotification(directory,reference,delivered?'sent':'pending');}
  catch{console.error('Could not record enquiry notification status. Check the private lead register.');}
 }else if(!delivered)return fail('Your enquiry could not be sent. Please retry or email contact@branogreen.com.',502);
 return json?NextResponse.json({ok:true,reference}):NextResponse.redirect(new URL('/thank-you?reference='+encodeURIComponent(reference),request.url),303);
}
