import { getSupabaseErrorMessage } from "@/infra/supabase/errors"
import { Err, Ok, type Result } from "@/lib/result"
import { CompanySettingsRepository } from "@/modules/settings/repositories/company-settings-repository"
import type { CompanySettings } from "@/modules/settings/schemas/company-settings"

const FALLBACK_SETTINGS: CompanySettings = {
  legalName: null,
  tradeName: null,
  document: null,
  stateRegistration: null,
  municipalRegistration: null,
  email: null,
  phone: null,
  zipCode: null,
  street: null,
  streetNumber: null,
  complement: null,
  district: null,
  city: null,
  state: null,
  logoUrl: null,
  interestPercentMonth: 0,
  finePercent: 0,
  graceDays: 0,
  defaultDiscountLimitPercent: 0,
  fiscalRegime: null,
  fiscalEnvironment: null,
  nfeSeries: null,
  nfceSeries: null,
  fiscalProvider: null,
  updatedAt: "",
}

export class GetCompanySettingsUseCase {
  private readonly repository: CompanySettingsRepository

  constructor(
    repository: CompanySettingsRepository = new CompanySettingsRepository(),
  ) {
    this.repository = repository
  }

  async execute(): Promise<Result<CompanySettings>> {
    const { data, error } = await this.repository.get()

    if (error) {
      return Err(getSupabaseErrorMessage(error))
    }

    return Ok(data ?? FALLBACK_SETTINGS)
  }
}
