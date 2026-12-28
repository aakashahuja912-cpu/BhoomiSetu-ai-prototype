import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AuthForm } from '@/components/auth-form'
import { AuthShell } from '@/components/auth-shell'
import { getServerSession } from '@/lib/session'

export const metadata: Metadata = {
  title: 'Create account',
  description:
    'Create a Bhoomi Setu account to save your farmer profile, market scenarios and CropVision scans.',
}

export default async function SignUpPage() {
  const session = await getServerSession()
  if (session?.user) redirect('/dashboard')

  return (
    <AuthShell>
      <AuthForm mode="sign-up" />
    </AuthShell>
  )
}
