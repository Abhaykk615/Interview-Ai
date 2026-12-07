import React from "react"
import { Navigate, useLocation } from "react-router"
import { useAuth } from "../hooks/useAuth"

const GuestOnly = ({ children }) => {
    const { initializing, user } = useAuth()
    const location = useLocation()

    if (initializing) {
        return (
            <main className="app-loading-screen">
                <div className="app-loading-card">
                    <span className="spinner spinner--lg" aria-hidden="true" />
                    <p>Loading Interview AI...</p>
                </div>
            </main>
        )
    }

    if (user) {
        const redirectTo = location.state?.from?.pathname || "/"
        return <Navigate to={redirectTo} replace />
    }

    return children
}

export default GuestOnly
