import { countryRepository } from '../infra'
import { CountryController, type iCountryController } from './countryController'

export const serverCountryController = (): iCountryController => {
  return CountryController(countryRepository)
}

export type { iCountryController }
