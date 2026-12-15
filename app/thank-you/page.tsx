import Link from 'next/link';
export const metadata={title:'Enquiry received',robots:{index:false,follow:false}};
export default async function Thanks({searchParams}:{searchParams:Promise<{reference?:string|string[]}>}){
 const p=await searchParams;
 const reference=typeof p.reference==='string'&&/^BG-[A-F0-9]{16}$/.test(p.reference)?p.reference:null;
 return <main><section className="py-20"><div className="container max-w-3xl text-center"><h1 className="text-4xl font-black tracking-tight sm:text-5xl">Thank you for contacting Brano Green.</h1><p className="mt-6 text-lg leading-8 text-slate-700">Our team will review the details and respond through the contact information you provided.</p>{reference&&<div className="mx-auto mt-7 max-w-md rounded-2xl border border-emerald-200 bg-emerald-50 p-5"><p className="text-sm font-semibold text-emerald-900">Your enquiry reference</p><p className="mt-1 text-xl font-black tracking-wide text-emerald-950">{reference}</p><p className="mt-1 text-sm text-emerald-800">Mention this reference if you contact our team.</p></div>}<Link href="/" className="btn-primary mt-8">Return home</Link></div></section></main>
}
