import PageHeader from '@/components/PageHeader';
import QuoteBuilder from '@/components/QuoteBuilder';
import { getSession } from '@/lib/auth';
import { getQuote } from '@/lib/quotes';

export const metadata = { title: 'Get Instant Quote' };

// Anyone can build a quotation; login/register (popup) is asked when saving or requesting it.
// /quote?edit=<id> reopens a saved quotation of the logged-in user.
export default async function Quote({ searchParams }) {
  const user = await getSession();
  const initial = user && searchParams?.edit ? await getQuote(user.id, String(searchParams.edit)) : null;
  return (
    <>
      <PageHeader art="quote" eyebrow="Get Instant Quote" title={initial ? `Edit quotation ${initial.ref}` : 'Upload your file and get a quote'} text={`${user ? `Hi ${user.name.split(' ')[0]}, u` : 'U'}pload your 3D file, choose the technology, material and colour, then save or request your quote on WhatsApp.`} />
      <QuoteBuilder key={initial?.id || 'new'} user={user} initial={initial} preset={{ tech: searchParams?.tech, material: searchParams?.material }} />
    </>
  );
}
