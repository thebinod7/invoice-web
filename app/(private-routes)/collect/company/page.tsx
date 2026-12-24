import type { Metadata } from 'next'
import CompanyClient from './CompanyClient'

export const metadata: Metadata = {
    title: 'Company Details',
    robots: { index: false, follow: false },
}

export default function CompanyDetailsPage() {
    return <CompanyClient />
}
