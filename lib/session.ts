import { headers } from 'next/headers'

import { auth } from '@/lib/auth'

// Session lookups hit the database. If the connection is briefly unavailable,
// fail closed to "signed out" instead of taking the whole page down.
export async function getServerSession() {
  try {
    return await auth.api.getSession({ headers: await headers() })
  } catch (error) {
    console.error('[v0] session lookup failed', error)
    return null
  }
}
