import React from "react"
import { Navigate, useLocation } from "react-router"
import { useAuth } from "../hooks/useAuth"

const Protected = ({ children }) => {
    const { initializing, user } = useAuth()
    const location = useLocation()

    if (initializing) {
        return (
            <main className="app-loading-screen">
                <div className="app-loading-card">
                    <span className="spinner spinner--lg" aria-hidden="true" />
                    <p>Verifying your session...</p>
                </div>
            </main>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    return children
}

export default Protected
