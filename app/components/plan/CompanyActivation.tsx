'use client'

import PaymentStatusCard, {
    STATUS_PRIMARY_ACTION,
    STATUS_SECONDARY_ACTION,
} from '@/app/components/plan/PaymentStatusCard'
import { APP_PATHS } from '@/app/constants'
import { PAYMENT_WAIT_MESSAGES } from '@/app/constants/collect'
import { COMPANY_PLAN_NAME, PLAN_CODES } from '@/app/constants/plan'
import { useAuthContext } from '@/app/context/useAuthContext'
import { usePlanActivation } from '@/app/hooks/backend/company-plan.hook'
import { useCompanyQuery } from '@/app/hooks/backend/company.hook'
import { Spinner } from '@/components/ui/spinner'
import { Check } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

// What a Business buyer sees on the way back from the payment page. Only GET /company
// proves the plan is active: coming back from the payment page does not.
export default function CompanyActivation() {
    const { isLoggedIn } = useAuthContext()
    const { stage, timedOut, startActivating, refresh } = usePlanActivation()
    const { data: company } = useCompanyQuery({ enabled: isLoggedIn })
    const done = company?.plan.currentPlan === PLAN_CODES.COMPANY

    const started = useRef(false)
    useEffect(() => {
        if (started.current || !stage) return
        started.current = true
        startActivating()
    }, [stage, startActivating])

    const checkAgain = () => {
        startActivating()
        refresh()
    }

    if (done) {
        const verified = company.invoiceEmailVerified
        return (
            <PaymentStatusCard
                icon={<Check className="h-7 w-7" strokeWidth={3} />}
                title={`Your ${COMPANY_PLAN_NAME} plan is active`}
                message={
                    verified
                        ? 'You can now receive unlimited invoices through your request link.'
                        : 'One more step: verify your invoice email. Invoices cannot arrive until you do.'
                }
            >
                {!verified && (
                    <Link href={APP_PATHS.COLLECT.COMPANY} className={STATUS_PRIMARY_ACTION}>
                        Go to Company Details
                    </Link>
                )}
                <Link
                    href={APP_PATHS.COLLECT.RECEIVED}
                    className={verified ? STATUS_PRIMARY_ACTION : STATUS_SECONDARY_ACTION}
                >
                    Go to Received Invoices
                </Link>
            </PaymentStatusCard>
        )
    }

    return (
        <PaymentStatusCard
            icon={<Spinner className={timedOut ? 'animate-none' : undefined} />}
            title={`Activating your ${COMPANY_PLAN_NAME} plan`}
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
