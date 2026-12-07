import React from "react"
import "../auth.form.scss"

const AuthLayout = ({ title, subtitle, children }) => {
    return (
        <main className="auth-page">
            <div className="auth-shell">
                {/* Brand / Value Proposition Panel */}
                <section className="auth-brand" aria-label="Interview AI overview">
                    <div className="auth-brand__logo">
                        <span className="auth-brand__mark" aria-hidden="true">
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                            </svg>
                        </span>
                        <span className="auth-brand__name">
                            Interview <span className="highlight">AI</span>
                        </span>
                    </div>

                    <div className="auth-brand__copy">
                        <span className="auth-brand__eyebrow">AI-Powered Career Prep</span>
                        <h1>Prepare smarter for your next technical interview.</h1>
                        <p>
                            Upload your resume and target job description to get tailored technical questions,
                            behavioral frameworks, and a day-by-day preparation roadmap.
                        </p>
                    </div>

                    <ul className="auth-brand__highlights">
                        <li>
                            <span className="auth-brand__check" aria-hidden="true">✓</span>
                            <span>Instant resume-to-role match score &amp; skill gap analysis</span>
                        </li>
                        <li>
                            <span className="auth-brand__check" aria-hidden="true">✓</span>
                            <span>Role-specific technical &amp; behavioral interview questions</span>
                        </li>
                        <li>
                            <span className="auth-brand__check" aria-hidden="true">✓</span>
                            <span>Downloadable tailored resume &amp; study roadmap</span>
                        </li>
                    </ul>
                </section>

                {/* Form Card */}
                <section className="auth-card">
                    <header className="auth-card__header">
                        <h2>{title}</h2>
                        <p>{subtitle}</p>
                    </header>
                    {children}
                </section>
            </div>
        </main>
    )
}

export default AuthLayout
