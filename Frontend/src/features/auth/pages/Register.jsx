import React, { useMemo, useState } from "react"
import { Link, useNavigate } from "react-router"
import AuthLayout from "../components/AuthLayout"
import FormField from "../components/FormField"
import AlertBanner from "../../../components/AlertBanner"
import { useAuth } from "../hooks/useAuth"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_REGEX = /^[a-zA-Z0-9._-]+$/

const getPasswordStrength = (password) => {
    if (!password) return null
    let score = 0
    if (password.length >= 6) score += 1
    if (password.length >= 10) score += 1
    if (/[A-Z]/.test(password) && /[0-9!@#$%^&*]/.test(password)) score += 1

    if (score <= 1) return { level: "weak", label: "Weak", filled: 1 }
    if (score === 2) return { level: "fair", label: "Fair", filled: 2 }
    return { level: "strong", label: "Strong", filled: 3 }
}

const Register = () => {
    const { authLoading, handleRegister } = useAuth()
    const navigate = useNavigate()

    const [ formValues, setFormValues ] = useState({
        username: "",
        email: "",
        password: ""
    })
    const [ fieldErrors, setFieldErrors ] = useState({})
    const [ touched, setTouched ] = useState({})
    const [ banner, setBanner ] = useState(null)

    const passwordStrength = useMemo(
        () => getPasswordStrength(formValues.password),
        [ formValues.password ]
    )

    const validateField = (name, value) => {
        if (name === "username") {
            const trimmed = value.trim()
            if (!trimmed) return "Username is required."
            if (trimmed.length < 3) return "Username must be at least 3 characters."
            if (!USERNAME_REGEX.test(trimmed)) {
                return "Username can only contain letters, numbers, dots, underscores, and hyphens."
            }
        }
        if (name === "email") {
            const trimmed = value.trim()
            if (!trimmed) return "Email address is required."
            if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address."
        }
        if (name === "password") {
            if (!value) return "Password is required."
            if (value.length < 6) return "Password must be at least 6 characters long."
        }
        return ""
    }

    const validateAll = (values) => {
        const errors = {}
        const usernameErr = validateField("username", values.username)
        const emailErr = validateField("email", values.email)
        const passwordErr = validateField("password", values.password)
        if (usernameErr) errors.username = usernameErr
        if (emailErr) errors.email = emailErr
        if (passwordErr) errors.password = passwordErr
        return errors
    }

    const handleChange = (e) => {
        const { name, value } = e.target
        setFormValues(prev => ({ ...prev, [name]: value }))

        if (banner?.type === "error") {
            setBanner(null)
        }

        if (touched[name]) {
            const err = validateField(name, value)
            setFieldErrors(prev => ({ ...prev, [name]: err }))
        }
    }

    const handleBlur = (e) => {
        const { name, value } = e.target
        setTouched(prev => ({ ...prev, [name]: true }))
        const err = validateField(name, value)
        setFieldErrors(prev => ({ ...prev, [name]: err }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setBanner(null)
        setTouched({ username: true, email: true, password: true })

        const errors = validateAll(formValues)
        setFieldErrors(errors)
        if (Object.keys(errors).length > 0) {
            return
        }

        const result = await handleRegister({
            username: formValues.username.trim(),
            email: formValues.email.trim(),
            password: formValues.password
        })

        if (!result.success) {
            setBanner({
                type: "error",
                message: result.error
            })
            return
        }

        navigate("/", { replace: true })
    }

    return (
        <AuthLayout
            title="Create your account"
            subtitle="Get started with personalized AI interview strategies in seconds."
        >
            <AlertBanner
                type={banner?.type}
                message={banner?.message}
                onDismiss={() => setBanner(null)}
            />

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
                <FormField
                    id="username"
                    name="username"
                    type="text"
                    label="Username"
                    value={formValues.username}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="johndoe"
                    autoComplete="username"
                    disabled={authLoading}
                    error={fieldErrors.username}
                    icon={(
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                            <circle cx="12" cy="7" r="4" />
                        </svg>
                    )}
                />

                <FormField
                    id="email"
                    name="email"
                    type="email"
                    label="Email Address"
                    value={formValues.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="you@example.com"
                    autoComplete="email"
                    disabled={authLoading}
                    error={fieldErrors.email}
                    icon={(
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                            <polyline points="22,6 12,13 2,6" />
                        </svg>
                    )}
                />

                <FormField
                    id="password"
                    name="password"
                    type="password"
                    label="Password"
                    value={formValues.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Minimum 6 characters"
                    autoComplete="new-password"
                    disabled={authLoading}
                    error={fieldErrors.password}
                    hint="Use at least 6 characters with a mix of letters and numbers."
                    icon={(
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                    )}
                />

                {passwordStrength && (
                    <div className="password-strength" aria-live="polite">
                        <div className="password-strength__bars">
                            {[ 1, 2, 3 ].map(bar => (
                                <span
                                    key={bar}
                                    className={`password-strength__bar ${bar <= passwordStrength.filled ? `password-strength__bar--${passwordStrength.level}` : ""}`}
                                />
                            ))}
                        </div>
                        <span className={`password-strength__label password-strength__label--${passwordStrength.level}`}>
                            {passwordStrength.label}
                        </span>
                    </div>
                )}

                <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={authLoading}
                >
                    {authLoading && <span className="spinner" aria-hidden="true" />}
                    {authLoading ? "Creating account..." : "Create Account"}
                </button>
            </form>

            <p className="auth-card__footer">
                Already have an account?
                <Link to="/login">Login</Link>
            </p>
        </AuthLayout>
    )
}

export default Register
