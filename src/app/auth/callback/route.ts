import { NextResponse } from 'next/server'
import { createSupabaseServerClient } from '@/utils/supabase/server'

function isSafeRedirect(path: string | null): path is string {
    return typeof path === 'string' && path.startsWith('/') && !path.startsWith('//')
}

export async function GET(request: Request) {
    const { searchParams, origin } = new URL(request.url)
    const code = searchParams.get('code')
    const rawNext = searchParams.get('next')
    let next = isSafeRedirect(rawNext) ? rawNext : '/settings'

    if (code) {
        const supabase = await createSupabaseServerClient()
        const { error, data } = await supabase.auth.exchangeCodeForSession(code)
        if (!error && data?.user) {
            if (!next || next === '/settings') {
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

    return NextResponse.redirect(`${origin}/login?message=Could not exchange code`)
}
