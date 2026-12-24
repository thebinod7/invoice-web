import { AxiosError, AxiosProgressEvent } from 'axios'
import { API_ROUTES } from '@/app/constants/api-routes'
import { RECEIVED_PAGE_SIZE, ReceivedFilter, ReceivedStatus } from '@/app/constants/collect'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { invoicePdfName, saveBlob } from '@/app/helpers/download'
import { delRequest, getRequest, postRequest } from '@/app/helpers/request'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type ReceivedRow = {
    id: string
    freelancerName: string
    freelancerEmail: string
    firstLineItem: string
    invoiceNumber: string
    dueDate: string
    amountMinor: number
    currency: string
    status: ReceivedStatus
    receivedAt: string
    paidAt: string | null
}

export type ReceivedDetail = ReceivedRow & {
    freelancer: { name: string; email: string; address: string | null; taxId: string | null }
    issueDate: string
    poNumber: string | null
    // Major units, unlike the ...Minor totals
    lineItems: { description: string; quantity: number; unitPrice: number; rowTotal: number }[]
    discountPercent: number
    taxPercent: number
    subTotalMinor: number
    discountMinor: number
    taxMinor: number
    grandTotalMinor: number
    notes: string | null
    paymentDetails: string | null
    identityWarning: string
}

export type ReceivedList = {
    rows: ReceivedRow[]
    meta: { total: number; currentPage: number; perPage: number; lastPage: number }
}

export type ReceivedSummary = {
    counts: Record<ReceivedFilter, number>
    totals: {
        currency: string
        toPayMinor: number
        dueIn7DaysMinor: number
        overdueMinor: number
        paidThisMonthMinor: number
    }[]
}

export const useReceivedList = (status: ReceivedFilter, search: string, page: number) =>
    useQuery({
        queryKey: [QUERY_KEYS.COLLECT.RECEIVED_LIST, status, search, page],
        queryFn: async (): Promise<ReceivedList> => {
            const { data } = await getRequest(API_ROUTES.RECEIVED_INVOICES, {
                params: { status, search: search || undefined, page, perPage: RECEIVED_PAGE_SIZE },
            })
            return data.result
        },
        placeholderData: keepPreviousData,
    })

export const useReceivedSummary = () =>
    useQuery({
        queryKey: [QUERY_KEYS.COLLECT.RECEIVED_SUMMARY],
        queryFn: async (): Promise<ReceivedSummary> => {
            const { data } = await getRequest(`${API_ROUTES.RECEIVED_INVOICES}/summary`)
            return data.result
        },
    })

export const useReceivedInvoice = (id: string | null) =>
    useQuery({
        queryKey: [QUERY_KEYS.COLLECT.RECEIVED_DETAIL, id],
        queryFn: async (): Promise<ReceivedDetail> => {
            const { data } = await getRequest(`${API_ROUTES.RECEIVED_INVOICES}/${id}`)
            return data.result
        },
        enabled: !!id,
        retry: false,
    })

// Refetched after a failure too: the invoice may already be gone or changed
const useRefreshReceived = () => {
    const queryClient = useQueryClient()

    return () =>
        Promise.all(
            [
                QUERY_KEYS.COLLECT.RECEIVED_LIST,
                QUERY_KEYS.COLLECT.RECEIVED_SUMMARY,
                QUERY_KEYS.COLLECT.RECEIVED_DETAIL,
            ].map((key) => queryClient.invalidateQueries({ queryKey: [key] })),
        )
}

export const useSetPaid = () => {
    const refresh = useRefreshReceived()

    return useMutation({
        mutationFn: async ({ id, paid }: { id: string; paid: boolean }): Promise<ReceivedRow> => {
            const action = paid ? 'mark-paid' : 'mark-unpaid'
            const { data } = await postRequest(`${API_ROUTES.RECEIVED_INVOICES}/${id}/${action}`, {})
            return data.result
        },
        onSettled: refresh,
    })
}

export const useRemoveReceived = () => {
    const refresh = useRefreshReceived()

    return useMutation({
        mutationFn: async (id: string) => {
            await delRequest(`${API_ROUTES.RECEIVED_INVOICES}/${id}`)
        },
        onSettled: refresh,
    })
}

export const useDownloadReceivedPdf = () =>
    useMutation({
        mutationFn: async ({ id, invoiceNumber }: { id: string; invoiceNumber: string }) => {
            const { data } = await getRequest(`${API_ROUTES.RECEIVED_INVOICES}/${id}/pdf`, {
                responseType: 'blob',
            })
            saveBlob(data, invoicePdfName(invoiceNumber))
        },
    })

type ExportRequest = { month: string; onProgress: (bytes: number) => void }

// Refusals arrive as a blob too, so they are turned back into JSON for getCollectError
const readBlobError = async (error: unknown) => {
    const response = (error as AxiosError | undefined)?.response
    if (response?.data instanceof Blob) {
        try {
            response.data = JSON.parse(await response.data.text())
        } catch {}
    }
    return error
}

export const useExportMonth = () =>
    useMutation({
        mutationFn: async ({ month, onProgress }: ExportRequest) => {
            try {
                const { data } = await getRequest(API_ROUTES.EXPORTS, {
                    params: { month },
                    responseType: 'blob',
                    onDownloadProgress: (event: AxiosProgressEvent) => onProgress(event.loaded),
                })
                saveBlob(data, `invoices-${month}.zip`)
            } catch (error) {
                throw await readBlobError(error)
            }
        },
    })
