import { buildPublicPageMetadata } from '../public-page-metadata';
import { buildFaqSchema } from '../structured-data';
import JsonLd from '@/ui/JsonLd';

export const metadata = buildPublicPageMetadata({
  title: 'Frequently asked questions | Invomaker',
  description:
    'Answers about our free invoice generator: pricing, sending invoices by email, PDF downloads, accounts, and more.',
  path: '/faq',
});

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={buildFaqSchema()} />
      {children}
    </>
  );
}
