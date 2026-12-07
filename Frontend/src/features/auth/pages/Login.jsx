import React, { useEffect, useState } from "react"
import { Link, useLocation, useNavigate } from "react-router"
import AuthLayout from "../components/AuthLayout"
import FormField from "../components/FormField"
import AlertBanner from "../../../components/AlertBanner"
import { useAuth } from "../hooks/useAuth"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const Login = () => {
    const { authLoading, handleLogin, notification, clearNotification } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [ formValues, setFormValues ] = useState({
        email: "",
        password: ""
    })
    const [ fieldErrors, setFieldErrors ] = useState({})
    const [ touched, setTouched ] = useState({})
    const [ banner, setBanner ] = useState(() => {
        if (location.state?.message) {
            return {
                type: location.state.type || "success",
                message: location.state.message
            }
        }
        return null
    })

    useEffect(() => {
        if (location.state?.message) {
            window.history.replaceState({}, document.title)
        }
    }, [ location.state ])

    const activeBanner = banner || notification

    const dismissBanner = () => {
        setBanner(null)
        clearNotification()
    }

    const validateField = (name, value) => {
        if (name === "email") {
            const trimmed = value.trim()
            if (!trimmed) return "Email address is required."
            if (!EMAIL_REGEX.test(trimmed)) return "Please enter a valid email address."
        }
        if (name === "password") {
            if (!value) return "Password is required."
        }
        return ""
    }

    const validateAll = (values) => {
        const errors = {}
        const emailErr = validateField("email", values.email)
        const passwordErr = validateField("password", values.password)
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
        setTouched({ email: true, password: true })

        const errors = validateAll(formValues)
        setFieldErrors(errors)
        if (Object.keys(errors).length > 0) {
            return
        }

        const result = await handleLogin({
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

        const destination = location.state?.from?.pathname || "/"
        navigate(destination, { replace: true })
    }

    return (
        <AuthLayout
            title="Welcome back"
            subtitle="Sign in to access your interview plans and resume analysis."
        >
            <AlertBanner
                type={activeBanner?.type}
                message={activeBanner?.message}
                onDismiss={dismissBanner}
            />

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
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
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    disabled={authLoading}
                    error={fieldErrors.password}
                    icon={(
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                    )}
                />

                <button
                    type="submit"
                    className="auth-submit-btn"
                    disabled={authLoading}
                >
                    {authLoading && <span className="spinner" aria-hidden="true" />}
                    {authLoading ? "Signing in..." : "Sign In"}
                </button>
            </form>

            <p className="auth-card__footer">
                Don&apos;t have an account?
                <Link to="/register">Register</Link>
            </p>
        </AuthLayout>
    )
}

export default Login
