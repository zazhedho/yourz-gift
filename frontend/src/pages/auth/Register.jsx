import { Link, useNavigate } from 'react-router-dom'
import { useEffect, useId, useState } from 'react'
import { Check, Circle, Eye, EyeOff } from 'lucide-react'

import Button from '../../components/common/Button'
import ErrorBanner from '../../components/common/ErrorBanner'
import FloatingStickers from '../../components/common/FloatingStickers'
import FormField from '../../components/common/FormField'
import GoogleIdentityButton from '../../components/common/GoogleIdentityButton'
import Loading from '../../components/common/Loading'
import TurnstileWidget from '../../components/common/TurnstileWidget'
import useAuth from '../../hooks/useAuth'
import useRegisterStatus from '../../hooks/useRegisterStatus'
import authService from '../../services/authService'
import { getErrorMessage } from '../../services/api'
import { isPasswordValid, passwordRequirements, passwordStrength, passwordStrengthLabel, validatePassword } from '../../utils/passwordValidation'
import { getGoogleClientId } from '../../utils/runtimeConfig'

const isOTPRequiredError = (err) => getErrorMessage(err, '').toLowerCase().includes('otp_code is required')

const getStoredOTPCooldown = () => {
  const expireTime = sessionStorage.getItem('register_otp_cooldown')
  if (!expireTime) return 0
  const remaining = Math.floor((Number(expireTime) - Date.now()) / 1000)
  if (remaining > 0) return remaining
  sessionStorage.removeItem('register_otp_cooldown')
  return 0
}

const storeOTPCooldown = (cooldownTime) => {
  sessionStorage.setItem('register_otp_cooldown', String(Date.now() + cooldownTime * 1000))
}

const Register = () => {
  const auth = useAuth()
  const { enabled, loading, error: statusError, otp_cooldown: otpCooldown, otp_enabled: otpEnabled } = useRegisterStatus()
  const navigate = useNavigate()
  const [form, setForm] = useState(() => {
    const saved = sessionStorage.getItem('register_form')
    return saved ? { confirm_password: '', ...JSON.parse(saved) } : { email: '', name: '', password: '', confirm_password: '', phone: '', otp_code: '' }
  })
  const [error, setError] = useState('')
  const [googleError, setGoogleError] = useState('')
  const [googleSubmitting, setGoogleSubmitting] = useState(false)
  const [otpStep, setOtpStep] = useState(() => sessionStorage.getItem('register_otp_step') === 'true')
  const [cooldown, setCooldown] = useState(getStoredOTPCooldown)
  const [submitting, setSubmitting] = useState(false)
  const [turnstileToken, setTurnstileToken] = useState('')
  const [turnstileResetKey, setTurnstileResetKey] = useState(0)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const passwordId = useId()
  const confirmPasswordId = useId()
  const googleClientId = getGoogleClientId()
  const passwordValidation = validatePassword(form.password)
  const strength = passwordStrength(passwordValidation)
  const passwordsMatch = form.confirm_password && form.password === form.confirm_password

  const resetTurnstile = () => {
    setTurnstileToken('')
    setTurnstileResetKey((value) => value + 1)
  }

  const withTurnstileToken = (payload) => turnstileToken ? { ...payload, turnstile_token: turnstileToken } : payload

  useEffect(() => {
    sessionStorage.setItem('register_form', JSON.stringify(form))
  }, [form])

  useEffect(() => {
    sessionStorage.setItem('register_otp_step', String(otpStep))
  }, [otpStep])

  useEffect(() => {
    if (cooldown <= 0) return undefined
    const timer = setInterval(() => setCooldown((current) => Math.max(current - 1, 0)), 1000)
    return () => clearInterval(timer)
  }, [cooldown])

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const updateOTP = (event) => {
    const otpCode = event.target.value.replace(/\D/g, '').slice(0, 6)
    setForm((current) => ({ ...current, otp_code: otpCode }))
  }

  const requestRegisterOTP = async () => {
    try {
      await authService.sendRegisterOTP(withTurnstileToken({ email: form.email, phone: form.phone }))
      const cooldownTime = Number(otpCooldown || 60)
      setCooldown(cooldownTime)
      storeOTPCooldown(cooldownTime)
      setOtpStep(true)
    } finally {
      resetTurnstile()
    }
  }

  const resendOTP = async () => {
    setError('')
    try {
      await requestRegisterOTP()
    } catch (err) {
      setError(getErrorMessage(err, 'We couldn’t send the code. Try again.'))
    }
  }

  const backToDetails = () => {
    setError('')
    setOtpStep(false)
    setCooldown(0)
    resetTurnstile()
    setForm((current) => ({ ...current, otp_code: '' }))
    sessionStorage.removeItem('register_otp_step')
    sessionStorage.removeItem('register_otp_cooldown')
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      if (otpEnabled && !otpStep) {
        if (!isPasswordValid(passwordValidation)) {
          setError('Choose a stronger password before continuing.')
          return
        }
        if (form.password !== form.confirm_password) {
          setError('Passwords do not match')
          return
        }
        await requestRegisterOTP()
        return
      }

      if (otpEnabled && !form.otp_code.trim()) {
        setError('Enter the code from your email.')
        return
      }

      if (!isPasswordValid(passwordValidation)) {
        setError('Choose a stronger password before continuing.')
        return
      }
      if (form.password !== form.confirm_password) {
        setError('Passwords do not match')
        return
      }

      const payload = withTurnstileToken({ ...form })
      delete payload.confirm_password
      if (!otpEnabled || !payload.otp_code.trim()) delete payload.otp_code
      const ok = await auth.register(payload)
      if (ok) {
        sessionStorage.removeItem('register_form')
        sessionStorage.removeItem('register_otp_step')
        sessionStorage.removeItem('register_otp_cooldown')
        navigate('/login', { replace: true })
      }
    } catch (err) {
      if (!otpStep && isOTPRequiredError(err)) {
        try {
          await requestRegisterOTP()
          return
        } catch (otpErr) {
          setError(getErrorMessage(otpErr, 'We couldn’t send the code. Try again.'))
          return
        }
      }
      setError(getErrorMessage(err, otpEnabled && !otpStep ? 'We couldn’t send the code. Try again.' : 'We couldn’t create your account. Try again.'))
    } finally {
      setSubmitting(false)
      resetTurnstile()
    }
  }

  const handleGoogleCredential = async (idToken) => {
    setError('')
    setGoogleError('')
    setGoogleSubmitting(true)
    const ok = await auth.googleLogin(idToken, turnstileToken)
    setGoogleSubmitting(false)
    if (ok) navigate('/lists', { replace: true })
    else resetTurnstile()
  }

  if (loading) {
    return (
      <main className="auth-page">
        <FloatingStickers variant="auth" />
        <section className="auth-card">
          <Loading label="Checking registration status" />
        </section>
      </main>
    )
  }

  if (!enabled) {
    return (
      <main className="auth-page">
        <FloatingStickers variant="auth" />
        <section className="auth-card">
        <div className="auth-card__brand">
          <img src="/logo-nobg.png" alt="Yourz Gift" />
        </div>
          <h1 className="page-title">Sign-up is closed</h1>
          <p className="page-subtitle">You can’t create a new account right now.</p>
          <ErrorBanner message={statusError || 'Sign-up is currently unavailable.'} />
          <Link className="button button--primary" to="/login" style={{ width: '100%' }}>Sign in</Link>
        </section>
      </main>
    )
  }

  if (otpStep) {
    return (
      <main className="auth-page auth-page-otp">
        <FloatingStickers variant="auth" />
        <section className="auth-card otp-card">
        <div className="auth-card__brand">
          <img src="/logo-nobg.png" alt="Yourz Gift" />
        </div>
          <h1 className="page-title">Check your email</h1>
          <p className="page-subtitle">Enter the 6-digit code we sent to {form.email}.</p>
          <ErrorBanner message={error || auth.error} />
          <form className="form" onSubmit={submit}>
            <div className="otp-box">
              <FormField label="OTP code">
                <input
                  autoComplete="one-time-code"
                  className="input otp-input"
                  inputMode="numeric"
                  maxLength={6}
                  name="otp_code"
                  onChange={updateOTP}
                  placeholder="000000"
                  required
                  value={form.otp_code}
                />
              </FormField>
              <div className="actions">
                <button className="button button--ghost button--compact" disabled={cooldown > 0} onClick={resendOTP} type="button">
                  {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                </button>
                <button className="button button--ghost button--compact" onClick={backToDetails} type="button">
                  Change email
                </button>
              </div>
            </div>
            <TurnstileWidget action="auth" onError={setError} onToken={setTurnstileToken} resetKey={turnstileResetKey} />
            <Button isLoading={submitting} type="submit">Verify and create account</Button>
          </form>
        </section>
      </main>
    )
  }

  return (
    <main className="auth-page">
      <FloatingStickers variant="auth" />
      <section className="auth-card">
        <div className="auth-card__brand">
          <img src="/logo-nobg.png" alt="Yourz Gift" />
        </div>
        <h1 className="page-title">Create account</h1>
        <p className="page-subtitle">Keep the gifts you’re wishing for in one place.</p>
        <ErrorBanner message={error || auth.error || googleError} />
        <form className="form" onSubmit={submit}>
          {googleClientId ? (
            <GoogleIdentityButton
              disabled={submitting || googleSubmitting}
              label="Or register with email"
              onCredential={handleGoogleCredential}
              onError={setGoogleError}
              text="signup_with"
            />
          ) : null}
          <FormField label="Name">
            <input className="input" name="name" onChange={update} placeholder="Your name" required value={form.name} />
          </FormField>
          <FormField label="Email">
            <input className="input" name="email" onChange={update} placeholder="you@example.com" required type="email" value={form.email} />
          </FormField>
          <FormField label="Phone">
            <input className="input" name="phone" onChange={update} placeholder="628123456789" required value={form.phone} />
          </FormField>
          <div className="field">
            <label htmlFor={passwordId}>Password</label>
            <div className="input-with-action">
              <input autoComplete="new-password" className="input" id={passwordId} name="password" onChange={update} placeholder="Create password" required type={showPassword ? 'text' : 'password'} value={form.password} />
              <button aria-label={showPassword ? 'Hide password' : 'Show password'} className="input-action-button" onClick={() => setShowPassword((value) => !value)} type="button">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {form.password ? (
            <div className="password-validation-card">
              <div className="password-meter-row">
                <div aria-hidden="true" className="password-meter">
                  <span style={{ width: `${(strength / 5) * 100}%` }} />
                </div>
                <strong>{passwordStrengthLabel(strength)}</strong>
              </div>
              <div className="password-requirements">
                {passwordRequirements.map(([key, label]) => (
                  <span className={passwordValidation[key] ? 'valid' : ''} key={key}>
                    <span aria-hidden="true">{passwordValidation[key] ? <Check size={13} /> : <Circle size={12} />}</span>
                    {label}
                  </span>
                ))}
              </div>
            </div>
          ) : null}
          <div className="field">
            <label htmlFor={confirmPasswordId}>Confirm password</label>
            <div className="input-with-action">
              <input autoComplete="new-password" className="input" id={confirmPasswordId} name="confirm_password" onChange={update} placeholder="Repeat password" required type={showConfirmPassword ? 'text' : 'password'} value={form.confirm_password} />
              <button aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} className="input-action-button" onClick={() => setShowConfirmPassword((value) => !value)} type="button">
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {form.confirm_password ? (
            <div className={`password-match-note ${passwordsMatch ? 'valid' : ''}`}>
              <span aria-hidden="true">{passwordsMatch ? <Check size={13} /> : <Circle size={12} />}</span>
              {passwordsMatch ? 'Passwords match' : 'Passwords do not match'}
            </div>
          ) : null}
          <TurnstileWidget action="auth" onError={setError} onToken={setTurnstileToken} resetKey={turnstileResetKey} />
          <Button isLoading={submitting} type="submit">{otpEnabled ? 'Send code' : 'Create account'}</Button>
        </form>
        <p className="meta">Already registered? <Link to="/login">Sign in</Link>.</p>
      </section>
    </main>
  )
}

export default Register
