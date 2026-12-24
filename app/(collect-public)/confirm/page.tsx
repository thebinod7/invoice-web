import type { Metadata } from 'next'
import { Suspense } from 'react'
import Loading from '../components/Loading'
import ConfirmClient from './ConfirmClient'

export const metadata: Metadata = { title: 'Confirm Your Invoice' }

export default function ConfirmPage() {
    return (
        <Suspense fallback={<Loading />}>
            <ConfirmClient />
        </Suspense>
    )
}
