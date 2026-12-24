'use client'

import { COLLECT_FEATURE_FLAG } from '@/app/constants/collect'
import { useAuthContext } from '@/app/context/useAuthContext'

// Whether this user has Collect Invoices. The backend's global kill switch is not
// reflected here: with it off, the Collect endpoints answer 404.
export function useCanCollect(): boolean {
    const { currentUser } = useAuthContext()
    return !!currentUser?.features?.includes(COLLECT_FEATURE_FLAG)
}
