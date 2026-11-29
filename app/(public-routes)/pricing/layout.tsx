import { buildPublicPageMetadata } from '../public-page-metadata'
import { buildSoftwareApplicationSchema } from '../structured-data'
import JsonLd from '@/ui/JsonLd'

export const metadata = buildPublicPageMetadata({
    title: 'Pricing — Free & Starter plans | Invomaker',
    description:
        'Start free, then upgrade when you need more invoice sends, reminder emails, and an ad-free workflow. Simple pricing with no hidden fees.',
    path: '/pricing',
})

export default function PricingLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <JsonLd data={buildSoftwareApplicationSchema()} />
            {children}
        </>
    )
}
