import { headers } from 'next/headers'
import { cache } from 'react'

import { auth } from '@/lib/auth'

// Session lookups hit the database. If the connection is briefly unavailable,
// fail closed to "signed out" instead of taking the whole page down.
// cache() dedupes the lookup when a layout and a page (or action) resolve the
// session inside the same request.
export const getServerSession = cache(async () => {
  try {
    const requestHeaders = await headers()
    return await auth.api.getSession({ headers: requestHeaders })
  } catch (error) {
    console.error('[v0] session lookup failed', error)
    return null
  }
})
