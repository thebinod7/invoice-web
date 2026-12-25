import type { Metadata } from 'next'
import { Suspense } from 'react'
import CompanyClient from './CompanyClient'

export const metadata: Metadata = {
    title: 'Company Details',
    robots: { index: false, follow: false },
}

export default function CompanyDetailsPage() {
    return (
        <Suspense fallback={null}>
            <CompanyClient />
        </Suspense>
    )
}
