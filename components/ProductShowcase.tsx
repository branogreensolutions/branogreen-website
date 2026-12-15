import Link from 'next/link';
import { ArrowUpRight, BookOpenCheck, CheckCircle2, Store } from 'lucide-react';

export const PRODUCTS = [
  {
    name: 'BEDU', icon: BookOpenCheck, audience: 'For schools and school groups',
    description: 'Connect academic records, results and everyday school operations in one platform.',
    features: ['Results and custom report cards', 'Attendance, examinations and teacher tools', 'Student, parent and staff access'],
    url: 'https://bedu.ng', enquiry: 'BEDU school onboarding',
    color: 'bg-emerald-50 text-emerald-800',
  },
  {
    name: 'BranoPOS', icon: Store, audience: 'For retailers and multi-branch businesses',
    description: 'Sell, manage stock and monitor your business with an offline-first Windows point-of-sale system.',
    features: ['Checkout, inventory and customer credit', 'Offline sales and local terminals', 'Cloud reporting, backups and insights'],
    url: 'https://pos.branogreen.com', enquiry: 'BranoPOS business onboarding',
    color: 'bg-amber-50 text-amber-900',
  },
] as const;

export default function ProductShowcase({ compact = false }: { compact?: boolean }) {
  return <div className="grid gap-5 md:grid-cols-2">
    {PRODUCTS.map(({ name, icon: Icon, audience, description, features, url, enquiry, color }) =>
      <article key={name} className="flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex items-center gap-4">
          <div className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${color}`}><Icon size={28} aria-hidden="true"/></div>
          <div><h3 className="text-2xl font-black tracking-tight text-slate-950">{name}</h3><p className="mt-1 text-sm font-medium text-slate-600">{audience}</p></div>
        </div>
        <p className="mt-5 leading-7 text-slate-600">{description}</p>
        {!compact && <ul className="mt-5 space-y-3 text-sm text-slate-700">
          {features.map(feature => <li key={feature} className="flex items-start gap-2"><CheckCircle2 size={17} className="mt-0.5 shrink-0 text-emerald-700" aria-hidden="true"/>{feature}</li>)}
        </ul>}
        <div className="mt-auto flex flex-wrap gap-3 pt-7">
          <a href={url} className="btn-primary text-sm">Visit {name}<ArrowUpRight size={16} aria-hidden="true" className="ml-1"/></a>
          <Link href={`/request-quote?division=Information%20Technology&service=${encodeURIComponent(enquiry)}`} className="btn-secondary text-sm">Ask for a demo</Link>
        </div>
      </article>)}
  </div>;
}
