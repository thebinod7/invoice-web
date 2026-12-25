'use client'

import { useAuthContext } from '@/app/context/useAuthContext'
import { useCollectStatus } from '@/app/hooks/backend/collect-status.hook'

// Whether this user can use Collect Invoices: signed in, and switched on in the backend.
// Wait for isLoading before treating canCollect: false as final.
export function useCanCollect() {
    const { isLoggedIn, isLoading: authLoading } = useAuthContext()
    const { enabled, isLoading: statusLoading } = useCollectStatus()

    return {
        canCollect: isLoggedIn && enabled,
        isLoading: authLoading || (isLoggedIn && statusLoading),
    }
}
