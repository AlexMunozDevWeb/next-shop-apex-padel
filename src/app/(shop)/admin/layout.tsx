import { auth } from '@/auth'
import { redirect } from 'next/navigation'
import { AdminNav } from '@/modules/shared/ui/components'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (session?.user.role !== 'admin') {
    redirect('/auth/login')
  }

  return (
    <div className="app-container space-y-2 pt-6 pb-16">
      <AdminNav />
      {children}
    </div>
  )
}
