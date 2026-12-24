'use client'

import {
    COLLECT_ERROR_CODES,
    EXPORT_FAILED_MESSAGE,
    EXPORT_LIMIT_MESSAGE,
    EXPORT_MONTHS_SHOWN,
} from '@/app/constants/collect'
import { formatMonth, recentMonths } from '@/app/helpers/collect-date'
import { getCollectError } from '@/app/helpers/collect-error'
import { useExportMonth } from '@/app/hooks/backend/received.hook'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Spinner } from '@/components/ui/spinner'
import { AxiosError } from 'axios'
import { Download } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

const formatSize = (bytes: number) =>
    bytes < 1024 * 1024
        ? `${Math.round(bytes / 1024)} KB`
        : `${(bytes / (1024 * 1024)).toFixed(1)} MB`

// Available on every plan, including the trial and after a subscription ends
export default function ExportDialog({ timeZone }: { timeZone: string }) {
    const months = recentMonths(timeZone, EXPORT_MONTHS_SHOWN)
    const [open, setOpen] = useState(false)
    const [month, setMonth] = useState(months[0])
    const [received, setReceived] = useState(0)
    const exportMonth = useExportMonth()

    const handleDownload = () => {
        setReceived(0)
        exportMonth.mutate(
            { month, onProgress: setReceived },
            {
                onSuccess: () => {
                    setOpen(false)
                    toast.success(`Export for ${formatMonth(month)} downloaded`)
                },
            },
        )
    }

    // Shown in the dialog, so it is still there if the dialog was closed meanwhile
    const getErrorMessage = () => {
        const answered = !!(exportMonth.error as AxiosError | null)?.response
        if (!answered) return EXPORT_FAILED_MESSAGE
        const { code, message } = getCollectError(exportMonth.error)
        return code === COLLECT_ERROR_CODES.RATE_LIMITED ? EXPORT_LIMIT_MESSAGE : message
    }

    return (
        <Dialog
            open={open}
            onOpenChange={(next) => {
                setOpen(next)
                if (next && !exportMonth.isPending) exportMonth.reset()
            }}
        >
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="bg-white">
                    {exportMonth.isPending ? <Spinner /> : <Download />}
                    Export
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Monthly export</DialogTitle>
                    <DialogDescription>
                        A ZIP with the PDF of every invoice received in that month and a CSV summary.
                        Removed invoices are left out.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-1.5">
                    <Label htmlFor="exportMonth">Month</Label>
                    <select
                        id="exportMonth"
                        value={month}
                        disabled={exportMonth.isPending}
                        onChange={(e) => {
                            setMonth(e.target.value)
                            exportMonth.reset()
                        }}
                        className="h-9 w-full rounded-md border border-gray-200 bg-white px-3 text-sm"
                    >
                        {months.map((value) => (
                            <option key={value} value={value}>
                                {formatMonth(value)}
                            </option>
                        ))}
                    </select>
                </div>
                {exportMonth.isPending && (
                    <p role="status" className="text-sm text-gray-500">
                        Preparing your export
                        {received > 0 && ` · ${formatSize(received)} downloaded`}. Keep this page
                        open.
                    </p>
                )}
                {exportMonth.isError && (
                    <p role="alert" className="text-sm text-red-600">
                        {getErrorMessage()}
                    </p>
                )}
                <DialogFooter>
                    <Button
                        onClick={handleDownload}
                        disabled={exportMonth.isPending}
                        className="bg-emerald-600 text-white hover:bg-emerald-700"
                    >
                        {exportMonth.isPending ? 'Preparing…' : 'Download ZIP'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
