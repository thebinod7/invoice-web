'use client'

import { InvoiceTabKey } from '@/app/constants/invoice-list'
import SearchBar from './Searchbar'
import StatusFilter from './StatusFilter'

interface FiltersSectionProps {
    search: string
    onSearchChange: (value: string) => void
    tab: InvoiceTabKey
    onTabChange: (value: InvoiceTabKey) => void
    tabCounts?: Record<InvoiceTabKey, number>
}

export default function FiltersSection({
    search,
    onSearchChange,
    tab,
    onTabChange,
    tabCounts,
}: FiltersSectionProps) {
    return (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4 md:mb-6">
            <StatusFilter value={tab} onChange={onTabChange} counts={tabCounts} />
            <SearchBar value={search} onChange={onSearchChange} />
        </div>
    )
}
