import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { CartDrawer } from '@/components/CartDrawer'
import { Footer } from '@/components/Footer'
import { Navbar } from '@/components/Navbar'
import { useRealtimeProducts } from '@/hooks/useInventory'
import { AboutPage } from '@/pages/AboutPage'
import { HomePage } from '@/pages/HomePage'
import { InventoryPage } from '@/pages/InventoryPage'
import { ShopPage } from '@/pages/ShopPage'
import { TeamPage } from '@/pages/TeamPage'

function RootLayout() {
  useRealtimeProducts()

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-black)] text-[var(--ink-light)]">
      <Navbar />
      <main id="contenido-principal" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <CartDrawer />
    </div>
  )
}

const rootRoute = createRootRoute({
  component: RootLayout,
  notFoundComponent: HomePage,
})

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: HomePage,
})

const inicioRedirectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/inicio',
  beforeLoad: () => {
    throw redirect({ to: '/' })
  },
})

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/quienes-somos',
  component: AboutPage,
})

const teamRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/quienes-somos/nuestro-equipo',
  component: TeamPage,
})

const shopRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/tienda',
  component: ShopPage,
})

const inventoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/inventario',
  component: InventoryPage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  inicioRedirectRoute,
  aboutRoute,
  teamRoute,
  shopRoute,
  inventoryRoute,
])

const normalizedBase =
  import.meta.env.BASE_URL && import.meta.env.BASE_URL !== '/'
    ? import.meta.env.BASE_URL.replace(/\/$/, '')
    : '/'

export const router = createRouter({
  routeTree,
  basepath: normalizedBase,
  scrollRestoration: true,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
