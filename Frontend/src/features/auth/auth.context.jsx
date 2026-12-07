import { useCallback, useEffect, useState } from "react"
import { getMe } from "./services/auth.api"
import { AuthContext } from "./auth.context.instance"

export const AuthProvider = ({ children }) => {
    const [ user, setUser ] = useState(null)
    const [ initializing, setInitializing ] = useState(true)
    const [ authLoading, setAuthLoading ] = useState(false)
    const [ notification, setNotification ] = useState(null)

    const clearNotification = useCallback(() => {
        setNotification(null)
    }, [])

    const clearSession = useCallback(() => {
        setUser(null)
        sessionStorage.removeItem("interview_ai_draft")
        window.dispatchEvent(new CustomEvent("auth:logout"))
    }, [])

    useEffect(() => {
        let isMounted = true

        const verifySession = async () => {
            try {
                const data = await getMe()
                if (isMounted) {
                    setUser(data?.user || null)
                }
            } catch {
                if (isMounted) {
                    setUser(null)
                }
            } finally {
                if (isMounted) {
                    setInitializing(false)
                }
            }
        }

        verifySession()

        const handleUnauthorized = () => {
            setUser(null)
            sessionStorage.removeItem("interview_ai_draft")
            setNotification({
                type: "info",
                message: "Your session has expired. Please sign in again."
            })
        }

        window.addEventListener("auth:unauthorized", handleUnauthorized)
        return () => {
            isMounted = false
            window.removeEventListener("auth:unauthorized", handleUnauthorized)
        }
    }, [])

    return (
        <AuthContext.Provider
            value={{
                user,
                setUser,
                initializing,
                loading: initializing,
                authLoading,
                setAuthLoading,
                notification,
                setNotification,
                clearNotification,
                clearSession
            }}
        >
            {children}
        </AuthContext.Provider>
    )
}
