import { useEffect, useState, type FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Sparkles, X } from 'lucide-react'
import { supabase, isSupabaseConfigured } from './lib/supabase'

export type AuthMode = 'signin' | 'signup'

export function LoadingScreen() {
  return (
    <motion.div className="loading-screen" initial={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="loading-brand">
        <span className="brand-symbol"><Sparkles size={22} strokeWidth={2.5} /></span>
        <span>tasklink<span className="brand-dot">.</span></span>
      </div>
      <div className="loader-orbit"><span /><span /><span /></div>
      <p>Finding the right people for the job</p>
    </motion.div>
  )
}

type AuthModalProps = {
  open: boolean
  onClose: () => void
  initialMode: AuthMode
  onModeChange: (mode: AuthMode) => void
}

export function AuthModal({ open, onClose, initialMode, onModeChange }: AuthModalProps) {
  const [mode, setMode] = useState<AuthMode>(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setMode(initialMode)
      setMessage('')
      setError('')
    }
  }, [open, initialMode])

  function switchMode(next: AuthMode) {
    setMode(next)
    onModeChange(next)
    setMessage('')
    setError('')
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setMessage('')
    if (!isSupabaseConfigured || !supabase) {
      setError('Connect Supabase first. Add your project URL and publishable key to .env.local.')
      return
    }
    setBusy(true)
    try {
      if (mode === 'signup') {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: name.trim() },
            emailRedirectTo:
              import.meta.env.VITE_APP_URL ||
              new URL(import.meta.env.BASE_URL, window.location.origin).toString(),
          },
        })
        if (signUpError) throw signUpError
        if (!data.session) {
          setMessage('Your account is created. Open the confirmation email and click Confirm email address. The link will bring you back to TaskLink automatically.')
        } else {
          setMessage('Account created. You are now signed in.')
          onClose()
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
        if (signInError) throw signInError
        onClose()
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.section className="auth-modal modal-panel" initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.22 }} role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="icon-button modal-close" onClick={onClose} aria-label="Close sign in dialog"><X size={19} /></button>
            <div className="auth-art">
              <div className="auth-art-bubble bubble-one" />
              <div className="auth-art-bubble bubble-two" />
              <div className="auth-art-copy">
                <span className="eyebrow light-eyebrow">GOOD WORK, GOOD PEOPLE</span>
                <h2>Make room for what matters.</h2>
                <p>Find the help you need, or let the right clients find you.</p>
              </div>
              <div className="auth-art-stamp"><Sparkles size={19} /> Local talent. Real trust.</div>
            </div>
            <div className="auth-form-wrap">
              <div className="auth-tabs">
                <button className={mode === 'signin' ? 'auth-tab active' : 'auth-tab'} onClick={() => switchMode('signin')}>Sign in</button>
                <button className={mode === 'signup' ? 'auth-tab active' : 'auth-tab'} onClick={() => switchMode('signup')}>Create account</button>
              </div>
              <div className="auth-heading">
                <span className="eyebrow">WELCOME TO TASKLINK</span>
                <h1 id="auth-title">{mode === 'signup' ? 'Your next chapter starts here.' : 'Good to have you back.'}</h1>
                <p>{mode === 'signup' ? 'Create an account to book services or share what you do.' : 'Sign in to pick up right where you left off.'}</p>
              </div>
              <form onSubmit={handleSubmit} className="auth-form">
                {mode === 'signup' && (
                  <label className="field-label">Your name
                    <input required minLength={2} value={name} onChange={(e) => setName(e.target.value)} placeholder="Alex Morgan" autoComplete="name" />
                  </label>
                )}
                <label className="field-label">Email address
                  <span className="input-icon-wrap"><Mail size={17} /><input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" /></span>
                </label>
                <label className="field-label">Password
                  <span className="input-icon-wrap"><LockKeyhole size={17} /><input required minLength={6} type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /><button type="button" className="password-toggle" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
                </label>
                {error && <div className="form-alert error-alert">{error}</div>}
                {message && <div className="form-alert success-alert"><CheckCircle2 size={17} /> {message}</div>}
                <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? <span className="button-spinner" /> : mode === 'signup' ? 'Create my account' : 'Sign in'} <ArrowRight size={17} /></button>
              </form>
              <p className="auth-switch">{mode === 'signup' ? 'Already part of the community?' : 'New around here?'} <button onClick={() => switchMode(mode === 'signup' ? 'signin' : 'signup')}>{mode === 'signup' ? 'Sign in' : 'Create an account'}</button></p>
              <div className="auth-footnote">By continuing, you agree to use TaskLink respectfully and keep booking details accurate.</div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

type ModalShellProps = { children: React.ReactNode; onClose: () => void; className?: string; title: string; eyebrow?: string }
export function ModalShell({ children, onClose, className = '', title, eyebrow }: ModalShellProps) {
  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.section className={`modal-panel form-modal ${className}`} initial={{ opacity: 0, y: 22, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12, scale: 0.98 }} transition={{ duration: 0.2 }} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-heading-row">
          <div>{eyebrow && <span className="eyebrow">{eyebrow}</span>}<h2>{title}</h2></div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={19} /></button>
        </div>
        {children}
      </motion.section>
    </motion.div>
  )
}

export function ModalBackButton({ onClick }: { onClick: () => void }) {
  return <button className="text-button back-button" onClick={onClick}><ArrowLeft size={16} /> Back</button>
}


export function AgeGateModal({
  open,
  saving,
  onConfirm,
  onSignOut,
}: {
  open: boolean
  saving: boolean
  onConfirm: () => void
  onSignOut: () => void
}) {
  const [isAdult, setIsAdult] = useState(false)
  useEffect(() => {
    if (!open) setIsAdult(false)
  }, [open])
  if (!open) return null

  return (
    <ModalShell onClose={() => {}} title="A quick age check." eyebrow="ADULT FEATURES" className="age-gate-modal">
      <div className="age-gate-copy">
        <span className="age-gate-icon"><LockKeyhole size={22} /></span>
        <p>Booking services and publishing provider listings on TaskLink are available only to people aged 18 or older.</p>
        <p>You can still browse the public preview without confirming your age. Do not confirm unless you are 18 or older.</p>
      </div>
      <label className="age-confirm-check">
        <input type="checkbox" checked={isAdult} onChange={(event) => setIsAdult(event.target.checked)} />
        <span>I confirm that I am 18 years of age or older.</span>
      </label>
      <div className="form-actions age-gate-actions">
        <button className="button button-quiet" type="button" onClick={onSignOut}>I am under 18 — continue browsing</button>
        <button className="button button-primary" type="button" disabled={!isAdult || saving} onClick={onConfirm}>{saving ? <span className="button-spinner" /> : 'Confirm age'} <ArrowRight size={16} /></button>
      </div>
    </ModalShell>
  )
}
