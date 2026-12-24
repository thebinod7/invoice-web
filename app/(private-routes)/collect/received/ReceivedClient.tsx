'use client'

import { APP_PATHS } from '@/app/constants'
import {
    RECEIVED_FILTER_ALL,
    RECEIVED_PAGE_SIZE,
    RECEIVED_SEARCH_DEBOUNCE_MS,
    RECEIVED_SEARCH_MAX,
    RECEIVED_TABS,
    ReceivedFilter,
} from '@/app/constants/collect'
import { getCollectError } from '@/app/helpers/collect-error'
import { Company, useCompanyQuery } from '@/app/hooks/backend/company.hook'
import { useReceivedList, useReceivedSummary } from '@/app/hooks/backend/received.hook'
import { useDebounce } from '@/app/hooks/ui/debounce'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { PageSpinner } from '@/ui/PageSpinner'
import Pagination from '@/ui/Pagination'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import RequestLinkField from '../components/RequestLinkField'
import ExportDialog from './ExportDialog'
import ReceivedDrawer from './ReceivedDrawer'
import ReceivedList from './ReceivedList'
import TotalCards from './TotalCards'
import TrialNotice from './TrialNotice'
import { usePaidToggle } from './usePaidToggle'

const NOT_FOUND_STATUS = 404

function Empty({ message, children }: { message: string; children?: React.ReactNode }) {
    return (
        <div className="space-y-3 rounded-xl border border-gray-200 bg-white px-4 py-12 text-center text-sm text-gray-500">
            <p>{message}</p>
            {children}
        </div>
    )
}

function Inbox({ company }: { company: Company }) {
    const [status, setStatus] = useState<ReceivedFilter>(RECEIVED_FILTER_ALL)
    const [search, setSearch] = useState('')
    const [page, setPage] = useState(1)
    const [openId, setOpenId] = useState<string | null>(null)
    const debouncedSearch = useDebounce(search, RECEIVED_SEARCH_DEBOUNCE_MS).trim()

    const list = useReceivedList(status, debouncedSearch, page)
    const summary = useReceivedSummary()
    const { setPaid, pendingId } = usePaidToggle()

    // Removing the last invoice of the last page would otherwise leave an empty page
    const lastPage = list.data?.meta.lastPage
    useEffect(() => {
        if (!list.isPlaceholderData && lastPage && page > lastPage) setPage(lastPage)
    }, [list.isPlaceholderData, lastPage, page])

    const renderList = () => {
        if (list.isLoading) return <PageSpinner />
        if (!list.data) {
            return (
                <Empty message={getCollectError(list.error).message}>
                    <Button variant="outline" size="sm" onClick={() => list.refetch()}>
                        Try again
                    </Button>
                </Empty>
            )
        }
        if (list.data.rows.length === 0) {
            if (debouncedSearch) return <Empty message="No invoices match your search." />
            if (status !== RECEIVED_FILTER_ALL) return <Empty message={`No ${status} invoices.`} />
            return <Empty message="No invoices yet. Send your request link to your freelancers." />
        }
        return (
            <>
                <ReceivedList
                    rows={list.data.rows}
                    pendingId={pendingId}
                    onOpen={setOpenId}
                    onSetPaid={setPaid}
                />
                <Pagination
                    currentPage={list.data.meta.currentPage}
                    lastPage={list.data.meta.lastPage}
                    total={list.data.meta.total}
                    perPage={RECEIVED_PAGE_SIZE}
                    isLoading={list.isFetching}
                    onPageChange={setPage}
                />
            </>
        )
    }

    return (
        <>
            <TrialNotice company={company} />

            {company.requestLink && (
                <Card className="p-4">
                    <p className="mb-2 text-sm font-medium text-gray-900">Your request link</p>
                    <RequestLinkField companyId={company.id} url={company.requestLink.url} />
                </Card>
            )}

            {summary.data && <TotalCards totals={summary.data.totals} />}

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div role="tablist" aria-label="Filter by status" className="flex gap-1 overflow-x-auto">
                    {RECEIVED_TABS.map((tab) => (
                        <button
                            key={tab.key}
                            type="button"
                            role="tab"
                            aria-selected={status === tab.key}
                            onClick={() => {
                                setStatus(tab.key)
                                setPage(1)
                            }}
                            className={cn(
                                'whitespace-nowrap rounded-lg px-3 py-1.5 text-sm',
                                status === tab.key
                                    ? 'bg-emerald-600 font-medium text-white'
                                    : 'text-gray-600 hover:bg-gray-100',
                            )}
                        >
                            {tab.label}
                            {summary.data && ` (${summary.data.counts[tab.key]})`}
                        </button>
                    ))}
                </div>
                <Input
                    type="search"
                    aria-label="Search by freelancer or invoice number"
                    placeholder="Search name, email or number"
                    maxLength={RECEIVED_SEARCH_MAX}
                    value={search}
                    onChange={(e) => {
                        setSearch(e.target.value)
                        setPage(1)
                    }}
                    className="bg-white sm:max-w-xs"
                />
            </div>

            <div>{renderList()}</div>

            <ReceivedDrawer
                id={openId}
                pendingId={pendingId}
                onSetPaid={setPaid}
                onClose={() => setOpenId(null)}
            />
        </>
    )
}

export default function ReceivedClient() {
    const { data: company, error, isLoading, refetch } = useCompanyQuery()

    if (isLoading) return <PageSpinner />

    const renderBody = () => {
        if (company === undefined) {
            const isOff = getCollectError(error).status === NOT_FOUND_STATUS
            return (
                <Empty message={isOff ? 'Collect Invoices is not available right now.' : 'Could not load your company.'}>
                    {!isOff && (
                        <Button variant="outline" size="sm" onClick={() => refetch()}>
                            Try again
                        </Button>
                    )}
                </Empty>
            )
        }
        if (company === null) {
            return (
                <Empty message="Set up your company to get a request link and receive invoices.">
                    <Button asChild className="bg-emerald-600 text-white hover:bg-emerald-700">
                        <Link href={APP_PATHS.COLLECT.COMPANY}>Set up company</Link>
                    </Button>
                </Empty>
            )
        }
        return <Inbox company={company} />
    }

    return (
        <div className="min-w-0 space-y-4 px-4 py-6 md:px-6 md:py-10">
            <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl font-semibold tracking-tight text-gray-900">
                    Received Invoices
                </h1>
                {company && <ExportDialog timeZone={company.timeZone} />}
            </div>
            {renderBody()}
        </div>
    )
}
