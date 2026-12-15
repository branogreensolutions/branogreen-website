import Link from 'next/link';
export const metadata={title:'Website Privacy Notice',description:'How Brano Green handles enquiries submitted through its corporate website.'};
export default function Privacy(){return <main className="py-12 sm:py-20"><div className="container max-w-3xl"><h1 className="text-4xl font-black tracking-tight">Website privacy notice</h1><div className="prose-lite mt-6 space-y-4">
<p>This notice describes the information submitted through the Brano Green corporate website enquiry form. The individual BEDU and BranoPOS platforms have their own product-specific data and account arrangements.</p>
<h2>Information you provide</h2><p>We receive the name or company, email address, optional telephone number, requested service or product and enquiry details you submit. Please do not send passwords, government identifiers, payment credentials or other confidential records through this form.</p>
<h2>How enquiries are handled</h2><p>Our team uses this information to respond to your request, prepare quotations and discuss relevant services. Enquiries may be stored in a restricted internal lead register and shared with the appropriate Brano Green team. An email delivery service is used to notify the team.</p>
<h2>Contact and follow-up</h2><p>For questions about your enquiry, correcting information you provided, or requesting deletion where appropriate, contact <a className="underline" href="mailto:contact@branogreen.com">contact@branogreen.com</a>.</p>
</div><Link href="/request-quote" className="btn-secondary mt-8">Back to enquiry form</Link></div></main>}
