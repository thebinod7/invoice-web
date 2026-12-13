'use client'

import { API_ROUTES } from '@/app/constants/api-routes'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { isForbidden, sanitizeError } from '@/app/helpers'
import { postRequest } from '@/app/helpers/request'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { GlobalModal } from '@/ui/GlobalModal'
import { UpgradePlanModal } from '@/ui/UpgradePlanModal'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'

interface SendReminderModalProps {
    invoiceId: string
    open: boolean
    onOpenChange: (open: boolean) => void
}

export default function SendReminderModal({ invoiceId, open, onOpenChange }: SendReminderModalProps) {
    const queryClient = useQueryClient()
    const [showUpgrade, setShowUpgrade] = useState(false)
    const [formData, setFormData] = useState({ clientName: '', clientEmail: '' })

    const sendReminderMutation = useMutation({
        mutationFn: (payload: any) => {
            return postRequest(`${API_ROUTES.INVOICES}/send-reminder`, payload)
        },
        onError: (error) => {
            if (isForbidden(error)) {
                onOpenChange(false)
                return setShowUpgrade(true)
            }
            toast.error(sanitizeError(error))
        },
        onSuccess: () => {
            setFormData({ clientName: '', clientEmail: '' })
            onOpenChange(false)
            queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.INVOICE.MY_LIST],
            })
            toast.success('Reminder email sent successfully!')
        },
    })

    const handleSendReminder = () => {
        if (!formData.clientName || !formData.clientEmail) {
            toast.error('Please enter a valid client name and email')
            return
        }
        return sendReminderMutation.mutate({
            invoiceId,
            clientName: formData.clientName,
            clientEmail: formData.clientEmail,
        })
    }

    return (
        <>
            {showUpgrade && (
                <UpgradePlanModal showModal={showUpgrade} setShowModal={setShowUpgrade} />
            )}

            <GlobalModal
                isOpen={open}
                onOpenChange={onOpenChange}
                title="Send Reminder"
                description="Send a gentle reminder to your client via email."
                size="md"
                closeOnOutsideClick={true}
                processing={sendReminderMutation.isPending}
                actions={[
                    {
                        label: 'Cancel',
                        onClick: () => onOpenChange(false),
                        variant: 'outline',
                    },
                    {
                        label: 'Send Reminder',
                        onClick: handleSendReminder,
                        variant: 'default',
                    },
                ]}
            >
                <div className="px-4 pb-0">
                    <form className="space-y-2">
                        <div className="space-y-1">
                            <Label htmlFor={`clientName-${invoiceId}`} className="text-sm font-medium">
                                Client Name
                            </Label>
                            <Input
                                id={`clientName-${invoiceId}`}
                                name="clientName"
                                type="text"
                                placeholder="eg: Jon Snow"
                                className="h-10"
                                value={formData.clientName}
                                onChange={(e) =>
                                    setFormData({ ...formData, clientName: e.target.value })
                                }
                            />
                        </div>

                        <div className="space-y-1">
                            <Label htmlFor={`clientEmail-${invoiceId}`} className="text-sm font-medium">
                                Client Email
                            </Label>
                            <Input
                                id={`clientEmail-${invoiceId}`}
                                name="clientEmail"
                                type="email"
                                placeholder="eg: jon@example.com"
                                className="h-10"
                                value={formData.clientEmail}
                                onChange={(e) =>
                                    setFormData({ ...formData, clientEmail: e.target.value })
                                }
                            />
                        </div>
                    </form>
                </div>
            </GlobalModal>
        </>
    )
}
