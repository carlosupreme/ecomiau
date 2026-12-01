// Supabase Edge Function (Deno): Verificación y captura segura de pagos PayPal + descuento de stock
// Despliegue:
//   supabase secrets set PAYPAL_CLIENT_ID=... PAYPAL_CLIENT_SECRET=... PAYPAL_ENV=sandbox
//   supabase functions deploy paypal-capture

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface CapturePayload {
  paypalOrderId: string
  items: Array<{ product_id: string; quantity: number }>
  customerName?: string
  customerEmail?: string
}

async function getPayPalAccessToken(): Promise<{ token: string; baseUrl: string }> {
  const clientId = Deno.env.get('PAYPAL_CLIENT_ID')
  const clientSecret = Deno.env.get('PAYPAL_CLIENT_SECRET')
  const env = Deno.env.get('PAYPAL_ENV') || 'sandbox'
  const baseUrl =
    env === 'live' ? 'https://api-m.paypal.com' : 'https://api-m.sandbox.paypal.com'

  if (!clientId || !clientSecret) {
    throw new Error('Faltan secretos PAYPAL_CLIENT_ID o PAYPAL_CLIENT_SECRET en Supabase.')
  }

  const credentials = btoa(`${clientId}:${clientSecret}`)
  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  })

  if (!res.ok) {
    throw new Error(`Error autenticando con PayPal (${res.status})`)
  }

  const data = await res.json()
  return { token: data.access_token as string, baseUrl }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const body = (await req.json()) as CapturePayload
    if (!body.paypalOrderId || !Array.isArray(body.items) || body.items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Se requiere paypalOrderId y al menos un producto.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { token, baseUrl } = await getPayPalAccessToken()

    // 1. Capturar la orden directamente en la API oficial de PayPal
    const captureRes = await fetch(
      `${baseUrl}/v2/checkout/orders/${encodeURIComponent(body.paypalOrderId)}/capture`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      }
    )

    const captureData = await captureRes.json()
    if (!captureRes.ok || captureData.status !== 'COMPLETED') {
      return new Response(
        JSON.stringify({
          error: 'PayPal no confirmó la captura del pago.',
          details: captureData,
        }),
        { status: 422, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // 2. Descontar stock de forma atómica en Supabase con service_role
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    )

    const payerName =
      body.customerName ||
      [captureData.payer?.name?.given_name, captureData.payer?.name?.surname]
        .filter(Boolean)
        .join(' ') ||
      null
    const payerEmail = body.customerEmail || captureData.payer?.email_address || null

    const { data, error } = await supabase.rpc('complete_order_and_decrement_stock', {
      p_items: body.items,
      p_paypal_order_id: body.paypalOrderId,
      p_customer_name: payerName,
      p_customer_email: payerEmail,
    })

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 409,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    return new Response(JSON.stringify({ order: data, paypalStatus: captureData.status }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error inesperado en paypal-capture'
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})
