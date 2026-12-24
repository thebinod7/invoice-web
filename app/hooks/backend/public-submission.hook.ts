import { API_ROUTES } from '@/app/constants/api-routes'
import { SUBMISSION_STATUS } from '@/app/constants/collect'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { API_BASE_URL } from '@/app/helpers/config'
import { getRequest, postRequest } from '@/app/helpers/request'
import { useMutation, useQuery } from '@tanstack/react-query'

// The freelancer's side of Collect: no login needed

export type PublicCompany = {
    name: string
    billingAddress: string
    taxId: string | null
    currency: string
    paymentTermsDays: number
    instructions: string | null
    poNumberRequired: boolean
}

export type PublicRequest =
    | { accepting: true; company: PublicCompany; today: string }
    | { accepting: false; message: string }

export type SubmissionInput = {
    freelancer: { name: string; email: string; address?: string; taxId?: string }
    paymentDetails: string
    invoiceNumber: string
    issueDate: string
    dueDate: string
    poNumber?: string
    currency: string
    lineItems: { description: string; quantity: number; unitPriceMinor: number }[]
    discountPercent: number
    taxPercent: number
    notes?: string
}

export type SentInvoice = {
    status: typeof SUBMISSION_STATUS.DELIVERED
    invoiceNumber: string
    pdfToken: string
}

export type SubmitResult =
    | { status: typeof SUBMISSION_STATUS.CONFIRMATION_REQUIRED; submissionId: string }
    | (SentInvoice & { submissionId: string })

export type SubmissionPreview =
    | { status: typeof SUBMISSION_STATUS.DELIVERED; invoiceNumber: string }
    | {
          status: typeof SUBMISSION_STATUS.CONFIRMATION_REQUIRED
          companyName: string
          freelancer: {
              name: string
              email: string
              address: string | null
              taxId: string | null
          }
          invoiceNumber: string
          issueDate: string
          dueDate: string
          poNumber: string | null
          currency: string
          lineItems: {
              description: string
              quantity: number
              unitPriceMinor: number
              rowTotalMinor: number
          }[]
          discountPercent: number
          taxPercent: number
          subTotalMinor: number
          discountMinor: number
          taxMinor: number
          grandTotalMinor: number
          notes: string | null
          paymentDetailsMasked: string
          expiresAt: string
      }

export const getPdfUrl = (pdfToken: string) =>
    `${API_BASE_URL}${API_ROUTES.SUBMISSIONS}/pdf?t=${encodeURIComponent(pdfToken)}`

export const usePublicRequest = (slug: string) =>
    useQuery({
        queryKey: [QUERY_KEYS.COLLECT.PUBLIC_REQUEST, slug],
        queryFn: async (): Promise<PublicRequest> => {
            const { data } = await getRequest(
                `${API_ROUTES.PUBLIC_REQUEST}/${encodeURIComponent(slug)}`,
            )
            return data.result
        },
        retry: false,
        refetchOnWindowFocus: false,
    })

export const useSubmitInvoice = (slug: string) =>
    useMutation({
        mutationFn: async (input: SubmissionInput): Promise<SubmitResult> => {
            const { data } = await postRequest(
                `${API_ROUTES.PUBLIC_REQUEST}/${encodeURIComponent(slug)}/submissions`,
                input,
            )
            return data.result
        },
    })

export const useResendConfirmation = () =>
    useMutation({
        mutationFn: async (submissionId: string) => {
            await postRequest(`${API_ROUTES.SUBMISSIONS}/${submissionId}/resend`, {})
        },
    })

// Read-only on the server. A query, so it survives React mounting the page twice.
export const useSubmissionPreview = (token: string | null) =>
    useQuery({
        queryKey: [QUERY_KEYS.COLLECT.SUBMISSION_PREVIEW, token],
        queryFn: async (): Promise<SubmissionPreview> => {
            const { data } = await postRequest(`${API_ROUTES.SUBMISSIONS}/preview`, { token })
            return data.result
        },
        enabled: !!token,
        staleTime: Infinity,
        retry: false,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
    })

// Only ever called from a button: opening the email link must not send the invoice
export const useConfirmSubmission = () =>
    useMutation({
        mutationFn: async (token: string): Promise<SentInvoice> => {
            const { data } = await postRequest(`${API_ROUTES.SUBMISSIONS}/confirm`, { token })
            return data.result
        },
    })
