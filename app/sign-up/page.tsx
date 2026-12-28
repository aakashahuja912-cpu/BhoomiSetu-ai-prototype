import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { redirect } from 'next/navigation'

import { AuthForm } from '@/components/auth-form'
import { AuthShell } from '@/components/auth-shell'
import { auth } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Create account',
  description:
    'Create a Bhoomi Setu account to save your farmer profile, market scenarios and CropVision scans.',
}

export default async function SignUpPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (session?.user) redirect('/dashboard')

  return (
    <AuthShell>
      <AuthForm mode="sign-up" />
    </AuthShell>
  )
}
