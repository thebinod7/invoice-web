'use client'

import {
    INVOICE_TABS,
    InvoiceTabKey,
    SAMPLE_INVOICE_TAB_COUNTS,
} from '@/app/constants/invoice-list'
import { cn } from '@/lib/utils'

interface StatusFilterProps {
    value: InvoiceTabKey
    onChange: (value: InvoiceTabKey) => void
}

export default function StatusFilter({ value, onChange }: StatusFilterProps) {
    return (
        <div
            role="tablist"
            aria-label="Filter invoices by status"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-1 overflow-x-auto max-w-full"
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
                            'inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-sm transition-colors',
                            isActive
                                ? 'bg-white font-medium text-slate-900 shadow-sm'
                                : 'text-slate-600 hover:text-slate-900',
                        )}
                    >
                        {tab.label}
                        <span className="text-xs text-slate-400 tabular-nums">
                            {SAMPLE_INVOICE_TAB_COUNTS[tab.key]}
                        </span>
                    </button>
                )
            })}
        </div>
    )
}
