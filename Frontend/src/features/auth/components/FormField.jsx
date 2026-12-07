import React, { useState } from "react"

const FormField = ({
    id,
    name,
    label,
    type = "text",
    value,
    onChange,
    onBlur,
    placeholder,
    autoComplete,
    error,
    hint,
    icon,
    disabled = false
}) => {
    const [ showPassword, setShowPassword ] = useState(false)
    const isPassword = type === "password"
    const inputType = isPassword ? (showPassword ? "text" : "password") : type

    return (
        <div className={`auth-field ${error ? "auth-field--error" : ""}`}>
            <label htmlFor={id} className="auth-field__label">
                {label}
            </label>
            <div className="auth-field__control">
                {icon && (
                    <span className="auth-field__icon" aria-hidden="true">
                        {icon}
                    </span>
                )}
                <input
                    id={id}
                    name={name}
                    type={inputType}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    disabled={disabled}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
                    className={`auth-field__input ${icon ? "auth-field__input--with-icon" : ""} ${isPassword ? "auth-field__input--with-toggle" : ""}`}
                />
                {isPassword && (
                    <button
                        type="button"
                        className="auth-field__toggle"
                        onClick={() => setShowPassword(prev => !prev)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        aria-pressed={showPassword}
                        disabled={disabled}
                    >
                        {showPassword ? (
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
                                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
                                <line x1="1" y1="1" x2="23" y2="23" />
                            </svg>
                        ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                <circle cx="12" cy="12" r="3" />
                            </svg>
                        )}
                    </button>
                )}
            </div>
            {error && (
                <p id={`${id}-error`} className="auth-field__error" role="alert">
                    {error}
                </p>
            )}
            {!error && hint && (
                <p id={`${id}-hint`} className="auth-field__hint">
                    {hint}
                </p>
            )}
        </div>
    )
}

export default FormField
