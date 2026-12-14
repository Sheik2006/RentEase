
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Home, Eye, EyeOff, ArrowRight, ShieldCheck } from 'lucide-react'
import './AuthPage.css'

const API_URL = 'http://localhost:5000/api'

function AuthPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const isRegister = location.pathname === '/register'

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: 'tenant',
  })

  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleChange = (event) => {
    const { name, value } = event.target

    let updatedValue = value

    // Phone: digits only, maximum 10 digits
    if (name === 'phone') {
      updatedValue = value.replace(/\D/g, '').slice(0, 10)
    }

    setForm((previous) => ({
      ...previous,
      [name]: updatedValue,
    }))

    setError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const cleanName = form.name.trim()
    const cleanEmail = form.email.trim().toLowerCase()
    const cleanPhone = form.phone.trim()

    if (isRegister) {
      if (!/^[A-Za-z ]{2,50}$/.test(cleanName)) {
        setError('Name must contain only letters and spaces (2–50 characters).')
        return
      }

      if (!/^[6-9]\d{9}$/.test(cleanPhone)) {
        setError('Enter a valid 10-digit Indian mobile number.')
        return
      }
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/

    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email address. Example: name@gmail.com')
      return
    }

    if (form.password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      const endpoint = isRegister ? '/auth/register' : '/auth/login'

      const payload = isRegister
        ? {
            name: cleanName,
            email: cleanEmail,
            phone: cleanPhone,
            password: form.password,
            role: form.role,
          }
        : {
            email: cleanEmail,
            password: form.password,
          }

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong.')
      }

      localStorage.setItem('rentease_token', data.token)
      localStorage.setItem('rentease_user', JSON.stringify(data.user))

      setSuccess(isRegister ? 'Account created successfully!' : 'Login successful!')

      setTimeout(() => {
  if (data.user?.role === 'owner') {
    navigate('/owner/dashboard')
  } else {
    navigate('/tenant/dashboard')
  }
}, 700)
    } catch (err) {
      setError(err.message || 'Unable to connect to RentEase server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-visual">
        <Link to="/" className="auth-brand">
          <span className="auth-brand-icon"><Home size={22} /></span>
          Rent<span>Ease</span>
        </Link>

        <div className="auth-visual-content">
          <span className="auth-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
          <h1>
            A place to belong.
            <br />
            A home to <span>love.</span>
          </h1>
          <p>
            Discover rental homes across Chennai and connect directly
            with property owners. No brokerage. Just better renting.
          </p>
          <div className="auth-trust">
            <ShieldCheck size={20} />
            <span>Simple, direct and transparent rental connections.</span>
          </div>
        </div>

        <div className="auth-visual-footer">
          Find your home. Connect directly with owners.
        </div>
      </section>

      <section className="auth-form-section">
        <div className="auth-form-wrap">
          <Link to="/" className="auth-mobile-brand">
            <Home size={20} /> Rent<span>Ease</span>
          </Link>

          <span className="auth-form-eyebrow">
            {isRegister ? 'GET STARTED WITH RENTEASE' : 'WELCOME BACK'}
          </span>

          <h2>{isRegister ? 'Create your account' : 'Welcome back!'}</h2>
          <p className="auth-subtitle">
            {isRegister
              ? 'Join RentEase and find your next home.'
              : 'Sign in to continue your rental journey.'}
          </p>

          <form onSubmit={handleSubmit} className="auth-form" noValidate>
            {isRegister && (
              <>
                <label htmlFor="name">Full name</label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  required
                  minLength={2}
                  maxLength={50}
                />

                <label htmlFor="phone">Phone number</label>
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  inputMode="numeric"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  autoComplete="tel"
                  maxLength={10}
                  required
                />

                <label>I want to join as</label>
                <div className="role-options">
                  <button
                    type="button"
                    className={form.role === 'tenant' ? 'role-option active' : 'role-option'}
                    onClick={() => setForm({ ...form, role: 'tenant' })}
                  >
                    <Home size={18} />
                    <span>Tenant</span>
                    <small>Find a home</small>
                  </button>

                  <button
                    type="button"
                    className={form.role === 'owner' ? 'role-option active' : 'role-option'}
                    onClick={() => setForm({ ...form, role: 'owner' })}
                  >
                    <ShieldCheck size={18} />
                    <span>Owner</span>
                    <small>List a property</small>
                  </button>
                </div>
              </>
            )}

            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              autoComplete="email"
              required
            />

            <label htmlFor="password">Password</label>
            <div className="password-wrap">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                required
                minLength={8}
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            {error && <p className="auth-message error-message">{error}</p>}
            {success && <p className="auth-message success-message">{success}</p>}

            <button className="auth-submit" type="submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : isRegister
                  ? 'Create account'
                  : 'Sign in'}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-switch">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}
            {' '}
            <Link to={isRegister ? '/login' : '/register'}>
              {isRegister ? 'Log in' : 'Create account'}
            </Link>
          </p>

          <Link to="/" className="auth-back">← Back to home</Link>
        </div>
      </section>
    </main>
  )
}

export default AuthPage
