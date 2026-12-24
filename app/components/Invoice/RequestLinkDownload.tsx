'use client'

import { API_ROUTES } from '@/app/constants/api-routes'
import { invoicePdfName, saveBlob } from '@/app/helpers/download'
import { getRequest } from '@/app/helpers/request'
import { Button } from '@/components/ui/button'
import { useMutation } from '@tanstack/react-query'
import { Download } from 'lucide-react'
import { toast } from 'sonner'

// The only action on a request-link invoice, on every plan
export default function RequestLinkDownload({
    invoiceId,
    invoiceNumber,
}: {
    invoiceId: string
    invoiceNumber: string
}) {
    const download = useMutation({
        mutationFn: async () => {
            const { data } = await getRequest(`${API_ROUTES.SENT_COLLECT}/${invoiceId}/pdf`, {
                responseType: 'blob',
            })
            saveBlob(data, invoicePdfName(invoiceNumber))
        },
        onError: () => toast.error('Could not download the PDF'),
    })

    return (
        <Button variant="outline" size="sm" disabled={download.isPending} onClick={() => download.mutate()}>
            <Download />
            Download PDF
        </Button>
    )
}
