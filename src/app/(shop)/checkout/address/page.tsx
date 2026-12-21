import { AddressForm } from '@/modules/address/ui/components/AddressForm'
import { serverCountryController } from '@/modules/country/controller/serverCountryController'
import { serverAddressController } from '@/modules/address/controller/serverAddressController'
import { CheckoutSteps } from '@/modules/shared/ui/components'

export default async function AddressPage() {
  // El layout de checkout ya exige sesión; el controller toma el usuario de ella.
  // Se lee primero para que la página sea dinámica antes de consultar países.
  const userAddress = (await serverAddressController().getUserAddress()) ?? undefined

  const { getCountries } = serverCountryController()
  const countries = await getCountries({ orderBy: 'asc' })

  return (
    <div className="app-container space-y-8 pb-16">
      <CheckoutSteps
        current={2}
        title="Dirección de entrega"
      />

      <AddressForm
        countries={countries}
        userStoredAddress={userAddress}
      />
    </div>
  )
}
