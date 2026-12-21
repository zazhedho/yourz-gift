import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'

import Button from '../../components/common/Button'
import ErrorBanner from '../../components/common/ErrorBanner'
import FloatingStickers from '../../components/common/FloatingStickers'
import FormField from '../../components/common/FormField'
import GoogleIdentityButton from '../../components/common/GoogleIdentityButton'
import TurnstileWidget from '../../components/common/TurnstileWidget'
import useAuth from '../../hooks/useAuth'
import useRegisterStatus from '../../hooks/useRegisterStatus'
import { getGoogleClientId } from '../../utils/runtimeConfig'

const Login = () => {
  const auth = useAuth()
  const { enabled: registerEnabled } = useRegisterStatus()
  const navigate = useNavigate()
  const [form, setForm] = useState({ identifier: '', password: '' })
  const [googleError, setGoogleError] = useState('')
  const [googleSubmitting, setGoogleSubmitting] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const googleClientId = getGoogleClientId()

  const resetTurnstile = () => {
    setTurnstileToken('')
    setTurnstileResetKey((value) => value + 1)
  }

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const submit = async (event) => {
    event.preventDefault()
    setSubmitting(true)
    const payload = turnstileToken ? { ...form, turnstile_token: turnstileToken } : form
    const ok = await auth.login(payload)
    setSubmitting(false)
    if (ok) navigate('/lists', { replace: true })
    else resetTurnstile()
  }

  const handleGoogleCredential = async (idToken) => {
    setGoogleError('')
    setGoogleSubmitting(true)
    const ok = await auth.googleLogin(idToken, turnstileToken)
    setGoogleSubmitting(false)
    if (ok) navigate('/lists', { replace: true })
    else resetTurnstile()
  }

  return (
    <main className="auth-page">
      <FloatingStickers variant="auth" />
      <section className="auth-card">
        <div className="auth-card__brand">
          <img src="/logo-nobg.png" alt="Yourz Gift" />
        </div>
        <h1 className="page-title">Welcome back</h1>
        <p className="page-subtitle">Sign in to manage your gift lists.</p>
        <ErrorBanner message={auth.error || googleError} />
        {googleClientId ? (
          <GoogleIdentityButton
            disabled={submitting || googleSubmitting}
            label="Or continue with email"
            onCredential={handleGoogleCredential}
            onError={setGoogleError}
            text="signin_with"
          />
        ) : null}
        <form className="form" onSubmit={submit}>
          <FormField label="Email or phone">
            <input className="input" name="identifier" onChange={update} placeholder="you@example.com" required value={form.identifier} />
          </FormField>
          <FormField label="Password">
            <input className="input" name="password" onChange={update} placeholder="Enter your password" required type="password" value={form.password} />
          </FormField>
          <TurnstileWidget action="auth" onError={setGoogleError} onToken={setTurnstileToken} resetKey={turnstileResetKey} />
          <Button isLoading={submitting} type="submit">Sign in</Button>
        </form>
        {registerEnabled !== false ? (
          <p className="meta">No account yet? <Link to="/register">Create one</Link>.</p>
        ) : null}
      </section>
    </main>
  )
}

export default Login
