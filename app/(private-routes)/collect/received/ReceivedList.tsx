import { RECEIVED_STATUS } from '@/app/constants/collect'
import { formatDay, formatMoment } from '@/app/helpers/collect-date'
import { formatMinor } from '@/app/helpers/money'
import { ReceivedRow } from '@/app/hooks/backend/received.hook'
import { Button } from '@/components/ui/button'
import StatusPill from './StatusPill'

// A table on wide screens, stacked cards below
const COLUMNS =
    'lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,0.9fr)_minmax(0,0.9fr)_auto]'

export default function ReceivedList({
    rows,
    pendingId,
    onOpen,
    onSetPaid,
}: {
    rows: ReceivedRow[]
    pendingId?: string
    onOpen: (id: string) => void
    onSetPaid: (id: string, paid: boolean) => void
}) {
    return (
        <div className="ph-no-capture overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className={`hidden gap-3 border-b border-gray-200 px-4 py-3 text-sm text-gray-500 lg:grid ${COLUMNS}`}>
                <span>From</span>
                <span>Invoice</span>
                <span>Due</span>
                <span className="text-right">Amount</span>
                <span>Status</span>
                <span className="w-44" />
            </div>
            <ul className="divide-y divide-gray-200">
                {rows.map((row) => {
                    const isPaid = row.status === RECEIVED_STATUS.PAID
                    return (
                        <li key={row.id} className={`grid gap-2 px-4 py-3 text-sm lg:items-center lg:gap-3 ${COLUMNS}`}>
                            <div className="min-w-0">
                                <p className="truncate font-medium text-gray-900">{row.freelancerName}</p>
                                <p className="truncate text-gray-500">{row.freelancerEmail}</p>
                            </div>
                            <div className="min-w-0">
                                <p className="truncate text-gray-900">{row.invoiceNumber}</p>
                                <p className="truncate text-gray-500">{row.firstLineItem}</p>
                            </div>
                            <div>
                                <p className="text-gray-900">
                                    <span className="text-gray-500 lg:hidden">Due </span>
                                    {formatDay(row.dueDate)}
                                </p>
                                <p className="text-xs text-gray-500">Received {formatMoment(row.receivedAt)}</p>
                            </div>
                            <p className="font-semibold text-gray-900 lg:text-right">
                                {formatMinor(row.amountMinor, row.currency)}
                            </p>
                            <div>
                                <StatusPill status={row.status} />
                                {row.paidAt && (
                                    <p className="mt-1 text-xs text-gray-500">{formatMoment(row.paidAt)}</p>
                                )}
                            </div>
                            <div className="flex gap-2 lg:w-44 lg:justify-end">
                                <Button variant="ghost" size="sm" onClick={() => onOpen(row.id)}>
                                    View
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={pendingId === row.id}
                                    onClick={() => onSetPaid(row.id, !isPaid)}
                                >
                                    {isPaid ? 'Undo paid' : 'Mark paid'}
                                </Button>
                            </div>
                        </li>
                    )
                })}
            </ul>
        </div>
    )
}
