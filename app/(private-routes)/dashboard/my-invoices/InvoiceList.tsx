'use client'

import { useAuthContext } from '@/app/context/useAuthContext'
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import InvoiceCard from './InvoiceCard'
import { Invoice } from './invoices'

interface InvoiceListProps {
    invoices: Invoice[]
    isLoading: boolean
}

const HEAD_CLASS = 'h-12 px-3 text-sm font-normal text-slate-500'

export default function InvoiceList({ invoices, isLoading }: InvoiceListProps) {
    const { currentUser } = useAuthContext()

    if (invoices.length === 0 && !isLoading) {
        return (
            <div className="py-12 text-center bg-white border border-slate-200 rounded-xl">
                <p className="text-slate-400 text-sm">No matching result</p>
            </div>
        )
    }

    return (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Below xl each row is laid out as a card (see InvoiceCard) and the header is hidden. */}
            <Table className="block xl:table xl:min-w-[960px]">
                <TableHeader className="hidden xl:table-header-group">
                    <TableRow className="border-slate-200 hover:bg-transparent">
                        <TableHead className={`${HEAD_CLASS} pl-5`}>Client</TableHead>
                        <TableHead className={HEAD_CLASS}>Invoice</TableHead>
                        <TableHead className={HEAD_CLASS}>Due</TableHead>
                        <TableHead className={`${HEAD_CLASS} text-right`}>Amount</TableHead>
                        <TableHead className={`${HEAD_CLASS} pl-6`}>Status</TableHead>
                        <TableHead className="pr-5">
                            <span className="sr-only">Actions</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody className="block xl:table-row-group">
                    {invoices.map((invoice) => (
                        <InvoiceCard key={invoice._id} invoice={invoice} cu={currentUser} />
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}
