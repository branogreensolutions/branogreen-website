'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';

const divisions=['Agro Export','Information Technology','Green Energy'] as const;
type Division=typeof divisions[number];
const copy: Record<Division, {product:string; quantity:string; prompt:string}> = {
  'Agro Export': {product:'Commodity or product',quantity:'Required quantity',prompt:'Describe the commodity, quality specification, delivery location or destination port and preferred delivery timeline.'},
  'Information Technology': {product:'Software or service',quantity:'Organization / project size',prompt:'Describe the business challenge, current systems, expected users or branches, and desired outcomes.'},
  'Green Energy': {product:'Energy solution',quantity:'Site or estimated load',prompt:'Describe your premises, energy requirements, location and intended installation timeline.'},
};

export default function QuoteForm({initialDivision,initialService}:{initialDivision?:string;initialService?:string}){
 const [division,setDivision]=useState<Division>(divisions.includes(initialDivision as Division)?initialDivision as Division:'Information Technology');
 const [product,setProduct]=useState(initialService?.slice(0,200)||'');
 const [pending,setPending]=useState(false);
 const [error,setError]=useState('');
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();
  if(pending) return;
  setPending(true);setError('');
  try {
    const response=await fetch('/api/quote',{method:'POST',body:new FormData(event.currentTarget),headers:{Accept:'application/json'}});
    const data=await response.json();
    if(!response.ok){setError(data.error||'Unable to send. Please email contact@branogreen.com.');return;}
    const query = data.reference ? '?reference='+encodeURIComponent(data.reference) : '';
    window.location.assign('/thank-you'+query);
  }catch{setError('Unable to send. Please try again or email contact@branogreen.com.');}
  finally{setPending(false);}
 }
 return <form onSubmit={submit} action="/api/quote" method="post" className="grid gap-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
   <h2 className="text-xl font-black">Your enquiry</h2>
   <label className="grid gap-2 text-sm font-semibold">Division<select className="input" name="division" value={division} onChange={e=>{setDivision(e.target.value as Division);setProduct('')}}>{divisions.map(d=><option key={d}>{d}</option>)}</select></label>
   <div className="grid gap-4 md:grid-cols-2">
    <label className="grid gap-2 text-sm font-semibold">Full name / company<input className="input" name="name" autoComplete="name" maxLength={150} required/></label>
    <label className="grid gap-2 text-sm font-semibold">Email address<input className="input" name="email" type="email" autoComplete="email" maxLength={254} required/></label>
   </div>
   <label className="grid gap-2 text-sm font-semibold">WhatsApp / phone (optional)<input className="input" name="phone" type="tel" autoComplete="tel" maxLength={50}/></label>
   <div className="grid gap-4 md:grid-cols-2">
     <label className="grid gap-2 text-sm font-semibold">{copy[division].product}<input className="input" name="product" value={product} onChange={e=>setProduct(e.target.value)} maxLength={200}/></label>
     <label className="grid gap-2 text-sm font-semibold">{copy[division].quantity}<input className="input" name="quantity" maxLength={100}/></label>
   </div>
   {division==='Agro Export'&&<label className="grid gap-2 text-sm font-semibold">Shipping terms<select className="input" name="incoterm" defaultValue="Not sure"><option>Not sure</option><option>Local delivery</option><option>FOB</option><option>CFR</option><option>CIF</option></select></label>}
   <label className="grid gap-2 text-sm font-semibold">Preferred timeline (optional)<input className="input" name="timeline" maxLength={100} placeholder="e.g. next quarter"/></label>
   <label className="grid gap-2 text-sm font-semibold">Your requirements<textarea rows={5} className="input min-h-32" name="message" maxLength={5000} required placeholder={copy[division].prompt}/></label>
   <div hidden aria-hidden="true"><label>Leave empty<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
   {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-red-800">{error}</p>}
   <button className="btn-primary disabled:opacity-60" type="submit" disabled={pending}>{pending?'Sending…':'Submit enquiry'}</button>
   <p className="text-sm leading-6 text-slate-600">We use these details to respond to your enquiry. Do not include passwords, bank details or confidential customer records. See our <Link className="underline" href="/privacy">privacy notice</Link> or email <a className="underline" href="mailto:contact@branogreen.com">contact@branogreen.com</a>.</p>
 </form>;
}
