import { SEED_PRODUCTS } from '@/data/siteContent'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import type { Order, OrderItem, Product } from '@/types/shop'

const LOCAL_PRODUCTS_KEY = 'ecomiau_demo_products_v1'
const LOCAL_ORDERS_KEY = 'ecomiau_demo_orders_v1'

export interface CheckoutItemInput {
  product_id: string
  quantity: number
}

export interface OrderActionResult {
  id: string
  order_code: string
  status: 'paid' | 'pending_payment' | 'cancelled'
  total_mxn: number
  expires_at?: string | null
}

function readLocalProducts(): Product[] {
  try {
    const raw = localStorage.getItem(LOCAL_PRODUCTS_KEY)
    if (!raw) {
      localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(SEED_PRODUCTS))
      return SEED_PRODUCTS
    }
    const parsed = JSON.parse(raw) as Product[]
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_PRODUCTS
  } catch {
    return SEED_PRODUCTS
  }
}

function writeLocalProducts(products: Product[]) {
  localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(products))
}

function readLocalOrders(): Order[] {
  try {
    const raw = localStorage.getItem(LOCAL_ORDERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Order[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function writeLocalOrders(orders: Order[]) {
  localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(orders))
}

function randomOrderCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let out = 'ECO-'
  for (let i = 0; i < 6; i++) {
    out += chars[Math.floor(Math.random() * chars.length)]
  }
  return out
}

export async function fetchProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured || !supabase) {
    return readLocalProducts()
  }

  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('active', true)
    .order('weight_kg', { ascending: true })

  if (error) {
    throw new Error(`No se pudieron cargar los productos desde Supabase: ${error.message}`)
  }

  return (data ?? []) as Product[]
}

export async function fetchOrders(): Promise<Order[]> {
  if (!isSupabaseConfigured || !supabase) {
    return readLocalOrders()
  }

  const { data, error } = await supabase
    .from('orders')
    .select('*, items:order_items(*)')
    .order('created_at', { ascending: false })
    .limit(30)

  if (error) {
    throw new Error(`No se pudieron cargar los pedidos: ${error.message}`)
  }

  return ((data ?? []) as Array<Order & { items?: OrderItem[] }>).map((row) => ({
    ...row,
    items: row.items ?? [],
  }))
}

export async function completePayPalSdkOrder(params: {
  items: CheckoutItemInput[]
  paypalOrderId: string
  customerName?: string
  customerEmail?: string
}): Promise<OrderActionResult> {
  const useEdge = import.meta.env.VITE_USE_PAYPAL_EDGE_FUNCTION === 'true'

  if (isSupabaseConfigured && supabase) {
    if (useEdge) {
      const { data, error } = await supabase.functions.invoke('paypal-capture', {
        body: {
          paypalOrderId: params.paypalOrderId,
          items: params.items,
          customerName: params.customerName,
          customerEmail: params.customerEmail,
        },
      })
      if (error) {
        throw new Error(error.message)
      }
      return data.order as OrderActionResult
    }

    const { data, error } = await supabase.rpc('complete_order_and_decrement_stock', {
      p_items: params.items,
      p_paypal_order_id: params.paypalOrderId,
      p_customer_name: params.customerName ?? null,
      p_customer_email: params.customerEmail ?? null,
    })

    if (error) {
      throw new Error(error.message)
    }

    return data as OrderActionResult
  }

  // Modo demo local (sin credenciales Supabase configuradas todavía)
  const products = readLocalProducts()
  let total = 0
  const orderItems: OrderItem[] = []

  for (const item of params.items) {
    const product = products.find((p) => p.id === item.product_id)
    if (!product) throw new Error(`Producto no encontrado: ${item.product_id}`)
    if (product.stock < item.quantity) {
      throw new Error(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}`)
    }
    total += product.price_mxn * item.quantity
    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      quantity: item.quantity,
      unit_price_mxn: product.price_mxn,
    })
  }

  const nextProducts = products.map((p) => {
    const found = params.items.find((i) => i.product_id === p.id)
    return found
      ? { ...p, stock: p.stock - found.quantity, updated_at: new Date().toISOString() }
      : p
  })
  writeLocalProducts(nextProducts)

  const newOrder: Order = {
    id: crypto.randomUUID(),
    order_code: randomOrderCode(),
    status: 'paid',
    payment_method: 'paypal_sdk',
    paypal_order_id: params.paypalOrderId,
    customer_name: params.customerName ?? 'Cliente PayPal',
    customer_email: params.customerEmail ?? null,
    total_mxn: Number(total.toFixed(2)),
    expires_at: null,
    created_at: new Date().toISOString(),
    items: orderItems,
  }

  writeLocalOrders([newOrder, ...readLocalOrders()])

  return {
    id: newOrder.id,
    order_code: newOrder.order_code,
    status: 'paid',
    total_mxn: newOrder.total_mxn,
  }
}

export async function reserveOrderForPayPalLink(params: {
  items: CheckoutItemInput[]
  customerName?: string
  customerEmail?: string
  ttlMinutes?: number
}): Promise<OrderActionResult> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('reserve_order_stock', {
      p_items: params.items,
      p_customer_name: params.customerName ?? null,
      p_customer_email: params.customerEmail ?? null,
      p_ttl_minutes: params.ttlMinutes ?? 30,
    })

    if (error) {
      throw new Error(error.message)
    }

    return data as OrderActionResult
  }

  const products = readLocalProducts()
  let total = 0
  const orderItems: OrderItem[] = []

  for (const item of params.items) {
    const product = products.find((p) => p.id === item.product_id)
    if (!product) throw new Error(`Producto no encontrado: ${item.product_id}`)
    if (product.stock < item.quantity) {
      throw new Error(`Stock insuficiente para ${product.name}. Disponible: ${product.stock}`)
    }
    total += product.price_mxn * item.quantity
    orderItems.push({
      product_id: product.id,
      product_name: product.name,
      quantity: item.quantity,
      unit_price_mxn: product.price_mxn,
    })
  }

  const nextProducts = products.map((p) => {
    const found = params.items.find((i) => i.product_id === p.id)
    return found
      ? { ...p, stock: p.stock - found.quantity, updated_at: new Date().toISOString() }
      : p
  })
  writeLocalProducts(nextProducts)

  const expiresAt = new Date(Date.now() + (params.ttlMinutes ?? 30) * 60_000).toISOString()
  const newOrder: Order = {
    id: crypto.randomUUID(),
    order_code: randomOrderCode(),
    status: 'pending_payment',
    payment_method: 'paypal_link',
    paypal_order_id: null,
    customer_name: params.customerName ?? null,
    customer_email: params.customerEmail ?? null,
    total_mxn: Number(total.toFixed(2)),
    expires_at: expiresAt,
    created_at: new Date().toISOString(),
    items: orderItems,
  }

  writeLocalOrders([newOrder, ...readLocalOrders()])

  return {
    id: newOrder.id,
    order_code: newOrder.order_code,
    status: 'pending_payment',
    total_mxn: newOrder.total_mxn,
    expires_at: expiresAt,
  }
}

export async function confirmPendingOrder(orderId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('confirm_pending_order', { p_order_id: orderId })
    if (error) throw new Error(error.message)
    return
  }

  const orders = readLocalOrders().map((o) =>
    o.id === orderId ? { ...o, status: 'paid' as const, expires_at: null } : o
  )
  writeLocalOrders(orders)
}

export async function cancelOrderAndRestoreStock(orderId: string): Promise<void> {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('cancel_order_and_restore_stock', { p_order_id: orderId })
    if (error) throw new Error(error.message)
    return
  }

  const orders = readLocalOrders()
  const target = orders.find((o) => o.id === orderId)
  if (!target || target.status === 'cancelled') return

  const products = readLocalProducts().map((p) => {
    const item = target.items.find((i) => i.product_id === p.id)
    return item
      ? { ...p, stock: p.stock + item.quantity, updated_at: new Date().toISOString() }
      : p
  })

  writeLocalProducts(products)
  writeLocalOrders(
    orders.map((o) =>
      o.id === orderId ? { ...o, status: 'cancelled' as const, expires_at: null } : o
    )
  )
}

export async function updateProductStock(productId: string, newStock: number): Promise<void> {
  if (newStock < 0) throw new Error('El stock no puede ser negativo.')

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.rpc('update_product_stock', {
      p_product_id: productId,
      p_new_stock: newStock,
    })
    if (error) throw new Error(error.message)
    return
  }

  const products = readLocalProducts().map((p) =>
    p.id === productId ? { ...p, stock: newStock, updated_at: new Date().toISOString() } : p
  )
  writeLocalProducts(products)
}

export async function releaseExpiredReservations(): Promise<number> {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.rpc('release_expired_reservations')
    if (error) throw new Error(error.message)
    return Number(data ?? 0)
  }

  const now = Date.now()
  const expired = readLocalOrders().filter(
    (o) => o.status === 'pending_payment' && o.expires_at && new Date(o.expires_at).getTime() < now
  )
  for (const order of expired) {
    await cancelOrderAndRestoreStock(order.id)
  }
  return expired.length
}
