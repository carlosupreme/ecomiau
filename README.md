# ECOMIAU — Sitio Web y Tienda en Línea

Clon moderno de **ECOMIAU** (*«Menos basura, más ternura»*) construido con **Vite + React + TypeScript + TanStack Router + TanStack Query + Supabase + PayPal**, listo para desplegar en **GitHub Pages**.

## Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4
- **Routing & Estado Servidor**: `@tanstack/react-router` y `@tanstack/react-query`
- **Base de Datos y Stock en Vivo**: Supabase (Postgres + Realtime + RPCs atómicas `FOR UPDATE`)
- **Pagos PayPal**: `@paypal/react-paypal-js` (PayPal Smart Buttons con descuento automático de stock) + respaldo con los enlaces originales de PayPal (`3P3JMCBDZFRBS` / `JR47ECQTCPEZE`) con reserva automática de stock
- **Despliegue**: GitHub Actions → GitHub Pages (con soporte SPA vía `public/404.html`)

## 1. Desarrollo local

```bash
npm install
cp .env.example .env
npm run dev
```

Si aún no configuras las credenciales en `.env`, el sitio funciona automáticamente en **modo demo local** (con los productos y existencias iniciales del Google Sheet original: `ECOMIAU 3 Kg` a `$99.99 MXN` / 50 unidades y `ECOMIAU 10 Kg` a `$399.99 MXN` / 30 unidades).

## 2. Configurar Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com).
2. Ejecuta la migración [`supabase/migrations/20261201000000_init_ecomiau.sql`](./supabase/migrations/20261201000000_init_ecomiau.sql) en el **SQL Editor** de Supabase (o usando el **Supabase MCP** recién configurado tras reiniciar tu sesión).
3. Copia tu `Project URL` y `anon public key` en `.env`:
   ```env
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```

### ¿Cómo funciona PayPal con el descuento de stock?

El sitio soporta **dos modos**:

1. **PayPal Integrado / Rehecho (Recomendado — `VITE_PAYPAL_CLIENT_ID`)**:
   - Obtén tu **Client ID** en [developer.paypal.com](https://developer.paypal.com) (o usa `sb` para pruebas en Sandbox).
   - Al completar el pago en PayPal, el cliente ejecuta `complete_order_and_decrement_stock` (o la Edge Function `supabase/functions/paypal-capture/index.ts` si activas `VITE_USE_PAYPAL_EDGE_FUNCTION=true`) para validar el pago y descontar el stock de forma atómica sin sobreventa.
2. **Enlaces PayPal Originales (`3P3JMCBDZFRBS` y `JR47ECQTCPEZE`)**:
   - Antes de abrir el enlace de PayPal, se ejecuta `reserve_order_stock` en Supabase para apartar las unidades durante 30 minutos con un folio `ECO-XXXXXX`.
   - Desde la página **Stock y pedidos (`/inventario`)** puedes confirmar el pago recibido o cancelar reservas vencidas devolviendo el stock automáticamente.

## 3. Despliegue en GitHub Pages

1. Sube este repositorio a GitHub en la rama `main`.
2. Ve a **Settings → Pages** y elige **Source: GitHub Actions**.
3. En **Settings → Secrets and variables → Actions**, agrega los secretos opcionales:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
   - `VITE_PAYPAL_CLIENT_ID`
4. Cada `push` a `main` compilará y publicará el sitio automáticamente en `https://<usuario>.github.io/<repo>/`.
