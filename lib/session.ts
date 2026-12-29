import { headers } from 'next/headers'

import { auth } from '@/lib/auth'

// Session lookups hit the database. If the connection is briefly unavailable,
// fail closed to "signed out" instead of taking the whole page down.
export async function getServerSession() {
  try {
    const requestHeaders = await headers()
    const hasSessionCookie = (requestHeaders.get('cookie') ?? '').includes('better-auth.session_token')
    const session = await auth.api.getSession({ headers: requestHeaders })
    console.log('[v0] getServerSession', {
      host: requestHeaders.get('host'),
      hasSessionCookie,
      signedIn: Boolean(session?.user),
    })
    return session
  } catch (error) {
    console.error('[v0] session lookup failed', error)
    return null
  }
}
