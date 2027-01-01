'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/utils/supabase/server'
import { isSafeRedirect } from '@/lib/url'

export async function login(formData: FormData) {
    const requestedNext = formData.get('next')
    let target = isSafeRedirect(requestedNext) ? requestedNext : '/dashboard'
    try {
        const supabase = await createSupabaseServerClient()
        const email = String(formData.get('email') || '').trim()
        const password = String(formData.get('password') || '')

        const { error, data } = await supabase.auth.signInWithPassword({
            email,
            password,
        })

        if (error) {
            console.error('Login error:', error)
            return { error: error.message }
        }

        if (data?.user && target === '/dashboard') {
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
                target = '/onboarding'
            }
        }

        revalidatePath('/', 'layout')
    } catch (err) {
        console.error('Unexpected login error:', err)
        return { error: 'An unexpected error occurred during login' }
    }
    redirect(target)
}

export async function signup(formData: FormData) {
    try {
        const supabase = await createSupabaseServerClient()
        const email = String(formData.get('email') || '').trim()
        const password = String(formData.get('password') || '')
        const requestedNext = formData.get('next')

        if (!email || password.length < 6) {
            return { error: 'Please enter a valid email and a password of at least 6 characters.' }
        }

        const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'
        const callbackUrl = new URL('/auth/callback', siteUrl)
        if (isSafeRedirect(requestedNext)) {
            callbackUrl.searchParams.set('next', requestedNext)
        }

        const { error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    role: 'candidate',
                },
                emailRedirectTo: callbackUrl.toString(),
            },
        })

        if (error) {
            console.error('Signup error:', error)
            return { error: error.message }
        }

        return { success: true, message: 'Check your email to verify your account.' }
    } catch (err) {
        console.error('Unexpected signup error:', err)
        return { error: 'An unexpected error occurred during signup' }
    }
}
