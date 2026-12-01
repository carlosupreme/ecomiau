export interface Product {
  id: string
  slug: string
  name: string
  subtitle: string
  weight_kg: number
  price_mxn: number
  stock: number
  image_path: string
  features: string[]
  paypal_ncp_url: string
  paypal_hosted_button_id: string
  active: boolean
  updated_at: string
}

export type OrderStatus = 'paid' | 'pending_payment' | 'cancelled'
export type PaymentMethod = 'paypal_sdk' | 'paypal_link'

export interface OrderItem {
  id?: string
  order_id?: string
  product_id: string
  product_name: string
  quantity: number
  unit_price_mxn: number
}

export interface Order {
  id: string
  order_code: string
  status: OrderStatus
  payment_method: PaymentMethod
  paypal_order_id: string | null
  customer_name: string | null
  customer_email: string | null
  total_mxn: number
  expires_at: string | null
  created_at: string
  items: OrderItem[]
}

export interface CartItem {
  productId: string
  quantity: number
}
