import { API_ROUTES } from '@/app/constants/api-routes'
import { COLLECT_STATUS_STALE_MINUTES } from '@/app/constants/collect'
import { QUERY_KEYS } from '@/app/constants/query-keys'
import { getStaleTimeInMinutes } from '@/app/helpers'
import { getRequest } from '@/app/helpers/request'
import { useQuery } from '@tanstack/react-query'

// The backend's switch for Collect Invoices and the Business plan. Public, so it also
// works signed out. Anything but a clear yes counts as off.
export const useCollectStatus = () => {
    const { data, isLoading } = useQuery({
        queryKey: [QUERY_KEYS.COLLECT.STATUS],
        queryFn: async (): Promise<boolean> => {
            const { data } = await getRequest(API_ROUTES.COLLECT_STATUS)
            return data?.result?.enabled === true
        },
        staleTime: getStaleTimeInMinutes(COLLECT_STATUS_STALE_MINUTES),
        retry: 1,
    })

    return { enabled: data === true, isLoading }
}
