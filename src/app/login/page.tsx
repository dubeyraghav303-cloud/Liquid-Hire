'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { login, signup } from './actions'
import Link from 'next/link'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import { isSafeRedirect } from '@/lib/url'

const QUERY_ERROR_MESSAGES: Record<string, string> = {
  auth_callback_failed: 'Could not verify your login link. Please sign in again.',
  session_expired: 'Your session expired. Please sign in again.',
}

function LoginForm() {
  const searchParams = useSearchParams()
  const rawNext = searchParams.get('next') || ''
  const nextPath = isSafeRedirect(rawNext) ? rawNext : ''
  const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login'

  const [mode, setMode] = useState<'login' | 'signup'>(initialMode)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(() => {
    const errorCode = searchParams.get('error')
    if (errorCode && QUERY_ERROR_MESSAGES[errorCode]) {
      return { type: 'error', text: QUERY_ERROR_MESSAGES[errorCode] }
    }
    return null
  })

  const handleAuth = async (action: 'login' | 'signup') => {
    const trimmedEmail = email.trim()
    if (!trimmedEmail || !trimmedEmail.includes('@')) {
      setMessage({ type: 'error', text: 'Please enter a valid email address.' })
      return
    }
    if (password.length < 6) {
      setMessage({ type: 'error', text: 'Password must be at least 6 characters.' })
      return
    }

    setLoading(true)
    setMessage(null)

    const formData = new FormData()
    formData.append('email', trimmedEmail)
    formData.append('password', password)
    if (nextPath) {
      formData.append('next', nextPath)
    }

    try {
      if (action === 'signup') {
        const result = await signup(formData)
        if (result?.error) {
          setMessage({ type: 'error', text: result.error })
        } else if (result?.success) {
          setMessage({ type: 'success', text: result.message || 'Check your email to verify your account.' })
          setEmail('')
          setPassword('')
        }
      } else {
        const result = await login(formData)
        if (result?.error) {
          setMessage({ type: 'error', text: result.error })
        }
      }
    } catch (err) {
      if (
        err &&
        typeof err === 'object' &&
        'digest' in err &&
        String((err as { digest?: unknown }).digest).startsWith('NEXT_REDIRECT')
      ) {
        throw err
      }
      console.error(err)
      setMessage({ type: 'error', text: 'An unexpected error occurred' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#f0f0f0] loopsii-grid-paper flex flex-col px-4 py-6 sm:py-10 selection:bg-[#c4f041] selection:text-black">
      <div className="mx-auto w-full max-w-md mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back home
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center">
        <div className="w-full max-w-md rounded-[36px] bg-white p-8 md:p-10 shadow-[0_8px_50px_rgba(0,0,0,0.06)] border border-black/5">
          <div className="text-center mb-6">
            <p className="font-hand text-2xl text-black/65 leading-none mb-2">Welcome to Authin</p>
            <h1 className="text-4xl font-semibold tracking-[-0.03em] text-black">
              {mode === 'signup' ? 'Create your free account' : 'Sign in to your workspace'}
            </h1>
          </div>

          {/* Mode Toggle */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 gap-1 rounded-full bg-[#f0f0f0] p-1 mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => {
                setMode('login')
                setMessage(null)
              }}
              className={`rounded-full py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-black text-white' : 'text-black/65 hover:text-black'
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => {
                setMode('signup')
                setMessage(null)
              }}
              className={`rounded-full py-2 text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'signup' ? 'bg-black text-white' : 'text-black/65 hover:text-black'
              }`}
            >
              Create account
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              void handleAuth(mode)
            }}
            className="space-y-4"
          >
            <div>
              <label htmlFor="email" className="text-[11px] font-mono uppercase text-black/60">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm font-medium text-black focus:border-black focus:bg-white transition-colors"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="password" className="text-[11px] font-mono uppercase text-black/60">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 pr-11 py-3 text-sm font-medium text-black focus:border-black focus:bg-white transition-colors"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-black/55 hover:text-black p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {mode === 'signup' && (
                <p className="mt-1.5 text-[11px] text-black/55">Minimum 6 characters.</p>
              )}
            </div>

            {message && (
              <div
                role="status"
                className={`rounded-[14px] px-4 py-3 text-xs font-medium ${
                  message.type === 'success' ? 'bg-[#c4f041] text-black' : 'bg-[#fa8e66] text-black'
                }`}
              >
                {message.text}
              </div>
            )}

            <div className="pt-3">
              <button
                type="submit"
                disabled={loading}
                className={`w-full rounded-full py-3.5 text-sm font-semibold transition-colors disabled:opacity-50 cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#c4f041] text-black hover:bg-[#b8e239]'
                    : 'bg-black text-white hover:bg-[#1e1e1e]'
                }`}
              >
                {loading
                  ? 'Processing...'
                  : mode === 'signup'
                    ? 'Create free account'
                    : 'Log in'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f0f0f0]" />}>
      <LoginForm />
    </Suspense>
  )
}
