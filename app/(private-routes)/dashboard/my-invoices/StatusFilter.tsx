'use client'

import { INVOICE_TABS, InvoiceTabKey } from '@/app/constants/invoice-list'
import { cn } from '@/lib/utils'

interface StatusFilterProps {
    value: InvoiceTabKey
    onChange: (value: InvoiceTabKey) => void
    // Undefined until loaded (or if the request failed): no number is shown.
    counts?: Record<InvoiceTabKey, number>
}

export default function StatusFilter({ value, onChange, counts }: StatusFilterProps) {
    return (
        <div
            role="tablist"
            aria-label="Filter invoices by status"
            className="inline-flex items-center self-start gap-1 rounded-lg bg-slate-100 p-1 overflow-x-auto max-w-full"
        >
            {INVOICE_TABS.map((tab) => {
                const isActive = value === tab.key
                return (
                    <button
                        key={tab.key}
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => onChange(tab.key)}
                        className={cn(
                            'inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm transition-colors',
                            isActive
                                ? 'bg-white font-medium text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900',
                        )}
                    >
                        {tab.label}
                        {counts && (
                            <span className="text-xs text-slate-400 tabular-nums">
                                {counts[tab.key]}
                            </span>
                        )}
                    </button>
                )
            })}
        </div>
    )
}
