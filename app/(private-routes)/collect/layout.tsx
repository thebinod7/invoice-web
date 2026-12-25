'use client'

import { APP_PATHS } from '@/app/constants'
import { useAuthContext } from '@/app/context/useAuthContext'
import { saveReturnPath } from '@/app/helpers/local-storage'
import { useCanCollect } from '@/app/hooks/ui/useCanCollect'
import { PageSpinner } from '@/ui/PageSpinner'
import { notFound, usePathname, useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'

export default function CollectLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter()
    const { isLoading, isLoggedIn } = useAuthContext()
    const { canCollect, isLoading: collectLoading } = useCanCollect()
    const pathname = usePathname()
    const wasLoggedIn = useRef(false)

    useEffect(() => {
        if (isLoading) return
        if (isLoggedIn) {
            wasLoggedIn.current = true
            return
        }
        // Come back here after signing in, but not after signing out. Saved before any
        // API call, because a 401 clears local storage.
        if (!wasLoggedIn.current) saveReturnPath(window.location.pathname + window.location.search)
        router.replace(APP_PATHS.AUTH)
    }, [isLoading, isLoggedIn, router])

    if (isLoading || !isLoggedIn || collectLoading) return <PageSpinner />
    // The verify page is opened from an email, so it says why instead of "not found"
    if (!canCollect && pathname !== APP_PATHS.COLLECT.VERIFY_EMAIL) notFound()

    return <>{children}</>
}
