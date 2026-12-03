'use client'

import { EMAIL_SEND_STATUS, EMAIL_TYPE_LABELS } from '@/app/constants'
import { formatDateTime } from '@/app/helpers'
import type { IEmailLog } from '@/app/hooks/backend/email-log.hook'
import { cn } from '@/lib/utils'

interface EmailLogTableProps {
    logs: IEmailLog[]
    isLoading: boolean
}

const STATUS_BADGE_STYLES: Record<EMAIL_SEND_STATUS, string> = {
    [EMAIL_SEND_STATUS.SENT]: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    [EMAIL_SEND_STATUS.FAILED]: 'bg-red-50 text-red-700 border-red-200',
}

const BADGE_BASE = 'inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium'

function TypeBadge({ type }: { type: IEmailLog['type'] }) {
    return (
        <span className={cn(BADGE_BASE, 'whitespace-nowrap border-slate-200 bg-slate-100 text-slate-600')}>
            {EMAIL_TYPE_LABELS[type] ?? type}
        </span>
    )
}

function StatusCell({ log }: { log: IEmailLog }) {
    const isFailed = log.status === EMAIL_SEND_STATUS.FAILED

    return (
        <div className="min-w-0">
            <span
                className={cn(
                    BADGE_BASE,
                    STATUS_BADGE_STYLES[log.status] ?? STATUS_BADGE_STYLES[EMAIL_SEND_STATUS.SENT]
                )}
            >
                {log.status}
            </span>
            {isFailed && log.error && (
                <p className="mt-1 max-w-xs break-words text-xs text-red-600">{log.error}</p>
            )}
        </div>
    )
}

function SkeletonRows() {
    return (
        <>
            {Array.from({ length: 5 }).map((_, index) => (
                <tr key={index} className="border-t border-gray-100">
                    <td className="px-4 py-3">
                        <div className="h-3 w-44 animate-pulse rounded bg-slate-100" />
                    </td>
                    <td className="px-4 py-3">
                        <div className="h-5 w-24 animate-pulse rounded-full bg-slate-100" />
                    </td>
                    <td className="hidden px-4 py-3 md:table-cell">
                        <div className="h-3 w-52 animate-pulse rounded bg-slate-100" />
                    </td>
                    <td className="px-4 py-3">
                        <div className="h-5 w-16 animate-pulse rounded-full bg-slate-100" />
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                        <div className="h-3 w-8 animate-pulse rounded bg-slate-100" />
                    </td>
                    <td className="hidden px-4 py-3 lg:table-cell">
                        <div className="h-3 w-32 animate-pulse rounded bg-slate-100" />
                    </td>
                </tr>
            ))}
        </>
    )
}

export default function EmailLogTable({ logs, isLoading }: EmailLogTableProps) {
    if (!isLoading && logs.length === 0) {
        return (
            <div className="rounded-xl border border-gray-200 bg-white py-16 text-center">
                <p className="text-sm text-gray-500">No email logs found</p>
            </div>
        )
    }

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
            <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                    <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wide text-gray-500">
                        <tr>
                            <th scope="col" className="px-4 py-3">
                                Recipient
                            </th>
                            <th scope="col" className="px-4 py-3">
                                Type
                            </th>
                            <th scope="col" className="hidden px-4 py-3 md:table-cell">
                                Subject
                            </th>
                            <th scope="col" className="px-4 py-3">
                                Status
                            </th>
                            <th scope="col" className="hidden px-4 py-3 lg:table-cell">
                                Invoices
                            </th>
                            <th scope="col" className="hidden px-4 py-3 lg:table-cell">
                                Sent at
                            </th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {isLoading ? (
                            <SkeletonRows />
                        ) : (
                            logs.map((log) => (
                                <tr key={log._id} className="align-top transition-colors hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <p className="max-w-[16rem] truncate font-medium text-gray-900">
                                            {log.email}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <TypeBadge type={log.type} />
                                    </td>
                                    <td className="hidden px-4 py-3 text-gray-600 md:table-cell">
                                        <p className="max-w-xs truncate" title={log.subject}>
                                            {log.subject}
                                        </p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <StatusCell log={log} />
                                    </td>
                                    <td className="hidden px-4 py-3 text-gray-600 lg:table-cell">
                                        {log.invoiceIds?.length ? log.invoiceIds.length : '—'}
                                    </td>
                                    <td className="hidden whitespace-nowrap px-4 py-3 text-gray-600 lg:table-cell">
                                        {formatDateTime(log.createdAt)}
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
