import { API_ROUTES } from '@/app/constants/api-routes'
import {
    COLLECT_ERROR_CODES,
    NotAcceptingReason,
    RequestLinkStatus,
} from '@/app/constants/collect'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { PLAN_CODES, SUBSCRIPTION_INTERVALS } from '@/app/constants/plan'
import { getCollectError } from '@/app/helpers/collect-error'
import { getRequest, patchRequest, postRequest } from '@/app/helpers/request'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

export type CompanyInput = {
    name: string
    billingAddress: string
    invoiceEmail: string
    taxId: string
    timeZone: string
    defaultCurrency: string
    paymentTermsDays: number
    poNumberRequired: boolean
    instructions: string
}

export type CompanyPlan = {
    companyAccess: boolean
    currentPlan: PLAN_CODES
    interval: BillingInterval | null
    company: {
        status: string
        currentPeriodEnd: string
        gracePeriodEndsAt: string | null
    } | null
    pendingDowngrade: {
        planCode: PLAN_CODES
        interval: BillingInterval
        effectiveAt: string
    } | null
    canCheckout: boolean
    canUpgrade: boolean
    canDowngrade: boolean
    // null while the payment provider can't be reached
    prices: {
        company: { amountMinor: number; currency: string; interval: BillingInterval }
        foundingOffer: {
            available: boolean
            amountMinor: number
            cycles: number | null
            renewsAtMinor: number
        } | null
    } | null
}

export type BillingInterval = (typeof SUBSCRIPTION_INTERVALS)[keyof typeof SUBSCRIPTION_INTERVALS]

export type Company = Omit<CompanyInput, 'taxId' | 'instructions'> & {
    id: string
    taxId: string | null
    instructions: string | null
    invoiceEmailVerified: boolean
    pendingInvoiceEmail: string | null
    requestLink: { slug: string; url: string; status: RequestLinkStatus } | null
    accepting: boolean
    notAcceptingReason: NotAcceptingReason | null
    trial: { used: number; size: number; remaining: number }
    plan: CompanyPlan
}

// null means the user has no company yet. Any other failure is an error: a 404
// without a code is Collect being switched off.
export const useCompanyQuery = ({
    enabled = true,
    refetchInterval = false,
}: { enabled?: boolean; refetchInterval?: number | false } = {}) =>
    useQuery({
        enabled,
        refetchInterval,
        queryKey: [QUERY_KEYS.COLLECT.COMPANY],
        queryFn: async (): Promise<Company | null> => {
            try {
                const { data } = await getRequest(API_ROUTES.COMPANY)
                return data.result
            } catch (error) {
                if (getCollectError(error).code === COLLECT_ERROR_CODES.NOT_FOUND) return null
                throw error
            }
        },
        retry: false,
    })

// Every company endpoint that changes something returns the whole company
function useCompanyMutation<TInput = void>(request: (input: TInput) => Promise<{ data: any }>) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: async (input: TInput): Promise<Company> => (await request(input)).data.result,
        onSuccess: (company) => {
            queryClient.setQueryData([QUERY_KEYS.COLLECT.COMPANY], company)
        },
    })
}

export const useCreateCompany = () =>
    useCompanyMutation((input: CompanyInput) => postRequest(API_ROUTES.COMPANY, input))

export const useUpdateCompany = () =>
    useCompanyMutation((input: Partial<CompanyInput>) => patchRequest(API_ROUTES.COMPANY, input))

export const useSetLinkStatus = () =>
    useCompanyMutation((status: RequestLinkStatus) =>
        patchRequest(`${API_ROUTES.COMPANY}/request-link`, { status }),
    )

export const useReplaceLink = () =>
    useCompanyMutation(() => postRequest(`${API_ROUTES.COMPANY}/request-link/replace`, {}))

// A query, so a token that works once is sent once, and the result still arrives when
// React mounts the page twice. A mutation started from an effect loses it.
export const useVerifyInvoiceEmail = (token: string | null, enabled: boolean) => {
    const queryClient = useQueryClient()

    return useQuery({
        queryKey: [QUERY_KEYS.COLLECT.VERIFY_EMAIL, token],
        queryFn: async (): Promise<Company> => {
            const { data } = await postRequest(`${API_ROUTES.COMPANY}/invoice-email/verify`, {
                token,
            })
            queryClient.setQueryData([QUERY_KEYS.COLLECT.COMPANY], data.result)
            return data.result
        },
        enabled: enabled && !!token,
        staleTime: Infinity,
        retry: false,
        retryOnMount: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    })
}

export const useResendVerification = () =>
    useMutation({
        mutationFn: async (): Promise<{ sent: boolean }> => {
            const { data } = await postRequest(`${API_ROUTES.COMPANY}/invoice-email/resend`, {})
            return data.result
        },
    })
