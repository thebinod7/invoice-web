'use client'

import { INVOICE_STATUS } from '@/app/constants'
import { API_ROUTES } from '@/app/constants/api-routes'
import { INVOICE_MENU_SHORTCUTS } from '@/app/constants/invoice-list'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { useAppContext } from '@/app/context/useAppContext'
import { isForbidden, sanitizeError } from '@/app/helpers'
import { API_BASE_URL } from '@/app/helpers/config'
import { delRequest, patchRequest } from '@/app/helpers/request'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { ConfirmDialog } from '@/ui/ConfirmDialog'
import { UpgradePlanModal } from '@/ui/UpgradePlanModal'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { MoreHorizontal } from 'lucide-react'
import { KeyboardEvent, useState } from 'react'
import { toast } from 'sonner'

const ACTIONS = {
    VIEW_INVOICE: 'VIEW_INVOICE',
    EDIT_INVOICE: 'EDIT_INVOICE',
    MARK_AS_PAID: 'MARK_AS_PAID',
    DOWNLOAD_PDF: 'DOWNLOAD_PDF',
    DELETE_INVOICE: 'DELETE_INVOICE',
} as const

type Action = (typeof ACTIONS)[keyof typeof ACTIONS]

const actionItems: { label: string; action: Action; shortcut: { key: string; hint: string } }[] = [
    { label: 'View invoice', action: ACTIONS.VIEW_INVOICE, shortcut: INVOICE_MENU_SHORTCUTS.VIEW },
    { label: 'Edit', action: ACTIONS.EDIT_INVOICE, shortcut: INVOICE_MENU_SHORTCUTS.EDIT },
    {
        label: 'Mark as paid',
        action: ACTIONS.MARK_AS_PAID,
        shortcut: INVOICE_MENU_SHORTCUTS.MARK_AS_PAID,
    },
    {
        label: 'Download PDF',
        action: ACTIONS.DOWNLOAD_PDF,
        shortcut: INVOICE_MENU_SHORTCUTS.DOWNLOAD_PDF,
    },
]

const ITEM_CLASS =
    'cursor-pointer rounded-md px-3 py-2 text-sm text-slate-800 focus:bg-slate-50 focus:text-slate-900'

export default function InvoiceActionMenu({ rowId, status }: { rowId: string; status: string }) {
    const queryClient = useQueryClient()
    const { showModal, setShowModal } = useAppContext()
    const [isOpen, setIsOpen] = useState(false)
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)

    const markAsPaidMutation = useMutation({
        mutationFn: (payload: any) => {
            return patchRequest(`${API_ROUTES.INVOICES}/${payload.invoiceId}/status`, payload)
        },
        // Reusing the loading toast's id swaps it for the result, which then times out normally.
        onMutate: () => ({ toastId: toast.loading('Updating status...') }),
        onError: (error, _payload, context) => {
            const forbidden = isForbidden(error)
            if (forbidden) {
                toast.dismiss(context?.toastId)
                return setShowModal(true)
            }
            toast.error(sanitizeError(error), { id: context?.toastId })
        },
        onSuccess: (_data, _payload, context) => {
            queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.INVOICE.MY_LIST],
            })
            toast.success('Invoice marked as paid!', { id: context.toastId })
        },
    })

    const archiveInvoiceMutation = useMutation({
        mutationFn: (payload: any) => {
            return delRequest(`${API_ROUTES.INVOICES}/${payload.invoiceId}`)
        },
        onMutate: () => ({ toastId: toast.loading('Archiving invoice...') }),
        onError: (error, _payload, context) => {
            toast.error(sanitizeError(error), { id: context?.toastId })
        },
        onSuccess: (_data, _payload, context) => {
            queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.INVOICE.MY_LIST],
            })
            toast.success('Invoice archived successfully!', { id: context.toastId })
        },
    })

    const handleDownloadNow = async () => {
        try {
            window.location.href = `${API_BASE_URL}/invoices/${rowId}/download`
        } catch (error) {
            toast.error(sanitizeError(error))
        }
    }

    const handleEditClick = () => {
        if (status !== INVOICE_STATUS.CREATED)
            return toast.error('Invoice is not editable! Its already ' + status)
        window.open(`/edit-invoice/${rowId}`, '_blank')
    }

    const handleDeleteConfirm = () => {
        archiveInvoiceMutation.mutate({ invoiceId: rowId })
    }

    const isActionDisabled = (action: Action) =>
        action === ACTIONS.MARK_AS_PAID && status === INVOICE_STATUS.PAID

    const handleMenuItemClick = (action: Action) => {
        // Also covers keyboard shortcuts, which bypass the disabled menu item.
        if (isActionDisabled(action)) return
        setIsOpen(false)
        // There's no invoice view page yet, so View opens the PDF just like Download.
        if (action === ACTIONS.VIEW_INVOICE || action === ACTIONS.DOWNLOAD_PDF)
            return handleDownloadNow()
        if (action === ACTIONS.EDIT_INVOICE) return handleEditClick()
        if (action === ACTIONS.MARK_AS_PAID) {
            return markAsPaidMutation.mutate({ invoiceId: rowId, status: INVOICE_STATUS.PAID })
        }
        if (action === ACTIONS.DELETE_INVOICE) return setShowDeleteConfirm(true)
    }

    // Letter shortcuts work any time the menu is open. Enter only means "View" when no item
    // is highlighted, so arrow-key navigation + Enter still selects the highlighted item.
    const handleMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (event.metaKey || event.ctrlKey || event.altKey) return
        const isEnter = event.key === INVOICE_MENU_SHORTCUTS.VIEW.key
        if (isEnter && event.target !== event.currentTarget) return
        const match = actionItems.find(
            (item) => item.shortcut.key.toLowerCase() === event.key.toLowerCase(),
        )
        if (!match) return
        event.preventDefault()
        event.stopPropagation()
        handleMenuItemClick(match.action)
    }

    return (
        <>
            <UpgradePlanModal showModal={showModal} setShowModal={setShowModal} />

            <ConfirmDialog
                open={showDeleteConfirm}
                onOpenChange={setShowDeleteConfirm}
                title="Delete invoice?"
                message="This invoice will be archived and removed from your list."
                confirmLabel="Delete"
                destructive
                handleConfirm={handleDeleteConfirm}
            />

            <DropdownMenu modal={false} open={isOpen} onOpenChange={setIsOpen}>
                <DropdownMenuTrigger asChild>
                    <button
                        className="p-2.5 xl:p-1.5 text-slate-400 hover:bg-slate-100 rounded-lg transition-colors"
                        aria-label="More options"
                    >
                        <MoreHorizontal size={16} />
                    </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent
                    align="end"
                    sideOffset={6}
                    onKeyDown={handleMenuKeyDown}
                    className="w-56 rounded-xl border-slate-200 p-1.5 shadow-lg"
                >
                    {actionItems.map(({ label, action, shortcut }) => (
                        <DropdownMenuItem
                            key={action}
                            disabled={isActionDisabled(action)}
                            onSelect={() => handleMenuItemClick(action)}
                            className={ITEM_CLASS}
                        >
                            {label}
                            <DropdownMenuShortcut className="font-mono tracking-normal text-slate-400 opacity-100">
                                {shortcut.hint}
                            </DropdownMenuShortcut>
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator className="mx-1 my-1.5 bg-slate-100" />
                    <DropdownMenuItem
                        onSelect={() => handleMenuItemClick(ACTIONS.DELETE_INVOICE)}
                        className={`${ITEM_CLASS} text-red-600 focus:bg-red-50 focus:text-red-600`}
                    >
                        Delete…
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    )
}
