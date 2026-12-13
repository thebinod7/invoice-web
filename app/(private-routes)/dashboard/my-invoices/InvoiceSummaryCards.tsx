'use client'

import { useState } from 'react'
import { DEFAULT_CURRENCY } from '@/app/constants'
import { formatCurrency } from '@/app/helpers'
import { InvoiceStats } from '@/app/hooks/backend/invoice.hook'
import { Skeleton } from '@/components/ui/skeleton'
import { cn } from '@/lib/utils'

interface InvoiceSummaryCardsProps {
    // One entry per currency; undefined until loaded (or if the request failed).
    stats?: InvoiceStats[]
    isLoading: boolean
}

const EMPTY_STATS: InvoiceStats = {
    currency: DEFAULT_CURRENCY,
    outstanding: { amount: 0, count: 0 },
    overdue: { amount: 0, count: 0, oldestDays: 0 },
    paid: { amount: 0, count: 0 },
}

const pluralize = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export default function InvoiceSummaryCards({ stats, isLoading }: InvoiceSummaryCardsProps) {
    const [selectedCurrency, setSelectedCurrency] = useState<string>()

    // Falls back to the first currency if the selected one is no longer returned.
    const active = stats?.find((s) => s.currency === selectedCurrency) ?? stats?.[0] ?? EMPTY_STATS
    const { currency, outstanding, overdue, paid } = active

    const cards = [
        {
            label: 'Outstanding',
            amount: outstanding.amount,
            amountClass: 'text-slate-900',
            caption: `${pluralize(outstanding.count, 'invoice')} awaiting payment`,
        },
        {
            label: 'Overdue',
            amount: overdue.amount,
            amountClass: overdue.count > 0 ? 'text-red-600' : 'text-slate-900',
            caption:
                overdue.oldestDays > 0
                    ? `${pluralize(overdue.count, 'invoice')} · oldest ${pluralize(overdue.oldestDays, 'day')}`
                    : pluralize(overdue.count, 'invoice'),
        },
        {
            label: 'Paid',
            amount: paid.amount,
            amountClass: 'text-slate-900',
            caption: `${pluralize(paid.count, 'invoice')} this year`,
        },
    ]

    const renderValue = (card: (typeof cards)[number]) => {
        if (stats) {
            return (
                <>
                    <p
                        className={cn(
                            'mt-1 lg:mt-2 text-2xl xl:text-3xl font-bold tracking-tight tabular-nums break-words',
                            card.amountClass,
                        )}
                    >
                        {formatCurrency(card.amount, currency)}
                    </p>
                    <p className="mt-1 lg:mt-2 text-sm text-slate-500">{card.caption}</p>
                </>
            )
        }
        if (isLoading) {
            return (
                <>
                    <Skeleton className="mt-1 lg:mt-2 h-8 w-40 xl:h-9" />
                    <Skeleton className="mt-1 lg:mt-2 h-5 w-32" />
                </>
            )
        }
        // Failed request: don't present missing data as zero.
        return (
            <>
                <p className="mt-1 lg:mt-2 text-2xl xl:text-3xl font-bold text-slate-400">—</p>
                <p className="mt-1 lg:mt-2 text-sm text-slate-500">Unavailable</p>
            </>
        )
    }

    return (
        <div className="mb-6 md:mb-8">
            {stats && stats.length > 1 && (
                <div className="mb-3 flex justify-end">
                    <div
                        role="group"
                        aria-label="Summary currency"
                        className="inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
                    >
                        {stats.map((s) => {
                            const isActive = s.currency === currency
                            return (
                                <button
                                    key={s.currency}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setSelectedCurrency(s.currency)}
                                    className={cn(
                                        'rounded-md px-3 py-1 text-sm transition-colors',
                                        isActive
                                            ? 'bg-white font-medium text-slate-900 shadow-sm'
                                            : 'text-slate-600 hover:text-slate-900',
                                    )}
                                >
                                    {s.currency}
                                </button>
                            )
                        })}
                    </div>
                </div>
            )}
            <div className="grid grid-cols-1 lg:grid-cols-3 bg-white border border-slate-200 rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
                {cards.map((card) => (
                    <div
                        key={card.label}
                        className="min-w-0 px-4 py-4 lg:px-5 lg:py-5 xl:px-6 xl:py-6"
                    >
                        <p className="text-sm text-slate-500">{card.label}</p>
                        {renderValue(card)}
                    </div>
                ))}
            </div>
        </div>
    )
}
