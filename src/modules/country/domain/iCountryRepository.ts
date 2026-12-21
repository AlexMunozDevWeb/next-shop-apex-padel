import type { GetCountryOrderBy, Countries } from '.'

export interface iCountryRepository {
  getCountries: (query: GetCountryOrderBy) => Promise<Countries>
}
