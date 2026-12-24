'use client'

import { getCollectError } from '@/app/helpers/collect-error'
import { useSetPaid } from '@/app/hooks/backend/received.hook'
import { toast } from 'sonner'

// Mark paid and Undo, shared by the list and the drawer
export function usePaidToggle() {
    const { mutate, isPending, variables } = useSetPaid()

    const setPaid = (id: string, paid: boolean) =>
        mutate(
            { id, paid },
            {
                onSuccess: () =>
                    toast.success(paid ? 'Marked as paid' : 'Marked as unpaid', {
                        action: paid
                            ? { label: 'Undo', onClick: () => setPaid(id, false) }
                            : undefined,
                    }),
                onError: (error) => toast.error(getCollectError(error).message),
            },
        )

    return { setPaid, pendingId: isPending ? variables?.id : undefined }
}
