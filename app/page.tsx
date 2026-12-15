import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Globe2, Laptop, SunMedium, ShieldCheck, Ship, Languages, TrendingUp } from 'lucide-react';
import SectionTitle from '@/components/SectionTitle';
import ProductCard from '@/components/ProductCard';
import ProductShowcase from '@/components/ProductShowcase';
import { agroProducts, exportSteps, markets } from '@/lib/data';

const divisions = [
  { title: 'Information Technology', description: 'Enterprise software, AI, business automation and cloud systems.', href: '/it-solutions', icon: Laptop },
  { title: 'Agro Commodities & Export', description: 'Nigerian agricultural sourcing, domestic supply and international trade.', href: '/agro-export', icon: Globe2 },
  { title: 'Green Energy', description: 'Solar, hybrid power and reliable energy infrastructure.', href: '/green-energy', icon: SunMedium },
];

export default function Home() {
  return <main>
    <section className="overflow-hidden bg-[#092e28] text-white">
      <div className="container grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.05fr_.95fr] lg:py-24">
        <div>
          <p className="font-bold uppercase tracking-[.16em] text-emerald-200 text-xs">Brano Green Solutions Limited</p>
          <h1 className="mt-5 text-4xl font-black leading-[1.04] tracking-tight sm:text-6xl xl:text-[4.5rem]">Technology, trade and energy for growing businesses.</h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-emerald-50/85">We build business software, source Nigerian agricultural commodities and deliver energy solutions. From established enterprises to growing businesses, we help customers take the next step with confidence.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link className="btn-primary !bg-emerald-400 !text-emerald-950" href="/products">Explore our products <ArrowRight className="ml-2" size={18}/></Link>
            <Link className="rounded-full border border-white/25 px-5 py-3.5 font-bold text-white transition hover:bg-white/10" href="/request-quote">Discuss a project</Link>
          </div>
          <p className="mt-8 text-sm font-medium text-emerald-100/75">Based in Kano, Nigeria · Serving businesses locally and internationally</p>
        </div>
        <div className="rounded-[2rem] border border-white/15 bg-white/5 p-4 sm:p-6">
          <h2 className="px-2 pb-4 text-sm font-bold text-emerald-100">Explore our divisions</h2>
          <div className="grid gap-3">
            {divisions.map(({ title, description, href, icon: Icon }) =>
              <Link key={href} href={href} className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-white/10 p-4 transition hover:border-emerald-200/50 hover:bg-white/15 sm:p-5">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-emerald-300/15 text-emerald-100"><Icon size={25} aria-hidden="true"/></span>
                <span className="min-w-0 flex-1"><span className="block text-lg font-bold">{title}</span><span className="mt-1 block text-sm leading-6 text-emerald-50/80">{description}</span></span>
                <ArrowUpRight size={18} className="shrink-0 text-emerald-200" aria-hidden="true"/>
              </Link>)}
          </div>
        </div>
      </div>
    </section>
    <section className="py-16 sm:py-24">
      <div className="container">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-bold uppercase tracking-wider text-emerald-700">Our software products</p><h2 className="mt-3 max-w-3xl text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">Built for the way you work.</h2><p className="mt-4 max-w-2xl leading-7 text-slate-600">Start with a ready-made platform or work with us on a solution tailored to your organization.</p></div>
          <Link href="/products" className="inline-flex items-center gap-2 font-bold text-emerald-800">View products <ArrowRight size={18}/></Link>
        </div>
        <ProductShowcase/>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-6 py-5">
          <div><h3 className="text-lg font-black text-emerald-950">Need a business-specific solution?</h3><p className="mt-1 text-sm leading-6 text-emerald-900">Enterprise automation, document intelligence, reporting and systems integration.</p></div>
          <Link className="btn-secondary text-sm" href="/it-solutions">Explore enterprise services</Link>
        </div>
      </div>
    </section>
    <section className="bg-white py-16 sm:py-20">
      <div className="container">
        <SectionTitle eyebrow="Agricultural supply" title="Source agricultural commodities from Nigeria" body="Explore our products, specifications and domestic or export supply options."/>
        <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{agroProducts.map(p => <ProductCard key={p.slug} {...p}/>)}</div>
      </div>
    </section>
    <section className="py-16 sm:py-20">
      <div className="container grid gap-8 lg:grid-cols-2">
        <div>
          <SectionTitle eyebrow="Export workflow" title="A buyer-friendly export process" body="Confirm your requirements and documentation before shipment."/>
          <ol className="mt-8 grid gap-3">{exportSteps.map((step,i)=><li key={step} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-700 font-bold text-white">{i+1}</span><span className="font-semibold leading-6 text-slate-700">{step}</span></li>)}</ol>
        </div>
        <div className="rounded-3xl border bg-white p-7 sm:p-8">
          <div className="grid gap-6 sm:grid-cols-2">
            {[
              [ShieldCheck, 'Quality and documentation', 'Buyer-specific specifications, sampling and inspection arrangements.'],
              [Ship, 'Global shipping', 'FOB Lagos, with CFR or CIF where agreed.'],
              [TrendingUp, 'Market insights', 'Guides to commodity sourcing, quality requirements and export terms.'],
              [Languages, 'International enquiries', 'Tell us your destination and documentation requirements.'],
            ].map(([Icon,title,body])=>{const ItemIcon=Icon as typeof ShieldCheck;return <div key={String(title)}><ItemIcon className="text-emerald-700" aria-hidden="true"/><h3 className="mt-3 text-lg font-black">{String(title)}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{String(body)}</p></div>})}
          </div>
          <h3 className="mt-8 text-lg font-black">Target export markets</h3><div className="mt-4 flex flex-wrap gap-2">{markets.map(m=><span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-800" key={m}>{m}</span>)}</div>
          <Link href="/agro-export" className="mt-7 inline-flex items-center gap-2 font-bold text-emerald-800">Explore agricultural supply <ArrowRight size={16}/></Link>
        </div>
      </div>
    </section>
    <section className="pb-16 sm:pb-20">
      <div className="container rounded-[2rem] border border-emerald-200 bg-[#e7f5ee] p-7 sm:p-10">
        <div className="flex flex-wrap items-center justify-between gap-5"><div><h2 className="max-w-2xl text-3xl font-black tracking-tight">Let's discuss what your business needs.</h2><p className="mt-3 max-w-2xl leading-7 text-slate-700">Speak with the relevant Brano Green division about your requirements, delivery timelines and support.</p></div><div className="flex flex-wrap gap-3"><Link className="btn-primary" href="/request-quote">Request a consultation</Link><Link className="btn-secondary" href="/company-profile">Company profile</Link></div></div>
      </div>
    </section>
  </main>;
}
