import Wordmark from '../ui/Wordmark'
import { useEffect, useState } from 'react'
import { Navigate, Outlet } from 'react-router-dom'
import { isSupabaseConfigured, supabase } from '../../lib/supabase'

export default function AdminAccessGate() {
  const [status, setStatus] = useState(isSupabaseConfigured ? 'loading' : 'unconfigured')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!supabase) return
    let alive = true
    const checkAccess = async (user) => {
      if (!user) {
        if (alive) setStatus('signed-out')
        return
      }
      const { data: profile, error: profileError } = await supabase
        .from('profiles').select('role').eq('id', user.id).maybeSingle()
      if (!alive) return
      setStatus(!profileError && ['admin', 'staff'].includes(profile?.role) ? 'allowed' : 'denied')
    }
    supabase.auth.getUser().then(({ data, error: authError }) => {
      if (authError) setStatus('signed-out')
      else checkAccess(data.user)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      window.setTimeout(() => checkAccess(session?.user || null), 0)
    })
    return () => {
      alive = false
      listener.subscription.unsubscribe()
    }
  }, [])

  const signIn = async (event) => {
    event.preventDefault()
    setBusy(true)
    setError('')
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
    setBusy(false)
    if (signInError) {
      setError(signInError.message)
      return
    }
    setStatus('loading')
  }

  if (status === 'allowed') return <Outlet />
  if (status === 'loading') return <div className="min-h-screen grid place-items-center text-sm text-[#666]">Checking admin access…</div>

  return (
    <main className="min-h-screen bg-[#f5f5f5] grid place-items-center p-5">
      <section className="w-full max-w-md rounded-3xl bg-white p-8 shadow-sm">
        <a href="/" aria-label="Badass Menswear" className="text-[#777]"><Wordmark className="text-[28px]" /></a>
        <h1 className="mt-5 text-2xl font-semibold">Admin sign in</h1>
        {status === 'unconfigured' ? (
          <div className="mt-4 space-y-3 text-sm text-[#555]">
            <p>Connect a Supabase project to enable secure admin access.</p>
            <p className="rounded-xl bg-[#f5f5f5] p-4 font-mono text-xs">Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local, then run the database migration.</p>
          </div>
        ) : status === 'denied' ? (
          <div className="mt-4 space-y-3 text-sm text-[#555]">
            <p>This account does not have admin access.</p>
            <button className="underline" onClick={() => supabase.auth.signOut()}>Sign out</button>
          </div>
        ) : (
          <form onSubmit={signIn} className="mt-6 space-y-4">
            <label className="block text-xs font-semibold">Email<input required type="email" autoComplete="username" value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-[#ddd] px-4 py-3 text-sm" /></label>
            <label className="block text-xs font-semibold">Password<input required type="password" autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-[#ddd] px-4 py-3 text-sm" /></label>
            {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
            <button disabled={busy} className="w-full rounded-full bg-[#111] py-3 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Signing in…' : 'Sign in'}</button>
          </form>
        )}
        <a href="/" className="mt-7 inline-block text-xs underline text-[#777]">Back to storefront</a>
      </section>
    </main>
  )
}
