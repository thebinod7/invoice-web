'use client'

import { API_ROUTES } from '@/app/constants/api-routes'
import {
    COMPANY_SUBSCRIPTION_STATUS,
    PLAN_PENDING_STAGE,
    PLAN_POLL_INTERVAL_MS,
    PLAN_POLL_LIMIT_MS,
    PlanPendingStage,
} from '@/app/constants/collect'
import { PLAN_CODES } from '@/app/constants/plan'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { useAuthContext } from '@/app/context/useAuthContext'
import { clearPlanPending, getPlanPending, savePlanPending } from '@/app/helpers/local-storage'
import { delRequest, postRequest } from '@/app/helpers/request'
import { useCanCollect } from '@/app/hooks/ui/useCanCollect'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { BillingInterval, CompanyPlan, useCompanyQuery } from './company.hook'

const PLAN_URL = `${API_ROUTES.COMPANY}/plan`

export const useCompanyCheckout = () =>
    useMutation({
        mutationFn: async (foundingOffer: boolean): Promise<string> => {
            const { data } = await postRequest(`${PLAN_URL}/checkout`, { foundingOffer })
            const url = data.result?.checkoutUrl
            if (!url) throw new Error('Checkout returned no URL')
            return url
        },
    })

// Every plan change ends by reading the company again, whether it worked or not
function usePlanMutation<TInput = void>(request: (input: TInput) => Promise<unknown>) {
    const queryClient = useQueryClient()

    return useMutation({
        mutationFn: request,
        onSettled: () =>
            queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COLLECT.COMPANY] }),
    })
}

export const useCompanyUpgrade = () =>
    usePlanMutation(() => postRequest(`${PLAN_URL}/upgrade`, {}))

export const useRequestDowngrade = () =>
    usePlanMutation((interval: BillingInterval) =>
        postRequest(`${PLAN_URL}/downgrade`, { interval }),
    )

export const useUndoDowngrade = () => usePlanMutation(() => delRequest(`${PLAN_URL}/downgrade`))

// Waits for a Company purchase to arrive, then refreshes the signed-in user
export const usePlanActivation = () => {
    const queryClient = useQueryClient()
    const { isLoggedIn, refreshAuthState } = useAuthContext()
    // Read after mount: local storage does not exist on the server
    const [stage, setStage] = useState<PlanPendingStage | null>(null)
    const [timedOut, setTimedOut] = useState(false)
    useEffect(() => setStage(getPlanPending()), [])

    const waiting = stage === PLAN_PENDING_STAGE.ACTIVATING
    const { data: company } = useCompanyQuery({
        // Also runs on /pricing, where a signed-out call would redirect to the login page
        enabled: isLoggedIn && stage !== null,
        refetchInterval: waiting && !timedOut ? PLAN_POLL_INTERVAL_MS : false,
    })
    const active = company?.plan.currentPlan === PLAN_CODES.COMPANY

    useEffect(() => {
        if (!waiting || timedOut) return
        const timer = setTimeout(() => setTimedOut(true), PLAN_POLL_LIMIT_MS)
        return () => clearTimeout(timer)
    }, [waiting, timedOut])

    useEffect(() => {
        if (!stage || !active) return
        clearPlanPending()
        setStage(null)
        refreshAuthState()
        queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.USER.GET_ME] })
    }, [stage, active, refreshAuthState, queryClient])

    const startActivating = useCallback(() => {
        savePlanPending(PLAN_PENDING_STAGE.ACTIVATING)
        setTimedOut(false)
        setStage(PLAN_PENDING_STAGE.ACTIVATING)
    }, [])

    const refresh = useCallback(
        () => queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COLLECT.COMPANY] }),
        [queryClient],
    )

    return { stage, activating: waiting && !active, timedOut, startActivating, refresh }
}

export type PlanActivation = ReturnType<typeof usePlanActivation>

export const isPaymentFailed = (plan: CompanyPlan) =>
    plan.company?.status === COMPANY_SUBSCRIPTION_STATUS.PAST_DUE

// Whether buying Starter now would give this user two subscriptions
export const useStarterBlock = (activating: boolean) => {
    const { canCollect, isLoading: collectLoading } = useCanCollect()
    // Until the user is known, a Company owner looks like anyone else
    const { currentUser, isLoading: userLoading } = useAuthContext()
    const { data: company, isLoading } = useCompanyQuery({ enabled: canCollect })
    const plan = company?.plan

    const onCompany =
        currentUser?.activeSubscription?.planCode === PLAN_CODES.COMPANY ||
        plan?.currentPlan === PLAN_CODES.COMPANY
    // An unpaid Company subscription can still be paid, so nothing else may be bought
    const unpaid = !!plan && isPaymentFailed(plan)

    return {
        loading: userLoading || collectLoading || isLoading,
        onCompany,
        blocked: onCompany || unpaid || activating,
    }
}
