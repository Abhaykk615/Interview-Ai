import { useCallback, useContext, useEffect } from "react"
import { useParams } from "react-router"
import { InterviewContext } from "../interview.context.instance"
import {
    getAllInterviewReports,
    generateInterviewReport,
    getInterviewReportById,
    generateResumePdf
} from "../services/interview.api"

const extractErrorMessage = (err, fallback) => {
    return err?.response?.data?.message || err?.message || fallback
}

export const useInterview = () => {
    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const {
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
        setPreviousUpload
    } = context

    const generateReport = useCallback(async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true)
        setError(null)
        setReport(null)

        try {
            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile
            })

            const createdReport = response.interviewReport
            setReport(createdReport)
            setReports(prev => [
                createdReport,
                ...prev.filter(item => item._id !== createdReport._id)
            ])

            if (resumeFile) {
                setPreviousUpload({
                    fileName: resumeFile.name,
                    fileSize: resumeFile.size,
                    reportId: createdReport._id,
                    uploadedAt: new Date().toISOString()
                })
            } else {
                setPreviousUpload(null)
            }

            return createdReport
        } catch (err) {
            console.error("Failed to generate interview report:", err)
            setError(extractErrorMessage(err, "Failed to upload resume and generate interview plan."))
            return null
        } finally {
            setLoading(false)
        }
    }, [ setError, setLoading, setPreviousUpload, setReport, setReports ])

    const getReportById = useCallback(async (targetInterviewId) => {
        setLoading(true)
        setError(null)
        setReport(null)
        try {
            const response = await getInterviewReportById(targetInterviewId)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (err) {
            console.error("Failed to fetch interview report:", err)
            setError(extractErrorMessage(err, "Failed to load interview report."))
            return null
        } finally {
            setLoading(false)
        }
    }, [ setError, setLoading, setReport ])

    const getReports = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const response = await getAllInterviewReports()
            setReports(response.interviewReports || [])
            return response.interviewReports || []
        } catch (err) {
            console.error("Failed to fetch interview reports:", err)
            return []
        } finally {
            setLoading(false)
        }
    }, [ setError, setLoading, setReports ])

    const getResumePdf = useCallback(async (interviewReportId) => {
        setLoading(true)
        setError(null)
        try {
            const response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ response ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
            link.remove()
            window.URL.revokeObjectURL(url)
        } catch (err) {
            console.error("Failed to download resume PDF:", err)
            setError(extractErrorMessage(err, "Failed to generate resume PDF."))
        } finally {
            setLoading(false)
        }
    }, [ setError, setLoading ])

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId)
        } else {
            getReports()
        }
    }, [ interviewId, getReportById, getReports ])

    return {
        loading,
        error,
        setError,
        report,
        reports,
        draft,
        setDraft,
        previousUpload,
        setPreviousUpload,
        generateReport,
        getReportById,
        getReports,
        getResumePdf
    }
}
