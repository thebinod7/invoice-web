import { AxiosError } from 'axios'
import {
    COLLECT_FALLBACK_ERROR_MESSAGE,
    COLLECT_STATUS_MESSAGES,
    CollectErrorCode,
} from '../constants/collect'

export type CollectError = {
    status?: number
    // Missing for login, feature flag, origin check and per-IP limit errors
    code?: CollectErrorCode
    message: string
    // Dot paths, such as 'freelancer.email' or 'lineItems.0.quantity'
    fields: Record<string, string>
}

// Use this for Collect endpoints instead of sanitizeError, whose 403 and 409
// messages are about other features.
export const getCollectError = (error: unknown): CollectError => {
    const response = (error as AxiosError<any> | undefined)?.response
    const status = response?.status
    const result = response?.data?.result

    return {
        status,
        code: result?.code,
        message:
            (result?.code && result?.message) ||
            (status && COLLECT_STATUS_MESSAGES[status]) ||
            COLLECT_FALLBACK_ERROR_MESSAGE,
        fields: result?.fields ?? {},
    }
}
