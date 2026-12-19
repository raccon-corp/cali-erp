import { registerActivity } from "@/infra/audit"
import type { TablesUpdate } from "@/infra/supabase/database.types"
import { getCurrentActor } from "@/infra/supabase/current-user"
import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CompanySettingsRepository } from "@/modules/settings/repositories/company-settings-repository"
import {
  companySettingsInputSchema,
  type CompanySettings,
  type CompanySettingsInput,
} from "@/modules/settings/schemas/company-settings"

export class UpdateCompanySettingsUseCase {
  private readonly repository: CompanySettingsRepository

  constructor(
    repository: CompanySettingsRepository = new CompanySettingsRepository(),
  ) {
    this.repository = repository
  }

  async execute(input: CompanySettingsInput): Promise<Result<CompanySettings>> {
    const parsed = companySettingsInputSchema.safeParse(input)

    if (!parsed.success) {
      return Err(
        parsed.error.issues[0]?.message ?? "Dados da empresa inválidos.",
      )
    }

    const data = parsed.data
    const actor = await getCurrentActor()

    const patch: TablesUpdate<"company_settings"> = {
      legal_name: data.legalName,
      trade_name: data.tradeName,
      document: data.document,
      state_registration: data.stateRegistration,
      municipal_registration: data.municipalRegistration,
      email: data.email,
      phone: data.phone,
      zip_code: data.zipCode,
      street: data.street,
      street_number: data.streetNumber,
      complement: data.complement,
      district: data.district,
      city: data.city,
      state: data.state,
      logo_url: data.logoUrl,
      interest_percent_month: data.interestPercentMonth,
      fine_percent: data.finePercent,
      grace_days: data.graceDays,
      default_discount_limit_percent: data.defaultDiscountLimitPercent,
      fiscal_regime: data.fiscalRegime,
      fiscal_environment: data.fiscalEnvironment,
      nfe_series: data.nfeSeries,
      nfce_series: data.nfceSeries,
      fiscal_provider: data.fiscalProvider,
      updated_by: actor?.id ?? null,
    }

    const { data: result, error } = await this.repository.update(patch)

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    if (!result) {
      return Err("Não foi possível salvar as configurações.")
    }

    await registerActivity({
      action: "update",
      module: "settings",
      entity: "company_settings",
      description: "Configurações da empresa atualizadas.",
    })

    return Ok(result)
  }
}
