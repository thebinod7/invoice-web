'use client'

import { useAuthContext } from '@/app/context/useAuthContext'
import { ReactNode } from 'react'

// Renders children only for non-paid visitors. Nothing renders until auth resolves,
// so paid users never see a flash of the hidden content (e.g. an ad slot).
export default function HideForPremium({ children }: { children: ReactNode }) {
    const { isPremium, isLoading } = useAuthContext()

    if (isLoading || isPremium) return null

    return <>{children}</>
}
