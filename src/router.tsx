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
import { PricingVariantPage } from "@/modules/pricing/pages/pricing-variant"
import { PriceAdjustmentPage } from "@/modules/pricing/pages/price-adjustment"
import { CategoriesPage } from "@/modules/products/pages/categories"
import { ProductDetailPage } from "@/modules/products/pages/product-detail"
import { ProductFormPage } from "@/modules/products/pages/product-form"
import { ProductsPage } from "@/modules/products/pages/products-list"
import { PurchasesPage } from "@/modules/purchases/pages/purchases-list"
import { PurchaseOrderFormPage } from "@/modules/purchases/pages/purchase-order-form"
import { PurchaseOrderDetailPage } from "@/modules/purchases/pages/purchase-order-detail"
import { PurchaseReceiptPage } from "@/modules/purchases/pages/purchase-receipt"
import { SuppliersPage } from "@/modules/purchases/pages/suppliers"
import { SupplierFormPage } from "@/modules/purchases/pages/supplier-form"
import { SalesListPage } from "@/modules/sales/pages/sales-list"
import { PdvPage } from "@/modules/sales/pages/pdv"
import { CashSessionPage } from "@/modules/sales/pages/cash-session"
import { SaleDetailPage } from "@/modules/sales/pages/sale-detail"
import { SaleReceiptPage } from "@/modules/sales/pages/sale-receipt"
import { KitsPage } from "@/modules/kits/pages/kits-list"
import { KitFormPage } from "@/modules/kits/pages/kit-form"
import { KitDetailPage } from "@/modules/kits/pages/kit-detail"
import { PromotionFormPage } from "@/modules/kits/pages/promotion-form"
import { CashFlowPage } from "@/modules/finance/pages/cash-flow"
import { PayablesPage } from "@/modules/finance/pages/payables-list"
import { PayableFormPage } from "@/modules/finance/pages/payable-form"
import { PayableViewPage } from "@/modules/finance/pages/payable-view"
import { ReceivablesPage } from "@/modules/finance/pages/receivables-list"
import { ReceivableFormPage } from "@/modules/finance/pages/receivable-form"
import { ReceivableViewPage } from "@/modules/finance/pages/receivable-view"
import { InventoryCountsPage } from "@/modules/inventory-counts/pages/inventory-counts-list"
import { InventoryCountFormPage } from "@/modules/inventory-counts/pages/inventory-count-form"
import { InventoryCountDetailPage } from "@/modules/inventory-counts/pages/inventory-count-detail"
import { CustomersPage } from "@/modules/customers/pages/customers-list"
import { CustomerFormPage } from "@/modules/customers/pages/customer-form"
import { CustomerDetailPage } from "@/modules/customers/pages/customer-detail"
import { ReportsPage } from "@/modules/reports/pages/reports"
import { ActivityLogPage } from "@/modules/audit/pages/activity-log"
import { SettingsPage } from "@/modules/settings/pages/settings"
import { DashboardPage } from "@/modules/dashboard/pages/dashboard"
import { AppLayout } from "@/components/app-layout"
import { ProtectedRoute } from "@/components/protected-route"

export const router = createBrowserRouter(
  createRoutesFromElements(
    <Route>
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro-inicial/:token" element={<SignUp />} />
      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />

          <Route path="dashboard" element={<DashboardPage />} />

          <Route path="produtos">
            <Route index element={<ProductsPage />} />
            <Route path="novo" element={<ProductFormPage />} />
            <Route path="categorias" element={<CategoriesPage />} />
            <Route path=":productId" element={<ProductDetailPage />} />
            <Route path=":productId/editar" element={<ProductFormPage />} />
          </Route>

          <Route path="precos">
            <Route index element={<PricingPage />} />
            <Route path="reajustar" element={<PriceAdjustmentPage />} />
            <Route path=":variantId" element={<PricingVariantPage />} />
          </Route>

          <Route path="estoque" element={<InventoryPage />} />

          <Route path="compras">
            <Route index element={<PurchasesPage />} />
            <Route path="novo" element={<PurchaseOrderFormPage />} />
            <Route path="fornecedores" element={<SuppliersPage />} />
            <Route path="fornecedores/novo" element={<SupplierFormPage />} />
            <Route path="fornecedores/:supplierId/editar" element={<SupplierFormPage />} />
            <Route path=":orderId" element={<PurchaseOrderDetailPage />} />
            <Route path=":orderId/editar" element={<PurchaseOrderFormPage />} />
            <Route path=":orderId/receber" element={<PurchaseReceiptPage />} />
          </Route>

          <Route path="vendas">
            <Route index element={<SalesListPage />} />
            <Route path="pdv" element={<PdvPage />} />
            <Route path="caixa" element={<CashSessionPage />} />
            <Route path=":saleId" element={<SaleDetailPage />} />
            <Route path=":saleId/comprovante" element={<SaleReceiptPage />} />
          </Route>

          <Route path="kits">
            <Route index element={<KitsPage />} />
            <Route path="novo" element={<KitFormPage />} />
            <Route path="promocoes/nova" element={<PromotionFormPage />} />
            <Route path="promocoes/:promotionId/editar" element={<PromotionFormPage />} />
            <Route path=":kitId" element={<KitDetailPage />} />
            <Route path=":kitId/editar" element={<KitFormPage />} />
          </Route>

          <Route path="financeiro">
            <Route index element={<CashFlowPage />} />
            <Route path="contas-a-pagar">
              <Route index element={<PayablesPage />} />
              <Route path="nova" element={<PayableFormPage />} />
              <Route path=":payableId" element={<PayableViewPage />} />
              <Route path=":payableId/editar" element={<PayableFormPage />} />
            </Route>
            <Route path="contas-a-receber">
              <Route index element={<ReceivablesPage />} />
              <Route path="nova" element={<ReceivableFormPage />} />
              <Route path=":receivableId" element={<ReceivableViewPage />} />
              <Route path=":receivableId/editar" element={<ReceivableFormPage />} />
            </Route>
          </Route>

          <Route path="inventario">
            <Route index element={<InventoryCountsPage />} />
            <Route path="novo" element={<InventoryCountFormPage />} />
            <Route path=":countId" element={<InventoryCountDetailPage />} />
          </Route>

          <Route path="clientes">
            <Route index element={<CustomersPage />} />
            <Route path="novo" element={<CustomerFormPage />} />
            <Route path=":customerId" element={<CustomerDetailPage />} />
            <Route path=":customerId/editar" element={<CustomerFormPage />} />
          </Route>

          <Route path="relatorios" element={<ReportsPage />} />
          <Route path="auditoria" element={<ActivityLogPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
        </Route>
      </Route>
    </Route>,
  ),
  {
    basename: import.meta.env.BASE_URL,
  },
)
