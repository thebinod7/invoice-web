'use client'

import Link from 'next/link'
import { useState } from 'react'
import { Check, Lock } from 'lucide-react'
import { formatCurrency } from '@/app/helpers'
import InvoiceActionMenu from './InvoiceActionMenu'
import SendReminderModal from './SendReminderModal'
import {
    Invoice,
    daysUntil,
    formatShortDate,
    getDisplayStatus,
    getStatusStyles,
    parseReceiver,
} from './invoices'
import RequestLinkDownload from '@/app/components/Invoice/RequestLinkDownload'
import { APP_PATHS } from '@/app/constants'
import { INVOICE_SOURCE, REQUEST_LINK_BADGE_LABEL } from '@/app/constants/collect'
import {
    INVOICE_DISPLAY_STATUS,
    INVOICE_DISPLAY_STATUS_LABEL,
    InvoiceDisplayStatus,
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
            <div className="text-slate-900">
                {invoice.dueDate ? `Due ${formatShortDate(invoice.dueDate)}` : 'No due date'}
            </div>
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
            <span className="inline-flex h-9 items-center gap-1.5 px-2 text-sm font-medium text-emerald-600 xl:px-5">
                <Check size={16} aria-hidden="true" />
                Done
            </span>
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

    return <RemindButton invoiceId={invoice._id} />
}

function RemindButton({ invoiceId }: { invoiceId: string }) {
    const [open, setOpen] = useState(false)
    return (
        <>
            <Button variant="outline" className={ACTION_SECONDARY} onClick={() => setOpen(true)}>
                Remind
            </Button>
            <SendReminderModal invoiceId={invoiceId} open={open} onOpenChange={setOpen} />
        </>
    )
}

export default function InvoiceCard({ invoice, cu }: InvoiceCardProps) {
    const { isPremium } = useAuthContext()
    const status = getDisplayStatus(invoice)
    const isRequestLink = invoice.source === INVOICE_SOURCE.REQUEST_LINK
    const styles = getStatusStyles(status)
    const { name, subtitle, initials } = parseReceiver(invoice.receiverDetails)

    return (
        <TableRow className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 p-4 border-slate-100 hover:bg-slate-50/60 xl:table-row xl:p-0">
            {/* Client */}
            <TableCell className="col-span-2 row-start-1 p-0 xl:pl-5 xl:pr-3 xl:py-4 xl:max-w-[320px]">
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
            <TableCell className="col-start-1 row-start-2 p-0 font-mono text-sm text-slate-700 break-all xl:px-3 xl:py-4 xl:whitespace-nowrap">
                {invoice.invoiceNumber}
                {isRequestLink && (
                    <span className="mt-1 block w-fit rounded-md bg-emerald-50 px-2 py-0.5 font-sans text-xs font-medium text-emerald-700">
                        {REQUEST_LINK_BADGE_LABEL}
                    </span>
                )}
            </TableCell>

            {/* Due */}
            <TableCell className="col-start-1 row-start-3 p-0 text-sm xl:px-3 xl:py-4 xl:whitespace-nowrap">
                <DueCell invoice={invoice} status={status} />
            </TableCell>

            {/* Amount */}
            <TableCell className="col-start-2 row-start-2 p-0 xl:px-3 xl:py-4 text-right text-sm font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                {formatCurrency(invoice.grandTotal, invoice.currency)}
            </TableCell>

            {/* Status */}
            <TableCell className="col-start-2 row-start-3 p-0 text-right xl:text-left xl:pl-6 xl:pr-3 xl:py-4">
                <span
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium ${styles.bg} ${styles.text}`}
                >
                    <span className={`h-1.5 w-1.5 rounded-full ${styles.dot}`} />
                    {INVOICE_DISPLAY_STATUS_LABEL[status]}
                </span>
            </TableCell>

            {/* Actions */}
            <TableCell className="col-span-2 row-start-4 p-0 xl:pl-3 xl:pr-5 xl:py-4">
                <div className="flex items-center justify-end gap-2">
                    {isRequestLink ? (
                        <RequestLinkDownload
                            invoiceId={invoice._id}
                            invoiceNumber={invoice.invoiceNumber}
                        />
                    ) : (
                        <>
                            <PrimaryAction invoice={invoice} status={status} cu={cu} />
                            {isPremium ? (
                                <InvoiceActionMenu rowId={invoice._id} status={invoice.status} />
                            ) : (
                                <Link
                                    title="Upgrade to unlock invoice actions"
                                    href={APP_PATHS.DASHBOARD.SUBSCRIPTION}
                                    className="p-2.5 xl:p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                                    aria-label="Upgrade to unlock more invoice actions"
                                >
                                    <Lock size={16} />
                                </Link>
                            )}
                        </>
                    )}
                </div>
            </TableCell>
        </TableRow>
    )
}
