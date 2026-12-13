'use client'

import { PAZE_SIZE } from '@/app/constants'
import {
    InvoiceStats,
    useListMyInvoieHistory,
    useMyInvoiceTabCounts,
} from '@/app/hooks/backend/invoice.hook'
import { useDebounce } from '@/app/hooks/ui/debounce'
import { useEffect, useMemo, useState } from 'react'
import FiltersSection from './FiltersSection'
import InvoiceList from './InvoiceList'
import { LoadMore } from '@/app/components/LoadMore'
import { INVOICE_TABS, INVOICE_TAB_KEYS, InvoiceTabKey } from '@/app/constants/invoice-list'
import InvoiceSummaryCards from './InvoiceSummaryCards'
import { Invoice } from './invoices'

const DEBOUNCE_DELAY = 1000

export default function MyInvoicesClient() {
    const [search, setSearch] = useState('')
    const [tab, setTab] = useState<InvoiceTabKey>(INVOICE_TAB_KEYS.ALL)
    const activeTab = INVOICE_TABS.find((t) => t.key === tab) ?? INVOICE_TABS[0]
    const debouncedSearch = useDebounce(search, DEBOUNCE_DELAY)

    const { data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage }: any =
        useListMyInvoieHistory({
            status: activeTab.apiStatus,
            overdue: activeTab.overdue,
            search: debouncedSearch,
            perPage: PAZE_SIZE,
        })

    const { data: tabCounts } = useMyInvoiceTabCounts(debouncedSearch)

    const invoices: Invoice[] = useMemo(
        () => data?.pages.flatMap((page: any) => page?.data?.result?.rows) ?? [],
        [data],
    )

    // Stats ignore the list filters, so keep showing the last ones while a new
    // tab/search loads. The last page holds the most recently fetched copy.
    const latestStats: InvoiceStats[] | undefined = data?.pages.at(-1)?.data?.result?.stats
    const [stats, setStats] = useState<InvoiceStats[]>()
    useEffect(() => {
        if (latestStats) setStats(latestStats)
    }, [latestStats])

    const handleLoadMore = () => {
        if (hasNextPage) fetchNextPage()
    }

    const totalCount = data?.pages[0]?.data?.result?.meta?.total ?? 0
    const shownCount = invoices.length
    // const currentPage = data?.pages.length ?? 0
    // const lastPage = data?.pages[0]?.data?.result?.meta?.lastPage ?? 0

    return (
        <div className="min-h-screen shrink-0 bg-slate-50">
            <div className="mx-auto px-4 md:px-6 py-6 md:py-10">
                <InvoiceSummaryCards stats={latestStats ?? stats} isLoading={isLoading} />

                {/* Filters */}
                <FiltersSection
                    search={search}
                    onSearchChange={setSearch}
                    tab={tab}
                    onTabChange={setTab}
                    tabCounts={tabCounts}
                />

                {/* Invoice List */}
                {isLoading ? (
                    <div className="text-center py-10">Loading...</div>
                ) : (
                    <InvoiceList invoices={invoices} isLoading={isLoading} />
                )}

                {!isLoading && invoices.length > 0 && (
                    <LoadMore
                        shownCount={shownCount}
                        totalCount={totalCount}
                        handleLoadMoreClick={handleLoadMore}
                        isLoading={isFetchingNextPage}
                    />
                )}
            </div>
        </div>
    )
}
