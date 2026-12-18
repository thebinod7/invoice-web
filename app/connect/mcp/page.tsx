'use client'

import { APP, APP_PATHS } from '@/app/constants'
import { API_ROUTES } from '@/app/constants/api-routes'
import { useAuthContext } from '@/app/context/useAuthContext'
import {
    clearLocalStorage,
    clearMcpAuthId,
    getMcpAuthId,
    saveMcpAuthId,
} from '@/app/helpers/local-storage'
import { postRequest } from '@/app/helpers/request'
import { Button } from '@/components/ui/button'
import { PageSpinner } from '@/ui/PageSpinner'
import { useMutation } from '@tanstack/react-query'
import { AlertCircle, Loader2 } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState, type ReactNode } from 'react'

const CTA_CLASS = 'w-full bg-emerald-600 text-white hover:bg-emerald-700'

function ConnectShell({
    title,
    description,
    children,
}: {
    title: string
    description: string
    children?: ReactNode
}) {
    return (
        <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <Image
                    src={APP.LOGO_PATH}
                    alt={APP.BRAND}
                    width={56}
                    height={56}
                    className="mx-auto mb-6 rounded-full"
                />
                <h1 className="text-2xl font-semibold tracking-tight text-gray-900">{title}</h1>
                <p className="mt-2 text-sm leading-relaxed text-gray-600">{description}</p>
                {children && <div className="mt-6 space-y-3">{children}</div>}
            </div>
        </main>
    )
}

// WorkOS sends users here with external_auth_id when an AI app asks to connect.
function ConnectMcp() {
    const router = useRouter()
    const authIdFromUrl = useSearchParams().get('external_auth_id')
    const { isLoading, isLoggedIn, isPremium, currentUser } = useAuthContext()
    const [authId, setAuthId] = useState<string | null>()

    // Saved so it survives logging in, which can finish in another tab (magic link)
    useEffect(() => {
        if (authIdFromUrl) saveMcpAuthId(authIdFromUrl)
        setAuthId(authIdFromUrl || getMcpAuthId())
    }, [authIdFromUrl])

    useEffect(() => {
        if (isLoading || !authId) return
        if (!isLoggedIn) router.replace(APP_PATHS.AUTH)
        // Free users have to start again after upgrading, so later logins should not return here
        else if (!isPremium) clearMcpAuthId()
    }, [isLoading, isLoggedIn, isPremium, authId, router])

    const connectMutation = useMutation({
        mutationFn: async (externalAuthId: string): Promise<string> => {
            const { data } = await postRequest(API_ROUTES.MCP_OAUTH_COMPLETE, { externalAuthId })
            return data.result.redirectUri
        },
        onSuccess: (redirectUri) => {
            clearMcpAuthId()
            window.location.assign(redirectUri)
        },
        onError: (error: any, externalAuthId) => {
            // On a 401, postRequest clears localStorage and opens the login page
            if (error?.response?.status === 401) saveMcpAuthId(externalAuthId)
        },
    })

    const switchAccountMutation = useMutation({
        mutationFn: (_externalAuthId: string) => postRequest(`${API_ROUTES.AUTH}/logout`, {}),
        onSuccess: (_data, externalAuthId) => {
            clearLocalStorage()
            saveMcpAuthId(externalAuthId)
            window.location.assign(APP_PATHS.AUTH)
        },
    })

    if (authId === null) {
        return (
            <ConnectShell
                title="Nothing to connect"
                description={`This link is incomplete or has expired. Go back to your AI app and connect ${APP.BRAND} again.`}
            />
        )
    }

    if (isLoading || !isLoggedIn || !authId) return <PageSpinner />

    if (!isPremium) {
        return (
            <ConnectShell
                title="Upgrade to connect AI apps"
                description={`Creating and sending invoices from AI apps is available on the Starter plan. After you upgrade, go back to your AI app and connect ${APP.BRAND} again.`}
            >
                <Button asChild size="lg" className={CTA_CLASS}>
                    <Link href={APP_PATHS.PRICING}>View Starter plan</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="w-full text-gray-600">
                    <Link href={APP_PATHS.DASHBOARD.HOME}>Go to dashboard</Link>
                </Button>
            </ConnectShell>
        )
    }

    // Stays busy after success, until the browser leaves the page
    const isConnecting = connectMutation.isPending || connectMutation.isSuccess
    const isSwitching = switchAccountMutation.isPending || switchAccountMutation.isSuccess
    const hasError = connectMutation.isError || switchAccountMutation.isError

    return (
        <ConnectShell
            title={`Connect ${APP.BRAND}`}
            description={`An AI app wants to create invoices in your ${APP.BRAND} account and email them, and payment reminders, to your clients. Continue only if you started this yourself.`}
        >
            <div className="rounded-lg border border-gray-200 bg-gray-50 px-4 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Signed in as
                </p>
                <p className="mt-1 break-all text-sm font-medium text-gray-900">
                    {currentUser?.email}
                </p>
            </div>

            {hasError && (
                <p
                    role="alert"
                    className="flex items-start gap-2 text-left text-sm leading-relaxed text-red-600"
                >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    Something went wrong. Try again, or go back to your AI app and start over.
                </p>
            )}

            <Button
                size="lg"
                className={CTA_CLASS}
                disabled={isConnecting || isSwitching}
                onClick={() => connectMutation.mutate(authId)}
            >
                {isConnecting && <Loader2 className="animate-spin" />}
                {isConnecting ? 'Connecting...' : 'Continue'}
            </Button>
            <Button
                size="lg"
                variant="ghost"
                className="w-full text-gray-600"
                disabled={isConnecting || isSwitching}
                onClick={() => switchAccountMutation.mutate(authId)}
            >
                Use another account
            </Button>
        </ConnectShell>
    )
}

export default function ConnectMcpPage() {
    return (
        <Suspense fallback={<PageSpinner />}>
            <ConnectMcp />
        </Suspense>
    )
}
