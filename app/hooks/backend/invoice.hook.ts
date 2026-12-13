import { PAZE_SIZE } from '@/app/constants'
import { INVOICE_TABS, InvoiceTabKey } from '@/app/constants/invoice-list'
import { API_ROUTES } from '@/app/constants/api-routes'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { getStaleTimeInMinutes } from '@/app/helpers'
import { getRequest, postRequest } from '@/app/helpers/request'
import { keepPreviousData, useInfiniteQuery, useQuery } from '@tanstack/react-query'

export const useGetActiveAd = () => {
    return useQuery({
        queryKey: [QUERY_KEYS.APP.ACTIVE_AD],
        queryFn: () => getRequest(`${API_ROUTES.APP}/active-ad`),
        enabled: true,
        staleTime: getStaleTimeInMinutes(2),
    })
}

export const useGetInvoiceById = (id: string) => {
    return useQuery({
        queryKey: [QUERY_KEYS.INVOICE.GET_BY_ID, id],
        queryFn: () => getRequest(`${API_ROUTES.INVOICES}/${id}`),
        enabled: true,
        staleTime: 0,
    })
}

export const useListMyInvoices = (query: any) => {
    const queryString = new URLSearchParams(query).toString()
    return useQuery({
        queryKey: [QUERY_KEYS.INVOICE.MY_LIST, query],
        queryFn: () => getRequest(`${API_ROUTES.INVOICES}/me?${queryString}`),
        enabled: true,
        staleTime: getStaleTimeInMinutes(2),
    })
}

export const useFetchInvoiceByPrompt = (prompt: string) => {
    return useQuery({
        queryKey: [QUERY_KEYS.INVOICE.FETCH_BY_PROMPT, prompt],
        queryFn: () => postRequest(`${API_ROUTES.GENERATE_INVOICE}/generate-with-ai`, { prompt }),
        enabled: true,
        staleTime: getStaleTimeInMinutes(0),
    })
}

/* =========================
   Types
========================= */

export type Invoice = {
    id: string
    // add other invoice fields here
}

type InvoiceMeta = {
    currentPage: number
    lastPage: number
    perPage: number
    total: number
}

export type InvoiceStats = {
    currency: string
    outstanding: { amount: number; count: number }
    overdue: { amount: number; count: number; oldestDays: number }
    paid: { amount: number; count: number } // current year only
}

type InvoiceListResponse = {
    data: {
        result: {
            rows: Invoice[]
            meta: InvoiceMeta
            stats: InvoiceStats[] // one entry per currency; ignores list filters
        }
    }
}

type InvoiceListParams = {
    status?: string
    overdue?: boolean
    search?: string
    perPage?: number
}

const fetchMyInvoices = (
    { status, overdue, search, perPage }: InvoiceListParams,
    page: number,
): Promise<InvoiceListResponse> => {
    const params = new URLSearchParams()

    params.set('page', page.toString())
    params.set('perPage', (perPage ?? PAZE_SIZE).toString())

    if (status) params.set('status', status)
    if (overdue) params.set('overdue', 'true')
    if (search) params.set('search', search)

    return getRequest(`${API_ROUTES.INVOICES}/me?${params.toString()}`)
}

// Number of invoices under each tab for the current search. The API has no counts
// endpoint, so this reads meta.total from a one-row request per tab.
// Keyed under MY_LIST so it refreshes whenever the list is invalidated.
export const useMyInvoiceTabCounts = (search: string) => {
    return useQuery({
        queryKey: [QUERY_KEYS.INVOICE.MY_LIST, QUERY_KEYS.INVOICE.MY_TAB_COUNTS, search],
        queryFn: async () => {
            const entries = await Promise.all(
                INVOICE_TABS.map(async ({ key, apiStatus, overdue }) => {
                    const res = await fetchMyInvoices(
                        { status: apiStatus, overdue, search, perPage: 1 },
                        1,
                    )
                    return [key, res.data.result.meta.total] as const
                }),
            )
            return Object.fromEntries(entries) as Record<InvoiceTabKey, number>
        },
        placeholderData: keepPreviousData,
        staleTime: getStaleTimeInMinutes(2),
    })
}

export const useListMyInvoieHistory = (baseQuery: InvoiceListParams) => {
    const { status, overdue, search, perPage } = baseQuery

    return useInfiniteQuery<
        InvoiceListResponse, // QueryFn return type
        Error, // Error type
        InvoiceListResponse, // Data type
        [string, InvoiceListParams], // QueryKey type
        number // PageParam type
    >({
        queryKey: [QUERY_KEYS.INVOICE.MY_LIST, { status, overdue, search, perPage }],

        initialPageParam: 1, // REQUIRED in v5

        queryFn: ({ pageParam }) => fetchMyInvoices(baseQuery, pageParam),

        getNextPageParam: (lastPage) => {
            const meta = lastPage.data.result.meta

            return meta.currentPage < meta.lastPage ? meta.currentPage + 1 : undefined
        },

        staleTime: getStaleTimeInMinutes(2),
    })
}
