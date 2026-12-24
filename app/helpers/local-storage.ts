import { APP_PATHS } from '../constants'
import { PLAN_PENDING_MAX_AGE_MS, PlanPendingStage } from '../constants/collect'

export const LOCAL_KEYS = {
    ACCESS_TOKEN: 'invAccessToken',
    MCP_AUTH: 'mcpAuth',
    RETURN_PATH: 'returnPath',
    PLAN_PENDING: 'companyPlanPending',
}

// Long enough to log in by magic link. After that, a login goes to the dashboard as usual.
const MCP_AUTH_MAX_AGE_MS = 30 * 60 * 1000

export const clearLocalStorage = () => {
    try {
        localStorage.clear()
    } catch (error) {}
}

export const saveInvoiceDetails = (invoiceDetails: any) => {
    try {
        localStorage.setItem('invoiceDetails', JSON.stringify(invoiceDetails))
    } catch (error) {}
}

export const getInvoiceDetails = () => {
    try {
        const invoiceDetails = localStorage.getItem('invoiceDetails')
        if (!invoiceDetails) return null
        return JSON.parse(invoiceDetails)
    } catch (error) {}
}

export const clearInvoiceDetails = () => {
    try {
        localStorage.removeItem('invoiceDetails')
    } catch (error) {}
}

export const saveReferralCode = (refCode: string) => {
    localStorage.setItem('referralCode', refCode)
}

export const getReferralCode = () => {
    return localStorage.getItem('referralCode') || null
}

// The AI app connection (WorkOS external_auth_id) to resume after login
export const saveMcpAuthId = (id: string) => {
    try {
        localStorage.setItem(LOCAL_KEYS.MCP_AUTH, JSON.stringify({ id, savedAt: Date.now() }))
    } catch (error) {}
}

export const getMcpAuthId = (): string | null => {
    try {
        const saved = JSON.parse(localStorage.getItem(LOCAL_KEYS.MCP_AUTH) || 'null')
        return saved && Date.now() - saved.savedAt < MCP_AUTH_MAX_AGE_MS ? saved.id : null
    } catch (error) {
        return null
    }
}

export const clearMcpAuthId = () => {
    try {
        localStorage.removeItem(LOCAL_KEYS.MCP_AUTH)
    } catch (error) {}
}

// Long enough to log in by magic link
const RETURN_PATH_MAX_AGE_MS = 30 * 60 * 1000

export const saveReturnPath = (path: string) => {
    try {
        localStorage.setItem(LOCAL_KEYS.RETURN_PATH, JSON.stringify({ path, savedAt: Date.now() }))
    } catch (error) {}
}

// Read once: a later login goes to the dashboard as usual
const takeReturnPath = (): string | null => {
    try {
        const saved = JSON.parse(localStorage.getItem(LOCAL_KEYS.RETURN_PATH) || 'null')
        localStorage.removeItem(LOCAL_KEYS.RETURN_PATH)
        return saved && Date.now() - saved.savedAt < RETURN_PATH_MAX_AGE_MS ? saved.path : null
    } catch (error) {
        return null
    }
}

export const getPostLoginPath = () =>
    getMcpAuthId() ? APP_PATHS.CONNECT_MCP : takeReturnPath() || APP_PATHS.DASHBOARD.HOME

// A Company purchase that the backend has not confirmed yet
export const savePlanPending = (stage: PlanPendingStage) => {
    try {
        localStorage.setItem(LOCAL_KEYS.PLAN_PENDING, JSON.stringify({ stage, savedAt: Date.now() }))
    } catch (error) {}
}

export const getPlanPending = (): PlanPendingStage | null => {
    try {
        const saved = JSON.parse(localStorage.getItem(LOCAL_KEYS.PLAN_PENDING) || 'null')
        return saved && Date.now() - saved.savedAt < PLAN_PENDING_MAX_AGE_MS ? saved.stage : null
    } catch (error) {
        return null
    }
}

export const clearPlanPending = () => {
    try {
        localStorage.removeItem(LOCAL_KEYS.PLAN_PENDING)
    } catch (error) {}
}
