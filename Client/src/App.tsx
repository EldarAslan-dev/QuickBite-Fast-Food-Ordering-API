import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppProviders } from '@/app/providers/AppProviders'
import { RequireRole, RouteNotice } from '@/app/router/guards'
import { StoreLayout } from '@/components/layouts/StoreLayout'
import { Spinner } from '@/components/ui/primitives'
import { HomePage } from '@/pages/customer/HomePage'

const AuthPage = lazy(() => import('@/pages/auth/AuthPage').then((module) => ({ default: module.AuthPage })))
const MenuPage = lazy(() => import('@/pages/customer/MenuPage').then((module) => ({ default: module.MenuPage })))
const ProductPage = lazy(() => import('@/pages/customer/ProductPage').then((module) => ({ default: module.ProductPage })))
const CartPage = lazy(() => import('@/pages/customer/CartPage').then((module) => ({ default: module.CartPage })))
const CheckoutPage = lazy(() => import('@/pages/customer/CheckoutPage').then((module) => ({ default: module.CheckoutPage })))
const OrdersPage = lazy(() => import('@/pages/customer/OrdersPage').then((module) => ({ default: module.OrdersPage })))
const OrderPage = lazy(() => import('@/pages/customer/OrderPage').then((module) => ({ default: module.OrderPage })))

const AdminLayout = lazy(() => import('@/pages/admin/AdminLayout').then((module) => ({ default: module.AdminLayout })))
const AdminOverview = lazy(() => import('@/pages/admin/AdminReports').then((module) => ({ default: module.AdminOverview })))
const AdminOrders = lazy(() => import('@/pages/admin/AdminOrders').then((module) => ({ default: module.AdminOrders })))
const AdminProducts = lazy(() => import('@/pages/admin/AdminProducts').then((module) => ({ default: module.AdminProducts })))
const AdminProductForm = lazy(() => import('@/pages/admin/AdminProductForm').then((module) => ({ default: module.AdminProductForm })))
const AdminCategories = lazy(() => import('@/pages/admin/AdminCatalog').then((module) => ({ default: module.AdminCategories })))
const AdminIngredients = lazy(() => import('@/pages/admin/AdminCatalog').then((module) => ({ default: module.AdminIngredients })))
const AdminReports = lazy(() => import('@/pages/admin/AdminReports').then((module) => ({ default: module.AdminReports })))

export function App() {
  return <AppProviders><BrowserRouter>
    <Suspense fallback={<div className="shell route-notice"><Spinner /></div>}>
      <Routes>
        <Route element={<StoreLayout />}>
          <Route index element={<HomePage />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="menu/:id" element={<ProductPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="login" element={<AuthPage key="login" mode="login" />} />
          <Route path="register" element={<AuthPage key="register" mode="register" />} />
          <Route element={<RequireRole role="Customer" />}>
            <Route path="checkout" element={<CheckoutPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="orders/:id" element={<OrderPage />} />
          </Route>
          <Route path="unauthorized" element={<RouteNotice code={403} />} />
          <Route path="*" element={<RouteNotice code={404} />} />
        </Route>
        <Route element={<RequireRole role="Admin" />}>
          <Route path="admin" element={<AdminLayout />}>
            <Route index element={<AdminOverview />} />
            <Route path="orders" element={<AdminOrders />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="products/create" element={<AdminProductForm />} />
            <Route path="products/:id/edit" element={<AdminProductForm />} />
            <Route path="categories" element={<AdminCategories />} />
            <Route path="ingredients" element={<AdminIngredients />} />
            <Route path="reports" element={<AdminReports />} />
          </Route>
        </Route>
      </Routes>
    </Suspense>
  </BrowserRouter></AppProviders>
}
