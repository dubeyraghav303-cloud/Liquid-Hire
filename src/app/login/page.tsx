'use client'

import { Suspense, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { login, signup } from './actions'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

function LoginForm() {
  const searchParams = useSearchParams()
  const nextPath = searchParams.get('next') || ''
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(() => {
    const queryMsg = searchParams.get('message')
    return queryMsg ? { type: 'error', text: queryMsg } : null
  })

  const handleAuth = async (action: 'login' | 'signup') => {
    setLoading(true)
    setMessage(null)

    const formData = new FormData()
    formData.append('email', email)
    formData.append('password', password)
    formData.append('role', 'candidate')
    if (nextPath && nextPath.startsWith('/') && !nextPath.startsWith('//')) {
      formData.append('next', nextPath)
    }

    try {
      if (action === 'signup') {
        const result = await signup(formData)
        if (result?.error) {
          setMessage({ type: 'error', text: result.error })
        } else if (result?.success) {
          setMessage({ type: 'success', text: result.message || 'Check your email' })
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
    <div className="min-h-screen bg-[#f0f0f0] loopsii-grid-paper flex items-center justify-center px-4 py-12 relative selection:bg-[#c4f041] selection:text-black">
      <Link
        href="/"
        className="fixed top-6 left-6 inline-flex items-center gap-2 rounded-full border border-black/15 bg-white px-4 py-2 text-xs font-semibold text-black hover:bg-black hover:text-white transition-colors"
      >
        <ArrowLeft size={14} /> Back home
      </Link>

      <div className="w-full max-w-md rounded-[36px] bg-white p-8 md:p-10 shadow-[0_8px_50px_rgba(0,0,0,0.06)] border border-black/5">
        <div className="text-center mb-8">
          <p className="font-hand text-2xl text-black/65 leading-none mb-2">Welcome to Authin</p>
          <h1 className="text-4xl font-semibold tracking-[-0.03em] text-black">
            Sign in to your workspace
          </h1>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void handleAuth('login')
          }}
          className="space-y-4"
        >
          <div>
            <label htmlFor="email" className="text-[11px] font-mono uppercase text-black/55">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm font-medium text-black outline-none focus:border-black focus:bg-white transition-colors"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="text-[11px] font-mono uppercase text-black/55">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full rounded-[14px] border border-black/15 bg-[#f7f7f5] px-4 py-3 text-sm font-medium text-black outline-none focus:border-black focus:bg-white transition-colors"
              placeholder="••••••••"
            />
          </div>

          {message && (
            <div
              className={`rounded-[14px] px-4 py-3 text-xs font-medium ${
                message.type === 'success' ? 'bg-[#c4f041] text-black' : 'bg-[#fa8e66] text-black'
              }`}
            >
              {message.text}
            </div>
          )}

          <div className="flex flex-col gap-2.5 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-black py-3.5 text-sm font-semibold text-white hover:bg-[#1e1e1e] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Processing...' : 'Log in'}
            </button>
            <button
              type="button"
              onClick={() => void handleAuth('signup')}
              disabled={loading}
              className="w-full rounded-full bg-[#c4f041] py-3.5 text-sm font-semibold text-black hover:bg-[#b8e239] transition-colors disabled:opacity-50 cursor-pointer"
            >
              {loading ? 'Processing...' : 'Create free account'}
            </button>
          </div>
        </form>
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
