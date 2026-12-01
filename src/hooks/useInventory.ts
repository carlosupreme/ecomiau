import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import {
  cancelOrderAndRestoreStock,
  completePayPalSdkOrder,
  confirmPendingOrder,
  fetchOrders,
  fetchProducts,
  releaseExpiredReservations,
  reserveOrderForPayPalLink,
  updateProductStock,
} from '@/services/inventoryService'

export const inventoryKeys = {
  products: ['products'] as const,
  orders: ['orders'] as const,
}

export function useProducts() {
  return useQuery({
    queryKey: inventoryKeys.products,
    queryFn: fetchProducts,
    staleTime: 15_000,
  })
}

export function useOrders() {
  return useQuery({
    queryKey: inventoryKeys.orders,
    queryFn: fetchOrders,
    staleTime: 10_000,
  })
}

export function useRealtimeProducts() {
  const queryClient = useQueryClient()

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return

    const channel = supabase
      .channel('ecomiau-products-stock')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'products' },
        () => {
          void queryClient.invalidateQueries({ queryKey: inventoryKeys.products })
        }
      )
      .subscribe()

    return () => {
      void supabase?.removeChannel(channel)
    }
  }, [queryClient])
}

export function useCompletePayPalSdkOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: completePayPalSdkOrder,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.products })
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.orders })
    },
  })
}

export function useReservePayPalLinkOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: reserveOrderForPayPalLink,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.products })
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.orders })
    },
  })
}

export function useConfirmPendingOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: confirmPendingOrder,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.orders })
    },
  })
}

export function useCancelOrder() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: cancelOrderAndRestoreStock,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.products })
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.orders })
    },
  })
}

export function useUpdateProductStock() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ productId, newStock }: { productId: string; newStock: number }) =>
      updateProductStock(productId, newStock),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.products })
    },
  })
}

export function useReleaseExpiredReservations() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: releaseExpiredReservations,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.products })
      void queryClient.invalidateQueries({ queryKey: inventoryKeys.orders })
    },
  })
}
