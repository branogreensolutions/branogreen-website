import QuoteForm from '@/components/QuoteForm';
import { CalendarDays, Mail, Phone } from 'lucide-react';

export const metadata={title:'Request a Quote or Consultation',description:'Request a quotation or technology consultation from Brano Green Solutions for business software, agro supply or green energy projects.'};

export default async function Page({searchParams}:{searchParams:Promise<{division?:string|string[];service?:string|string[]}>}){
 const p=await searchParams;
 return <main><section className="bg-grid py-12 sm:py-20"><div className="container grid gap-9 lg:grid-cols-[.85fr_1.15fr]">
  <div><h1 className="text-4xl font-black tracking-tight sm:text-6xl">Tell us what your business needs.</h1><p className="mt-5 text-lg leading-8 text-slate-700">Share your requirements with the relevant Brano Green division. Our team will review the details and discuss the appropriate next steps.</p>
  <a href="mailto:contact@branogreen.com" className="mt-7 flex items-center gap-3 font-bold text-emerald-800"><Mail size={20}/>contact@branogreen.com</a>
  <a href="tel:+2348055111105" className="mt-4 flex items-center gap-3 font-bold text-emerald-800"><Phone size={20}/>+234 805 511 1105</a>
  <a href="https://wa.me/2348055111105?text=Hello%20Brano%20Green%2C%20I%20would%20like%20to%20arrange%20a%20consultation." className="mt-4 flex items-center gap-3 font-bold text-emerald-800"><CalendarDays size={20}/>Arrange a consultation on WhatsApp</a></div>
  <QuoteForm initialDivision={typeof p.division==='string'?p.division:undefined} initialService={typeof p.service==='string'?p.service:undefined}/>
 </div></section></main>
}
