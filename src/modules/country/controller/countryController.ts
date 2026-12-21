import type { Countries, GetCountryOrderBy, iCountryRepository } from '../domain'

export interface iCountryController {
  getCountries: (query: GetCountryOrderBy) => Promise<Countries>
}

export const CountryController = (repo: iCountryRepository): iCountryController => ({
  getCountries: (query) => repo.getCountries(query),
})
