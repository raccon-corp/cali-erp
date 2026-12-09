import { Navigate, Outlet, useLocation } from "react-router-dom"

import { Spinner } from "@/view/components/ui/spinner"
import { useAuth } from "@/view/hooks/use-auth"

export function ProtectedRoute() {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="flex min-h-svh items-center justify-center">
        <Spinner className="size-6" />
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
