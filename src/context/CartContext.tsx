import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { CartItem } from '@/types/shop'

const CART_STORAGE_KEY = 'ecomiau_cart_v1'

interface CartContextValue {
  items: CartItem[]
  totalCount: number
  isOpen: boolean
  openCart: () => void
  closeCart: () => void
  addItem: (productId: string, quantity: number, maxStock: number) => void
  setItemQuantity: (productId: string, quantity: number, maxStock: number) => void
  removeItem: (productId: string) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextValue | null>(null)

function loadInitialCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed.filter((i) => i.quantity > 0) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadInitialCart)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch {
      // ignore storage quota errors
    }
  }, [items])

  const openCart = useCallback(() => setIsOpen(true), [])
  const closeCart = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback((productId: string, quantity: number, maxStock: number) => {
    if (maxStock <= 0 || quantity <= 0) return
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === productId)
      if (existing) {
        const nextQty = Math.min(existing.quantity + quantity, maxStock)
        return prev.map((i) => (i.productId === productId ? { ...i, quantity: nextQty } : i))
      }
      return [...prev, { productId, quantity: Math.min(quantity, maxStock) }]
    })
  }, [])

  const setItemQuantity = useCallback((productId: string, quantity: number, maxStock: number) => {
    setItems((prev) => {
      if (quantity <= 0) return prev.filter((i) => i.productId !== productId)
      const clamped = Math.min(quantity, Math.max(maxStock, 0))
      if (clamped <= 0) return prev.filter((i) => i.productId !== productId)
      return prev.map((i) => (i.productId === productId ? { ...i, quantity: clamped } : i))
    })
  }, [])

  const removeItem = useCallback((productId: string) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId))
  }, [])

  const clearCart = useCallback(() => setItems([]), [])

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  )

  const value = useMemo(
    () => ({
      items,
      totalCount,
      isOpen,
      openCart,
      closeCart,
      addItem,
      setItemQuantity,
      removeItem,
      clearCart,
    }),
    [items, totalCount, isOpen, openCart, closeCart, addItem, setItemQuantity, removeItem, clearCart]
  )

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
