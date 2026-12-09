import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import '@/global.css'
import { router } from '@/router'
import { ThemeProvider } from './components/theme-provider'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider defaultTheme="system" storageKey="cali-erp-theme">
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>,
)
