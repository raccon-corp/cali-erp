import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from "react-router-dom"

import { Login } from "@/modules/auth/pages/login"
import { CategoriesPage } from "@/modules/products/pages/categories"
import { ProductDetailPage } from "@/modules/products/pages/product-detail"
import { ProductFormPage } from "@/modules/products/pages/product-form"
import { ProductsPage } from "@/modules/products/pages/products-list"
import { AppLayout } from "@/view/components/app-layout"
import { ProtectedRoute } from "@/view/components/protected-route"
import { Home } from "@/view/pages/home"

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route>
      <Route path="/login" element={<Login />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="produtos">
            <Route index element={<ProductsPage />} />
            <Route path="novo" element={<ProductFormPage />} />
            <Route path="categorias" element={<CategoriesPage />} />
            <Route path=":productId" element={<ProductDetailPage />} />
            <Route path=":productId/editar" element={<ProductFormPage />} />
          </Route>
        </Route>
      </Route>
    </Route>,
  ),
)
