import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import '@/view/global.css'
import { router } from '@/view/router'
import { ThemeProvider } from '@/view/components/theme-provider'
import { AuthProvider } from '@/view/providers/auth-provider'
import { Toaster } from '@/view/components/ui/toast'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="cali-erp-theme">
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster />
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
)
