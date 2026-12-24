import type { Metadata } from 'next'
import ReceivedClient from './ReceivedClient'

export const metadata: Metadata = {
    title: 'Received Invoices',
    robots: { index: false, follow: false },
}

export default function ReceivedInvoicesPage() {
    return <ReceivedClient />
}
