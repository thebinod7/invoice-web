import { cn } from '@/lib/utils'
import { SpinnerButton } from '@/ui/SpinnerButton'
import { CheckCircle2 } from 'lucide-react'
import type { ReactNode } from 'react'

// Building blocks for the top section of PricingPlanCard, so every plan lines up

export const PLAN_PRIMARY_BUTTON =
    'flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-4 py-2.5 text-center text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'

export const PLAN_AMOUNT = 'text-4xl font-bold tracking-tight text-gray-900'
export const PLAN_PERIOD = 'text-base font-medium text-gray-900'

export function PlanPanel({
    title,
    highlighted = false,
    aside,
    children,
}: {
    title: string
    highlighted?: boolean
    aside?: ReactNode
    children?: ReactNode
}) {
    return (
        <div
            className={cn(
                'flex min-h-36 flex-col justify-between gap-5 rounded-2xl p-4',
                highlighted
                    ? 'bg-gradient-to-br from-emerald-50 to-emerald-200/70'
                    : 'bg-gray-100',
            )}
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold text-gray-900">
                    {title}
                </h2>
                {aside}
            </div>
            <div>{children}</div>
        </div>
    )
}

export function PlanSubtext({ children }: { children: ReactNode }) {
    return <p className="flex min-h-12 items-center px-3 text-sm text-gray-600">{children}</p>
}

export function PlanActive() {
    return (
        <p className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-4 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden />
            Active
        </p>
    )
}

export function PlanUnavailable({ children }: { children: ReactNode }) {
    return (
        <p className="flex min-h-12 items-center justify-center rounded-full bg-gray-100 px-4 py-2 text-center text-sm font-medium text-gray-500">
            {children}
        </p>
    )
}

export function PlanSpinner({ message }: { message?: string }) {
    return (
        <div className="flex min-h-12 items-center justify-center">
            <SpinnerButton message={message} />
        </div>
    )
}
