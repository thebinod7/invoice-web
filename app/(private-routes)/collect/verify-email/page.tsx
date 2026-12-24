import type { Metadata } from 'next'
import { Suspense } from 'react'
import VerifyEmailClient from './VerifyEmailClient'

export const metadata: Metadata = {
    title: 'Verify Invoice Email',
    robots: { index: false, follow: false },
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={null}>
            <VerifyEmailClient />
        </Suspense>
    )
}
