import type { PostgrestError } from "@supabase/supabase-js"

import { supabase } from "@/infra/supabase/client"
import type { Tables, TablesUpdate } from "@/infra/supabase/database.types"
import type { CompanySettings } from "@/modules/settings/schemas/company-settings"

type Row = Tables<"company_settings">

function toCompanySettings(row: Row): CompanySettings {
  return {
    legalName: row.legal_name,
    tradeName: row.trade_name,
    document: row.document,
    stateRegistration: row.state_registration,
    municipalRegistration: row.municipal_registration,
    email: row.email,
    phone: row.phone,
    zipCode: row.zip_code,
    street: row.street,
    streetNumber: row.street_number,
    complement: row.complement,
    district: row.district,
    city: row.city,
    state: row.state,
    logoUrl: row.logo_url,
    interestPercentMonth: row.interest_percent_month,
    finePercent: row.fine_percent,
    graceDays: row.grace_days,
    defaultDiscountLimitPercent: row.default_discount_limit_percent,
    fiscalRegime: row.fiscal_regime,
    fiscalEnvironment: row.fiscal_environment,
    nfeSeries: row.nfe_series,
    nfceSeries: row.nfce_series,
    fiscalProvider: row.fiscal_provider,
    updatedAt: row.updated_at,
  }
}

export class CompanySettingsRepository {
  async get(): Promise<{
    data: CompanySettings | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("company_settings")
      .select("*")
      .eq("id", true)
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toCompanySettings(data), error: null }
  }

  async update(
    patch: TablesUpdate<"company_settings">,
  ): Promise<{
    data: CompanySettings | null
    error: PostgrestError | null
  }> {
    const { data, error } = await supabase
      .from("company_settings")
      .update(patch)
      .eq("id", true)
      .select("*")
      .maybeSingle()

    if (error || !data) {
      return { data: null, error }
    }

    return { data: toCompanySettings(data), error: null }
  }

  async uploadLogo(
    file: File,
  ): Promise<{ data: string | null; error: { message: string } | null }> {
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg"
    const path = `company/logo-${Date.now()}.${extension}`

    const { data, error } = await supabase.storage
      .from("product-images")
      .upload(path, file)

    return { data: data?.path ?? null, error }
  }

  getLogoPublicUrl(path: string): string {
    return supabase.storage.from("product-images").getPublicUrl(path).data
      .publicUrl
  }
}
