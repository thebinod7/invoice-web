import type { Metadata } from 'next'
import RequestClient from './RequestClient'

export const metadata: Metadata = { title: 'Send an Invoice' }

export default async function RequestPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params
    return <RequestClient slug={slug} />
}
