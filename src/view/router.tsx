import {
  createBrowserRouter,
  createRoutesFromElements,
  Navigate,
  Route,
} from "react-router-dom"

import { Login } from "@/modules/auth/pages/login"
import { SignUp } from "@/modules/auth/pages/sign-up"
import { InventoryPage } from "@/modules/inventory/pages/inventory-list"
import { PricingPage } from "@/modules/pricing/pages/pricing-list"
import { CategoriesPage } from "@/modules/products/pages/categories"
import { ProductDetailPage } from "@/modules/products/pages/product-detail"
import { ProductFormPage } from "@/modules/products/pages/product-form"
import { ProductsPage } from "@/modules/products/pages/products-list"
import { PurchasesPage } from "@/modules/purchases/pages/purchases-list"
import { AppLayout } from "@/view/components/app-layout"
import { ProtectedRoute } from "@/view/components/protected-route"

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro-inicial/:token" element={<SignUp />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/produtos" replace />} />
          <Route path="produtos">
            <Route index element={<ProductsPage />} />
            <Route path="novo" element={<ProductFormPage />} />
            <Route path="categorias" element={<CategoriesPage />} />
            <Route path=":productId" element={<ProductDetailPage />} />
            <Route path=":productId/editar" element={<ProductFormPage />} />
          </Route>
          <Route path="precos" element={<PricingPage />} />
          <Route path="estoque" element={<InventoryPage />} />
          <Route path="compras" element={<PurchasesPage />} />
        </Route>
      </Route>
    </Route>,
  ),
  {
    basename: import.meta.env.BASE_URL,
  },
)
