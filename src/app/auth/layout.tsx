import { auth } from '@/auth'
import { redirect } from 'next/navigation'

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()

  if (session?.user) {
    redirect('/')
  }

  return <div className="bg-surface text-on-surface min-h-dvh w-full">{children}</div>
}
