import Link from 'next/link';
import ProductShowcase from '@/components/ProductShowcase';
export const metadata = { title: 'Software Products', description: 'Explore BEDU school management and BranoPOS offline-first retail software from Brano Green Solutions.' };
export default function Products(){return <main>
  <section className="bg-[#092e28] text-white"><div className="container py-16 sm:py-20"><h1 className="max-w-3xl text-4xl font-black tracking-tight sm:text-6xl">Products built for real business operations.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-50/80">Choose an established product and speak with our team about onboarding, migration, licensing and support.</p></div></section>
  <section className="py-14 sm:py-20"><div className="container"><ProductShowcase/><div className="mt-12 rounded-3xl border border-emerald-200 bg-emerald-50 p-6 sm:p-8"><h2 className="text-2xl font-black">Have unique requirements?</h2><p className="mt-3 max-w-2xl leading-7 text-slate-700">We also develop business-specific software, integrations and AI-powered workflows. Discuss a solution that fits your organization.</p><Link className="btn-primary mt-6" href="/request-quote?division=Information%20Technology&service=Custom%20software%20solution">Discuss a custom solution</Link></div></div></section>
</main>}
