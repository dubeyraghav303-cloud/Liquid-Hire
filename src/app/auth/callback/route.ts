import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/utils/supabase/server'
import { isSafeRedirect } from '@/lib/url'

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    const rawNext = searchParams.get('next')
    const hasExplicitNext = isSafeRedirect(rawNext)
    let next = hasExplicitNext ? rawNext : '/dashboard'

    if (code) {
        const supabase = await createSupabaseServerClient()
        const { error, data } = await supabase.auth.exchangeCodeForSession(code)
        if (!error && data?.user) {
            if (!hasExplicitNext) {
                const { data: profile } = await supabase
                    .from('profiles')
                    .select('full_name, date_of_birth, degree, stream, year_of_graduation, college, resume_text')
                    .eq('id', data.user.id)
                    .single()
                if (
                    !profile?.full_name ||
                    !profile?.date_of_birth ||
                    !profile?.degree ||
                    !profile?.stream ||
                    !profile?.year_of_graduation ||
                    !profile?.college ||
                    !profile?.resume_text
                ) {
                    next = '/onboarding'
                } else {
                    next = '/dashboard'
                }
            }

            if (isSafeRedirect(next)) {
                return NextResponse.redirect(`${origin}${next}`)
            }
            return NextResponse.redirect(`${origin}/dashboard`)
        }
    }

    return NextResponse.redirect(`${origin}/login?error=auth_callback_failed`)
}
