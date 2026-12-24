'use client'

import { COLLECT_ERROR_CODES, RECEIVED_STATUS, REMOVE_RECEIVED_MESSAGE } from '@/app/constants/collect'
import { formatDay, formatMoment } from '@/app/helpers/collect-date'
import { getCollectError } from '@/app/helpers/collect-error'
import { formatMajor, formatMinor } from '@/app/helpers/money'
import {
    ReceivedDetail,
    useDownloadReceivedPdf,
    useReceivedInvoice,
    useRemoveReceived,
} from '@/app/hooks/backend/received.hook'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { Download, Loader2, ShieldAlert, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import StatusPill from './StatusPill'

// A dialog pinned to the right edge
const DRAWER_CLASS =
    'ph-no-capture left-auto right-0 top-0 flex h-full max-w-lg translate-x-0 translate-y-0 flex-col gap-4 overflow-y-auto sm:rounded-none data-[state=closed]:slide-out-to-left-0 data-[state=closed]:slide-out-to-top-0 data-[state=open]:slide-in-from-left-0 data-[state=open]:slide-in-from-top-0'

function Row({ label, value }: { label: string; value: React.ReactNode }) {
    return (
        <div className="flex justify-between gap-4">
            <dt className="text-gray-500">{label}</dt>
            <dd className="min-w-0 whitespace-pre-line break-words text-right text-gray-900">{value}</dd>
        </div>
    )
}

function Details({ invoice }: { invoice: ReceivedDetail }) {
    const money = (minor: number) => formatMinor(minor, invoice.currency)
    const { freelancer } = invoice

    return (
        <div className="space-y-4 text-sm">
            {/* Above the bank details, so it is read before paying */}
            <div role="alert" className="flex gap-3 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-900">
                <ShieldAlert className="h-5 w-5 shrink-0" aria-hidden />
                <p className="font-medium">{invoice.identityWarning}</p>
            </div>

            <section className="rounded-lg border border-gray-200 p-3">
                <h3 className="font-semibold text-gray-900">Payment details</h3>
                <p className="mt-1 whitespace-pre-wrap break-words text-gray-900">
                    {invoice.paymentDetails ?? 'None given'}
                </p>
            </section>

            <dl className="space-y-2">
                <Row label="From" value={`${freelancer.name}\n${freelancer.email}`} />
                {freelancer.address && <Row label="Address" value={freelancer.address} />}
                {freelancer.taxId && <Row label="Tax ID" value={freelancer.taxId} />}
                <Row label="Issue date" value={formatDay(invoice.issueDate)} />
                <Row label="Due date" value={formatDay(invoice.dueDate)} />
                {invoice.poNumber && <Row label="PO number" value={invoice.poNumber} />}
                <Row label="Received" value={formatMoment(invoice.receivedAt)} />
                {invoice.paidAt && <Row label="Paid" value={formatMoment(invoice.paidAt)} />}
            </dl>

            <ul className="space-y-2 border-t border-gray-200 pt-3">
                {invoice.lineItems.map((line, index) => (
                    <li key={index} className="flex justify-between gap-4">
                        <span className="min-w-0 break-words text-gray-900">
                            {line.description}
                            <span className="block text-gray-500">
                                {line.quantity} × {formatMajor(line.unitPrice, invoice.currency)}
                            </span>
                        </span>
                        <span className="text-gray-900">{formatMajor(line.rowTotal, invoice.currency)}</span>
                    </li>
                ))}
            </ul>

            <dl className="space-y-1 border-t border-gray-200 pt-3">
                <Row label="Subtotal" value={money(invoice.subTotalMinor)} />
                <Row label={`Discount (${invoice.discountPercent}%)`} value={`-${money(invoice.discountMinor)}`} />
                <Row label={`Tax (${invoice.taxPercent}%)`} value={money(invoice.taxMinor)} />
                <div className="flex justify-between text-base font-semibold text-gray-900">
                    <dt>Total</dt>
                    <dd>{money(invoice.grandTotalMinor)}</dd>
                </div>
            </dl>

            {invoice.notes && (
                <p className="whitespace-pre-line break-words border-t border-gray-200 pt-3 text-gray-600">
                    {invoice.notes}
                </p>
            )}
        </div>
    )
}

export default function ReceivedDrawer({
    id,
    pendingId,
    onSetPaid,
    onClose,
}: {
    id: string | null
    pendingId?: string
    onSetPaid: (id: string, paid: boolean) => void
    onClose: () => void
}) {
    const { data: invoice, error, isLoading, refetch } = useReceivedInvoice(id)
    const download = useDownloadReceivedPdf()
    const remove = useRemoveReceived()
    const [confirmRemove, setConfirmRemove] = useState(false)

    // Removed, or not this company's
    const isGone = !!error && getCollectError(error).code === COLLECT_ERROR_CODES.NOT_FOUND
    const isPaid = invoice?.status === RECEIVED_STATUS.PAID

    const handleRemove = () => {
        if (!id) return
        remove.mutate(id, {
            onSuccess: () => {
                toast.success('Invoice removed')
                onClose()
            },
            onError: (removeError) => toast.error(getCollectError(removeError).message),
        })
    }

    return (
        <Dialog open={!!id} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className={DRAWER_CLASS}>
                <div className="space-y-1">
                    <DialogTitle className="flex items-center gap-2 pr-6">
                        {invoice && !isGone ? `Invoice ${invoice.invoiceNumber}` : 'Invoice'}
                        {invoice && !isGone && <StatusPill status={invoice.status} />}
                    </DialogTitle>
                    <DialogDescription>Received through your request link</DialogDescription>
                </div>

                {isGone ? (
                    <p className="text-sm text-gray-600">This invoice is no longer available.</p>
                ) : isLoading ? (
                    <Loader2 className="mx-auto my-10 h-6 w-6 animate-spin text-emerald-600" />
                ) : !invoice ? (
                    <div className="space-y-2 text-sm text-gray-600">
                        <p>{getCollectError(error).message}</p>
                        <Button variant="outline" size="sm" onClick={() => refetch()}>
                            Try again
                        </Button>
                    </div>
                ) : (
                    <>
                        <Details invoice={invoice} />
                        <div className="flex flex-wrap gap-2 border-t border-gray-200 pt-3">
                            <Button
                                size="sm"
                                className="bg-emerald-600 text-white hover:bg-emerald-700"
                                disabled={pendingId === invoice.id}
                                onClick={() => onSetPaid(invoice.id, !isPaid)}
                            >
                                {isPaid ? 'Undo paid' : 'Mark paid'}
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                disabled={download.isPending}
                                onClick={() =>
                                    download.mutate(invoice, {
                                        onError: () => toast.error('Could not download the PDF'),
                                    })
                                }
                            >
                                <Download />
                                Download PDF
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="ml-auto text-red-600"
                                disabled={remove.isPending}
                                onClick={() => setConfirmRemove(true)}
                            >
                                <Trash2 />
                                Remove
                            </Button>
                        </div>
                    </>
                )}

                <ConfirmDialog
                    open={confirmRemove}
                    onOpenChange={setConfirmRemove}
                    title="Remove this invoice?"
                    message={REMOVE_RECEIVED_MESSAGE}
                    confirmLabel="Remove"
                    destructive
                    handleConfirm={handleRemove}
                />
            </DialogContent>
        </Dialog>
    )
}
