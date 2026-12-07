import { useContext } from "react"
import { AuthContext } from "../auth.context.instance"
import { login, register, logout } from "../services/auth.api"

const extractErrorMessage = (err, fallback) => {
    if (err?.response?.data?.message) {
        return err.response.data.message
    }
    if (err?.code === "ERR_NETWORK") {
        return "Unable to connect to the server. Please check your connection and try again."
    }
    return err?.message || fallback
}

export const useAuth = () => {
    const context = useContext(AuthContext)

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider")
    }

    const {
        user,
        setUser,
        initializing,
        authLoading,
        setAuthLoading,
        notification,
        setNotification,
        clearNotification,
        clearSession
    } = context

    const handleLogin = async ({ email, password }) => {
        setAuthLoading(true)
        try {
            const data = await login({ email, password })
            setUser(data.user)
            setNotification({
                type: "success",
                message: "Signed in successfully. Welcome back!"
            })
            return { success: true, user: data.user, message: data.message }
        } catch (err) {
            const message = extractErrorMessage(err, "Invalid email or password. Please try again.")
            return { success: false, error: message }
        } finally {
            setAuthLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        setAuthLoading(true)
        try {
            const data = await register({ username, email, password })
            setUser(data.user)
            setNotification({
                type: "success",
                message: "Account created successfully! Welcome to Interview AI."
            })
            return { success: true, user: data.user, message: data.message }
        } catch (err) {
            const message = extractErrorMessage(err, "Registration failed. Please check your details and try again.")
            return { success: false, error: message }
        } finally {
            setAuthLoading(false)
        }
    }

    const handleLogout = async () => {
        setAuthLoading(true)
        try {
            await logout()
        } catch {
            // Always clear client session even if the server cookie was already absent/expired
        } finally {
            clearSession()
            setNotification({
                type: "success",
                message: "You have been logged out securely."
            })
            setAuthLoading(false)
        }
        return { success: true }
    }

    return {
        user,
        initializing,
        loading: initializing,
        authLoading,
        notification,
        setNotification,
        clearNotification,
        handleRegister,
        handleLogin,
        handleLogout
    }
}
