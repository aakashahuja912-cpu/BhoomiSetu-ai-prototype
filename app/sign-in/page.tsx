import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { AuthForm } from '@/components/auth-form'
import { AuthShell } from '@/components/auth-shell'
import { auth } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to Bhoomi Setu to pick up your saved holding profile and scan history.',
}

export default async function SignInPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/dashboard')

  return (
    <AuthShell>
      <AuthForm mode="sign-in" />
    </AuthShell>
  )
}
