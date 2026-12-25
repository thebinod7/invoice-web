'use client'

import { COMPANY_PLAN_NAME } from '@/app/constants/plan'
import { APP_PATHS } from '@/app/constants'
import { usePlanActivation } from '@/app/hooks/backend/company-plan.hook'
import { Spinner } from '@/components/ui/spinner'
import { Check } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'

// What a Company buyer sees on the way back from the payment page
export default function CompanyActivation() {
    const { stage, activating, timedOut, startActivating } = usePlanActivation()

    // The payment went through, so start waiting for the plan to change
    const started = useRef(false)
    useEffect(() => {
        if (started.current || !stage) return
        started.current = true
        startActivating()
    }, [stage, startActivating])

    const done = started.current && !activating && !stage

    return (
        <main className="min-h-screen bg-gradient-to-b from-emerald-50 to-emerald-100 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-lg border border-emerald-200 bg-white p-8 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                    {done ? <Check className="h-7 w-7" strokeWidth={3} /> : <Spinner />}
                </div>
                <h1 className="text-2xl font-semibold text-emerald-950" role="status">
                    {done ? `Your ${COMPANY_PLAN_NAME} plan is active` : `Activating your ${COMPANY_PLAN_NAME} plan`}
                </h1>
                <p className="mt-2 text-sm text-emerald-700">
                    {done
                        ? 'You can now receive unlimited invoices through your request link.'
                        : timedOut
                          ? "Your payment went through, but this is taking longer than usual. Check again in a few minutes, and please don't pay again."
                          : 'Your payment went through. This usually takes a few seconds.'}
                </p>
                <Link
                    href={APP_PATHS.COLLECT.RECEIVED}
                    className="mt-6 block rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                >
                    Go to Received Invoices
                </Link>
                <p className="mt-4 text-sm text-emerald-600">
                    Need help?{' '}
                    <Link href="/contact" className="underline">
                        Contact support
                    </Link>
                </p>
            </div>
        </main>
    )
}
