import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from "react-router-dom"

import { Login } from "@/modules/auth/pages/login"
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
        </Route>
      </Route>
    </Route>,
  ),
)
