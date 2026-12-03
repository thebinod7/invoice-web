'use client'

import {
    BEHAVIORAL_EMAIL_TYPES,
    EMAIL_LOGS_PER_PAGE,
    EMAIL_LOGS_RETENTION_DAYS,
    USER_ROLES,
} from '@/app/constants'
import { useAuthContext } from '@/app/context/useAuthContext'
import { isForbidden } from '@/app/helpers'
import { useListEmailLogsQuery } from '@/app/hooks/backend/email-log.hook'
import MiniLoader from '@/ui/MiniLoader'
import Pagination from '@/ui/Pagination'
import { ShieldAlert } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import EmailLogTable from './EmailLogTable'
import EmailTypeFilter from './EmailTypeFilter'

export default function EmailLogsClient() {
    const { currentUser, isLoading: isAuthLoading } = useAuthContext()
    const isAdmin = currentUser?.role === USER_ROLES.ADMIN

    const [type, setType] = useState<BEHAVIORAL_EMAIL_TYPES | ''>('')
    const [page, setPage] = useState(1)

    const { data, isLoading, isFetching, isError, error } = useListEmailLogsQuery(
        { page, perPage: EMAIL_LOGS_PER_PAGE, type: type || undefined },
        isAdmin,
    )

    const logs = useMemo(() => data?.data?.result?.rows ?? [], [data])
    const meta = data?.data?.result?.meta

    // Guard against landing on a page that no longer exists (e.g. after filtering).
    useEffect(() => {
        if (!meta?.lastPage) return
        if (page > meta.lastPage) setPage(meta.lastPage)
    }, [meta?.lastPage, page])

    useEffect(() => {
        if (isError) {
            toast.error(
                isForbidden(error)
                    ? 'You do not have permission to view email logs.'
                    : 'Could not load email logs. Please try again.',
            )
        }
    }, [isError, error])

    const handleTypeChange = (value: BEHAVIORAL_EMAIL_TYPES | '') => {
        setType(value)
        setPage(1)
    }

    if (isAuthLoading) {
        return (
            <div className="flex h-full items-center justify-center">
                <MiniLoader />
            </div>
        )
    }

    if (!isAdmin) {
        return (
            <div className="min-h-screen bg-slate-50">
                <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:px-8">
                    <div className="mx-auto max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center">
                        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                            <ShieldAlert className="h-6 w-6" />
                        </div>
                        <h1 className="text-lg font-semibold text-gray-900">
                            Admin access required
                        </h1>
                        <p className="mt-2 text-sm text-gray-600">
                            You do not have permission to view email logs. Please contact an
                            administrator if you think this is a mistake.
                        </p>
                    </div>
                </div>
            </div>
        )
    }

    const total = meta?.total ?? 0

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="mx-auto px-4 py-6 md:px-6 md:py-10">
                <div className="mb-4 md:mb-6">
                    <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Email logs</h1>
                    {!isLoading && (
                        <p className="mt-1 text-sm text-gray-600">
                            {total} {total === 1 ? 'log' : 'logs'}
                        </p>
                    )}
                </div>

                <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between md:mb-6">
                    <EmailTypeFilter value={type} onChange={handleTypeChange} />
                    <p className="text-xs text-gray-500">
                        Logs are kept for {EMAIL_LOGS_RETENTION_DAYS} days.
                    </p>
                </div>

                {isError ? (
                    <div className="rounded-xl border border-red-200 bg-red-50 py-16 text-center">
                        <p className="text-sm text-red-700">
                            {isForbidden(error)
                                ? 'You do not have permission to view email logs.'
                                : 'Could not load email logs. Please try again.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <EmailLogTable logs={logs} isLoading={isLoading} />

                        {meta && !isLoading && (
                            <Pagination
                                currentPage={meta.currentPage}
                                lastPage={meta.lastPage}
                                total={meta.total}
                                perPage={meta.perPage}
                                isLoading={isFetching}
                                ariaLabel="Email logs pagination"
                                onPageChange={setPage}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    )
}
