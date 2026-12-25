'use client'

import PaymentStatusCard, {
    STATUS_PRIMARY_ACTION,
    STATUS_SECONDARY_ACTION,
} from '@/app/components/plan/PaymentStatusCard'
import { APP_PATHS } from '@/app/constants'
import {
    PAYMENT_WAIT_MESSAGES,
    PLAN_POLL_INTERVAL_MS,
    PLAN_POLL_LIMIT_MS,
} from '@/app/constants/collect'
import { useAuthContext } from '@/app/context/useAuthContext'
import { Spinner } from '@/components/ui/spinner'
import Link from 'next/link'
import { useEffect, useState } from 'react'

// A Starter payment that is still processing. The page moves on once the user is premium.
export default function StarterConfirmation() {
    const { refreshAuthState } = useAuthContext()
    const [timedOut, setTimedOut] = useState(false)

    useEffect(() => {
        if (timedOut) return
        const poll = setInterval(refreshAuthState, PLAN_POLL_INTERVAL_MS)
        const limit = setTimeout(() => setTimedOut(true), PLAN_POLL_LIMIT_MS)
        return () => {
            clearInterval(poll)
            clearTimeout(limit)
        }
    }, [timedOut, refreshAuthState])

    const checkAgain = () => {
        refreshAuthState()
        setTimedOut(false)
    }

    return (
        <PaymentStatusCard
            icon={<Spinner className={timedOut ? 'animate-none' : undefined} />}
            title="Confirming your payment"
            message={timedOut ? PAYMENT_WAIT_MESSAGES.SLOW : PAYMENT_WAIT_MESSAGES.CONFIRMING}
        >
            {timedOut && (
                <button type="button" onClick={checkAgain} className={STATUS_PRIMARY_ACTION}>
                    Check again
                </button>
            )}
            <Link href={APP_PATHS.DASHBOARD.SUBSCRIPTION} className={STATUS_SECONDARY_ACTION}>
                View Subscription
            </Link>
        </PaymentStatusCard>
    )
}
