import { useCallback, useEffect, useState } from "react"
import { InterviewContext } from "./interview.context.instance"

const EMPTY_DRAFT = {
    jobDescription: "",
    selfDescription: ""
}

export const InterviewProvider = ({ children }) => {
    const [ loading, setLoading ] = useState(false)
    const [ report, setReport ] = useState(null)
    const [ reports, setReports ] = useState([])
    const [ error, setError ] = useState(null)
    const [ draft, setDraft ] = useState(EMPTY_DRAFT)
    const [ previousUpload, setPreviousUpload ] = useState(null)

    const resetInterviewState = useCallback(() => {
        setLoading(false)
        setReport(null)
        setReports([])
        setError(null)
        setDraft(EMPTY_DRAFT)
        setPreviousUpload(null)
    }, [])

    useEffect(() => {
        const handleReset = () => {
            resetInterviewState()
        }

        window.addEventListener("auth:logout", handleReset)
        window.addEventListener("auth:unauthorized", handleReset)
        return () => {
            window.removeEventListener("auth:logout", handleReset)
            window.removeEventListener("auth:unauthorized", handleReset)
        }
    }, [ resetInterviewState ])

    return (
        <InterviewContext.Provider
            value={{
                loading,
                setLoading,
                report,
                setReport,
                reports,
                setReports,
                error,
                setError,
                draft,
                setDraft,
                previousUpload,
                setPreviousUpload,
                resetInterviewState
            }}
        >
            {children}
        </InterviewContext.Provider>
    )
}
