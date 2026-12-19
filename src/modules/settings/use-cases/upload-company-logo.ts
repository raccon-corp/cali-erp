import { Err, Ok, type Result } from "@/lib/result"
import { CompanySettingsRepository } from "@/modules/settings/repositories/company-settings-repository"

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_SIZE_BYTES = 5 * 1024 * 1024

export class UploadCompanyLogoUseCase {
  private readonly repository: CompanySettingsRepository

  constructor(
    repository: CompanySettingsRepository = new CompanySettingsRepository(),
  ) {
    this.repository = repository
  }

  async execute(file: File): Promise<Result<string>> {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return Err("Formato de imagem não suportado. Use JPG, PNG ou WebP.")
    }

    if (file.size > MAX_SIZE_BYTES) {
      return Err("A imagem deve ter no máximo 5MB.")
    }

    const upload = await this.repository.uploadLogo(file)

    if (upload.error) {
      return Err(upload.error.message)
    }

    if (!upload.data) {
      return Err("Não foi possível enviar a logo.")
    }

    return Ok(this.repository.getLogoPublicUrl(upload.data))
  }
}
