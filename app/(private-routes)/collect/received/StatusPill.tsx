import { RECEIVED_STATUS, ReceivedStatus } from '@/app/constants/collect'

const STYLES: Record<ReceivedStatus, string> = {
    [RECEIVED_STATUS.UNPAID]: 'bg-gray-100 text-gray-700',
    [RECEIVED_STATUS.OVERDUE]: 'bg-red-50 text-red-700',
    [RECEIVED_STATUS.PAID]: 'bg-emerald-50 text-emerald-700',
}

export default function StatusPill({ status }: { status: ReceivedStatus }) {
    return (
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${STYLES[status]}`}>
            {status}
        </span>
    )
}
