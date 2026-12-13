'use client'

import { DEFAULT_CURRENCY } from '@/app/constants'
import { SAMPLE_INVOICE_SUMMARY } from '@/app/constants/invoice-list'
import { formatCurrency } from '@/app/helpers'

const pluralize = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`

export default function InvoiceSummaryCards() {
    const { outstanding, overdue, paid } = SAMPLE_INVOICE_SUMMARY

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
            amountClass: 'text-red-600',
            caption: `${pluralize(overdue.count, 'invoice')} · oldest ${overdue.oldestDays} days`,
        },
        {
            label: 'Paid',
            amount: paid.amount,
            amountClass: 'text-slate-900',
            caption: `${pluralize(paid.count, 'invoice')} this year`,
        },
    ]

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 bg-white border border-slate-200 rounded-xl divide-y md:divide-y-0 md:divide-x divide-slate-200 mb-6 md:mb-8">
            {cards.map((card) => (
                <div key={card.label} className="px-5 py-5 md:px-6 md:py-6">
                    <p className="text-sm text-slate-500">{card.label}</p>
                    <p className={`mt-2 text-2xl md:text-3xl font-bold tracking-tight tabular-nums ${card.amountClass}`}>
                        {formatCurrency(card.amount, DEFAULT_CURRENCY)}
                    </p>
                    <p className="mt-2 text-sm text-slate-500">{card.caption}</p>
                </div>
            ))}
        </div>
    )
}
