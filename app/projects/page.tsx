import Link from 'next/link';
import ProductShowcase from '@/components/ProductShowcase';
import SectionTitle from '@/components/SectionTitle';
export const metadata={title:'Product & Solution Portfolio',description:'Explore Brano Green products and examples of enterprise software, document intelligence and energy solutions.'};
const examples=[
  { title:'Enterprise workflow automation', detail:'Business-specific portals, role-based workflows, reporting and system integrations.', service:'Enterprise workflow automation' },
  { title:'Document intelligence', detail:'Document extraction, review workflows and evidence-driven processing for complex records. Discuss a tailored demonstration.', service:'Document intelligence' },
  { title:'Business intelligence and dashboards', detail:'Centralized reporting and operational visibility across departments, branches or business units.', service:'Business intelligence' },
  { title:'Energy infrastructure', detail:'Assessment, design and installation of solar and hybrid power systems based on site requirements.', service:'Energy infrastructure', division:'Green Energy' },
];
export default function Page(){return <main>
  <section className="bg-[#092e28] text-white"><div className="container py-16 sm:py-20"><h1 className="max-w-4xl text-4xl font-black tracking-tight sm:text-6xl">See what we build.</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-emerald-50/80">Explore our public platforms and solution capabilities. Detailed client project references may be shared during a consultation where appropriate.</p></div></section>
  <section className="py-14 sm:py-20"><div className="container"><SectionTitle eyebrow="Product portfolio" title="Explore BEDU and BranoPOS"/><div className="mt-8"><ProductShowcase/></div></div></section>
  <section className="bg-white py-14 sm:py-20"><div className="container"><SectionTitle eyebrow="Solution capabilities" title="Custom projects we can discuss" body="These are solution areas, not claims about completed client contracts."/><div className="mt-8 grid gap-5 md:grid-cols-2">{examples.map(item=><article className="rounded-2xl border border-slate-200 p-6" key={item.title}><h3 className="text-xl font-black">{item.title}</h3><p className="mt-3 leading-7 text-slate-600">{item.detail}</p><Link className="mt-5 inline-block font-bold text-emerald-800" href={`/request-quote?division=${encodeURIComponent(item.division||'Information Technology')}&service=${encodeURIComponent(item.service)}`}>Request a discussion →</Link></article>)}</div></div></section>
</main>}
