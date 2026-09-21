import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import createIntlMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { getPublicSupabaseEnv } from './lib/env';
const intlMiddleware = createIntlMiddleware(routing);

export async function proxy(request: NextRequest) {
  // Step 1: Refresh Supabase session FIRST
  let supabaseResponse = NextResponse.next({ request })
  const { url, publishableKey } = getPublicSupabaseEnv()

  const supabase = createServerClient(
    url,
    publishableKey,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Step 2: Protect /dashboard routes
  const isDashboard = request.nextUrl.pathname.match(/^\/(?:en|ru|ro|fr)?\/dashboard/)
  if (isDashboard && !user) {
    const locale = request.nextUrl.pathname.split('/')[1]
    const validLocale = ['en', 'ru', 'ro', 'fr'].includes(locale) ? locale : 'ro'
    const redirectResponse = NextResponse.redirect(
      new URL(`/${validLocale}/login`, request.url),
    )
    supabaseResponse.cookies.getAll().forEach((cookie) =>
      redirectResponse.cookies.set(cookie),
    )
    return redirectResponse
  }

  // Step 3: Pass to next-intl LAST
  const response = intlMiddleware(request)
  supabaseResponse.cookies.getAll().forEach((cookie) =>
    response.cookies.set(cookie),
  )
  return response
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
}
