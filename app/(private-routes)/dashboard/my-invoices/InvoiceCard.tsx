'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Lock } from 'lucide-react'
import { formatCurrency } from '@/app/helpers'
import InvoiceActionMenu from './InvoiceActionMenu'
import SendReminderModal from './SendReminderModal'
import {
    Invoice,
    daysUntil,
    formatMonthDay,
    formatShortDate,
    getDisplayStatus,
    getStatusStyles,
    parseReceiver,
} from './invoices'
import { APP_PATHS } from '@/app/constants'
import {
    INVOICE_DISPLAY_STATUS,
    INVOICE_DISPLAY_STATUS_LABEL,
    InvoiceDisplayStatus,
    SAMPLE_PAID_AT,
} from '@/app/constants/invoice-list'
import { useAuthContext } from '@/app/context/useAuthContext'
import { ICurrentUser } from '@/app/types'
import EmailDrawer from '@/ui/EmailDrawer'
import { Button } from '@/components/ui/button'
import { TableCell, TableRow } from '@/components/ui/table'
import { cn } from '@/lib/utils'

interface InvoiceCardProps {
    invoice: Invoice
    cu: ICurrentUser | null
}

const ACTION_BASE = 'h-9 px-5 text-sm font-medium rounded-md shadow-none'
const ACTION_PRIMARY = cn(ACTION_BASE, 'bg-slate-900 text-white hover:bg-slate-800')
const ACTION_SECONDARY = cn(
    ACTION_BASE,
    'bg-white text-slate-900 border border-slate-200 hover:bg-slate-50',
)

function DueCell({ invoice, status }: { invoice: Invoice; status: InvoiceDisplayStatus }) {
    if (status === INVOICE_DISPLAY_STATUS.PAID) {
        return (
            <>
                <div className="text-slate-900">
                    Paid {formatMonthDay(invoice.paidAt || SAMPLE_PAID_AT)}
                </div>
                {invoice.dueDate && (
                    <div className="text-xs text-slate-400 mt-0.5">
                        Due {formatShortDate(invoice.dueDate)}
                    </div>
                )}
            </>
        )
    }

    if (!invoice.dueDate) {
        return (
            <>
                <div className="text-slate-900">No due date</div>
                <div className="text-xs text-slate-400 mt-0.5">Add due date</div>
            </>
        )
    }

    const days = daysUntil(invoice.dueDate)
    const isOverdue = status === INVOICE_DISPLAY_STATUS.OVERDUE
    let headline = `Due in ${days} day${days === 1 ? '' : 's'}`
    if (isOverdue) headline = `Overdue ${-days} day${days === -1 ? '' : 's'}`
    else if (days === 0) headline = 'Due today'
    else if (days < 0) headline = `Due ${formatShortDate(invoice.dueDate)}`

    return (
        <>
            <div className={isOverdue ? 'text-red-600' : 'text-slate-900'}>{headline}</div>
            <div className="text-xs text-slate-400 mt-0.5">{formatShortDate(invoice.dueDate)}</div>
        </>
    )
}

function PrimaryAction({
    invoice,
    status,
    cu,
}: {
    invoice: Invoice
    status: InvoiceDisplayStatus
    cu: ICurrentUser | null
}) {
    if (status === INVOICE_DISPLAY_STATUS.PAID) {
        return (
            <Button variant="outline" className={ACTION_SECONDARY}>
                Receipt
            </Button>
        )
    }

    if (status === INVOICE_DISPLAY_STATUS.CANCELLED || !cu?.activeSubscription) return null

    if (status === INVOICE_DISPLAY_STATUS.DRAFT) {
        return (
            <EmailDrawer
                allowedFeatures={cu.activeSubscription.allowedFeatures}
                invoiceId={invoice._id}
                triggerLabel="Send"
                triggerClassName={ACTION_PRIMARY}
            />
        )
    }

    return (
        <RemindButton
            invoiceId={invoice._id}
            primary={status === INVOICE_DISPLAY_STATUS.OVERDUE}
        />
    )
}

function RemindButton({ invoiceId, primary }: { invoiceId: string; primary: boolean }) {
    const [open, setOpen] = useState(false)
    return (
        <>
            <Button
                variant={primary ? 'default' : 'outline'}
                className={primary ? ACTION_PRIMARY : ACTION_SECONDARY}
                onClick={() => setOpen(true)}
            >
                Remind
            </Button>
            <SendReminderModal invoiceId={invoiceId} open={open} onOpenChange={setOpen} />
        </>
    )
}

export default function InvoiceCard({ invoice, cu }: InvoiceCardProps) {
    const { isPremium } = useAuthContext()
    const status = getDisplayStatus(invoice)
    const styles = getStatusStyles(status)
    const { name, subtitle, initials } = parseReceiver(invoice.receiverDetails)

    return (
        <TableRow className="border-slate-100 hover:bg-slate-50/60">
            {/* Client */}
            <TableCell className="pl-5 pr-3 py-4 max-w-[320px]">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-100 text-xs font-semibold text-slate-600">
                        {initials || '—'}
                    </div>
                    <div className="min-w-0">
                        <div className="truncate text-sm font-medium text-slate-900">
                            {name || '—'}
                        </div>
                        {subtitle && (
                            <div className="truncate text-xs text-slate-500 mt-0.5">{subtitle}</div>
                        )}
                    </div>
                </div>
            </TableCell>

            {/* Invoice # */}
            <TableCell className="px-3 py-4 font-mono text-sm text-slate-700 whitespace-nowrap">
                {invoice.invoiceNumber}
            </TableCell>

            {/* Due */}
            <TableCell className="px-3 py-4 text-sm whitespace-nowrap">
                <DueCell invoice={invoice} status={status} />
            </TableCell>

            {/* Amount */}
            <TableCell className="px-3 py-4 text-right text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                {formatCurrency(invoice.grandTotal, invoice.currency)}
            </TableCell>

            {/* Status */}
            <TableCell className="px-3 py-4 pl-6">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${styles.bg} ${styles.text}`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
                    {INVOICE_DISPLAY_STATUS_LABEL[status]}
                </span>
            </TableCell>

            {/* Actions */}
            <TableCell className="pl-3 pr-5 py-4">
                <div className="flex items-center justify-end gap-2">
                    <PrimaryAction invoice={invoice} status={status} cu={cu} />
                    {isPremium ? (
                        <InvoiceActionMenu rowId={invoice._id} status={invoice.status} />
                    ) : (
                        <Link
                            title="Upgrade to unlock invoice actions"
                            href={APP_PATHS.DASHBOARD.SUBSCRIPTION}
                            className="p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                            aria-label="Upgrade to unlock more invoice actions"
                        >
                            <Lock size={16} />
                        </Link>
                    )}
                </div>
            </TableCell>
        </TableRow>
    )
}
