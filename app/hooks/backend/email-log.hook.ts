import { BEHAVIORAL_EMAIL_TYPES, EMAIL_LOGS_PER_PAGE, EMAIL_SEND_STATUS } from '@/app/constants'
import { API_ROUTES } from '@/app/constants/api-routes'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { getStaleTimeInMinutes } from '@/app/helpers'
import { getRequest } from '@/app/helpers/request'
import { keepPreviousData, useQuery } from '@tanstack/react-query'

/* =========================
   Admin — Behavioral email logs
========================= */

export type IEmailLog = {
    _id: string
    userId: string
    email: string
    type: BEHAVIORAL_EMAIL_TYPES
    subject: string
    invoiceIds: string[]
    provider: string
    status: EMAIL_SEND_STATUS
    messageId: string | null
    error: string | null
    createdAt: string
    updatedAt: string
    __v?: number
}

export type IEmailLogsMeta = {
    total: number
    lastPage: number
    currentPage: number
    perPage: number
}

export type IEmailLogsResponse = {
    rows: IEmailLog[]
    meta: IEmailLogsMeta
}

export type EmailLogsParams = {
    page?: number
    perPage?: number
    type?: BEHAVIORAL_EMAIL_TYPES
}

export const useListEmailLogsQuery = (
    { page, perPage, type }: EmailLogsParams = {},
    enabled = true,
) => {
    return useQuery({
        queryKey: [QUERY_KEYS.APP.EMAIL_LOGS, { page, perPage, type }],
        queryFn: () => {
            const params = new URLSearchParams()

            params.set('page', String(page ?? 1))
            params.set('perPage', String(perPage ?? EMAIL_LOGS_PER_PAGE))

            if (type) params.set('type', type)

            return getRequest(`${API_ROUTES.EMAIL_LOGS}?${params.toString()}`)
        },
        enabled,
        staleTime: getStaleTimeInMinutes(2),
        placeholderData: keepPreviousData,
    })
}
