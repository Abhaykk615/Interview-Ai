import React, { useEffect, useState } from "react"
import { useNavigate } from "react-router"
import { useAuth } from "../features/auth/hooks/useAuth"
import "./Navbar.scss"

const Navbar = ({ showBack = false, backTo = "/", backLabel = "Back" }) => {
    const { user, authLoading, handleLogout } = useAuth()
    const navigate = useNavigate()
    const [ showLogoutConfirm, setShowLogoutConfirm ] = useState(false)

    useEffect(() => {
        if (!showLogoutConfirm) return

        const handleKeyDown = (e) => {
            if (e.key === "Escape" && !authLoading) {
                setShowLogoutConfirm(false)
            }
        }

        window.addEventListener("keydown", handleKeyDown)
        return () => window.removeEventListener("keydown", handleKeyDown)
    }, [ showLogoutConfirm, authLoading ])

    const handleBack = () => {
        navigate(backTo)
    }

    const confirmLogout = async () => {
        await handleLogout()
        setShowLogoutConfirm(false)
        navigate("/login", {
            replace: true,
            state: {
                type: "success",
                message: "You have been logged out successfully."
            }
        })
    }

    const userInitial = user?.username?.charAt(0)?.toUpperCase() || "U"

    return (
        <>
            <header className="app-navbar">
                <div className="app-navbar__inner">
                    <div className="app-navbar__left">
                        {showBack && (
                            <button
                                type="button"
                                className="app-navbar__back-btn"
                                onClick={handleBack}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <line x1="19" y1="12" x2="5" y2="12" />
                                    <polyline points="12 19 5 12 12 5" />
                                </svg>
                                <span>{backLabel}</span>
                            </button>
                        )}

                        <button
                            type="button"
                            className="app-navbar__brand"
                            onClick={() => navigate("/")}
                        >
                            <span className="app-navbar__logo-mark" aria-hidden="true">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                                </svg>
                            </span>
                            <span className="app-navbar__brand-text">
                                Interview <span className="highlight">AI</span>
                            </span>
                        </button>
                    </div>

                    <div className="app-navbar__right">
                        {user && (
                            <div className="app-navbar__user" title={user.email}>
                                <span className="app-navbar__avatar" aria-hidden="true">
                                    {userInitial}
                                </span>
                                <span className="app-navbar__username">{user.username}</span>
                            </div>
                        )}

                        <button
                            type="button"
                            className="app-navbar__logout-btn"
                            onClick={() => setShowLogoutConfirm(true)}
                            disabled={authLoading}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                                <polyline points="16 17 21 12 16 7" />
                                <line x1="21" y1="12" x2="9" y2="12" />
                            </svg>
                            <span>Logout</span>
                        </button>
                    </div>
                </div>
            </header>

            {showLogoutConfirm && (
                <div
                    className="confirm-modal-backdrop"
                    onClick={() => {
                        if (!authLoading) setShowLogoutConfirm(false)
                    }}
                >
                    <div
                        className="confirm-modal"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="logout-dialog-title"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <h3 id="logout-dialog-title">Sign out of Interview AI?</h3>
                        <p>
                            You will be signed out of your current session and redirected to the login page.
                        </p>
                        <div className="confirm-modal__actions">
                            <button
                                type="button"
                                className="confirm-modal__btn confirm-modal__btn--cancel"
                                onClick={() => setShowLogoutConfirm(false)}
                                disabled={authLoading}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="confirm-modal__btn confirm-modal__btn--confirm"
                                onClick={confirmLogout}
                                disabled={authLoading}
                            >
                                {authLoading && <span className="spinner" aria-hidden="true" />}
                                {authLoading ? "Logging out..." : "Confirm Logout"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    )
}

export default Navbar
