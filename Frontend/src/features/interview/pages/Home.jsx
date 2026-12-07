import React, { useRef, useState } from "react"
import { useNavigate } from "react-router"
import "../style/home.scss"
import { useInterview } from "../hooks/useInterview.js"
import { useAuth } from "../../auth/hooks/useAuth"
import Navbar from "../../../components/Navbar"
import AlertBanner from "../../../components/AlertBanner"

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024

const Home = () => {
    const {
        loading,
        error,
        setError,
        generateReport,
        reports,
        draft,
        setDraft,
        previousUpload,
        setPreviousUpload
    } = useInterview()
    const { notification, clearNotification } = useAuth()

    const [ selectedFile, setSelectedFile ] = useState(null)
    const [ isDragging, setIsDragging ] = useState(false)
    const [ isGenerating, setIsGenerating ] = useState(false)
    const [ localError, setLocalError ] = useState("")
    const [ successMessage, setSuccessMessage ] = useState("")
    const resumeInputRef = useRef(null)

    const navigate = useNavigate()

    const jobDescription = draft.jobDescription
    const selfDescription = draft.selfDescription

    const setJobDescription = (value) => {
        setDraft(prev => ({ ...prev, jobDescription: value }))
    }

    const setSelfDescription = (value) => {
        setDraft(prev => ({ ...prev, selfDescription: value }))
    }

    const formatFileSize = (bytes) => {
        if (bytes < 1024) return `${bytes} B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
        return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
    }

    const validateAndSelectFile = (file) => {
        setLocalError("")
        setError(null)
        setSuccessMessage("")

        if (!file) {
            return
        }

        const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")
        if (!isPdf) {
            setSelectedFile(null)
            if (resumeInputRef.current) resumeInputRef.current.value = ""
            setLocalError("Only PDF resumes are supported. Please select a .pdf file.")
            return
        }

        if (file.size === 0) {
            setSelectedFile(null)
            if (resumeInputRef.current) resumeInputRef.current.value = ""
            setLocalError("The selected PDF file is empty. Please choose a valid resume.")
            return
        }

        if (file.size > MAX_FILE_SIZE_BYTES) {
            setSelectedFile(null)
            if (resumeInputRef.current) resumeInputRef.current.value = ""
            setLocalError("Resume file size must be 5MB or less.")
            return
        }

        setSelectedFile(file)
    }

    const handleFileChange = (e) => {
        const file = e.target.files?.[ 0 ]
        validateAndSelectFile(file)
    }

    const handleDragOver = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
        const file = e.dataTransfer?.files?.[ 0 ]
        if (file) {
            validateAndSelectFile(file)
        }
    }

    const handleReplaceClick = (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
            resumeInputRef.current.click()
        }
    }

    const handleRemoveFile = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setSelectedFile(null)
        setLocalError("")
        setError(null)
        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    const handleClearAll = () => {
        setDraft({ jobDescription: "", selfDescription: "" })
        setSelectedFile(null)
        setPreviousUpload(null)
        setLocalError("")
        setError(null)
        setSuccessMessage("")
        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    const handleGenerateReport = async () => {
        setLocalError("")
        setError(null)
        setSuccessMessage("")

        if (!jobDescription.trim()) {
            setLocalError("Please enter a target job description before generating your plan.")
            return
        }

        // Only use the newly selected file in this form; never reuse a previous upload automatically
        const resumeFile = selectedFile || null
        if (!resumeFile && !selfDescription.trim()) {
            setLocalError(
                previousUpload
                    ? "Please upload a new PDF resume or enter a quick self-description to generate a new plan."
                    : "Please upload a PDF resume or enter a quick self-description."
            )
            return
        }

        setIsGenerating(true)
        try {
            const data = await generateReport({ jobDescription, selfDescription, resumeFile })
            if (data?._id) {
                setSelectedFile(null)
                if (resumeInputRef.current) {
                    resumeInputRef.current.value = ""
                }
                setSuccessMessage("Resume processed and interview plan ready! Redirecting...")
                setTimeout(() => {
                    navigate(`/interview/${data._id}`)
                }, 350)
            }
        } finally {
            setIsGenerating(false)
        }
    }

    const activeError = localError || error
    const hasFormContent = Boolean(
        jobDescription.trim() || selfDescription.trim() || selectedFile || previousUpload
    )

    return (
        <div className="home-shell">
            <Navbar />

            {loading && isGenerating ? (
                <main className="loading-screen">
                    <div className="app-loading-card">
                        <span className="spinner spinner--lg" aria-hidden="true" />
                        <h1>Uploading resume &amp; building your interview plan...</h1>
                        <p>Analyzing your profile against the target role. This usually takes a few seconds.</p>
                    </div>
                </main>
            ) : (
                <div className="home-page">
                    {notification && (
                        <div className="home-notice-wrap">
                            <AlertBanner
                                type={notification.type}
                                message={notification.message}
                                onDismiss={clearNotification}
                            />
                        </div>
                    )}

                    {/* Page Header */}
                    <header className="page-header">
                        <h1>
                            Create Your Custom <span className="highlight">Interview Plan</span>
                        </h1>
                        <p>
                            Let our AI analyze the job requirements and your unique profile to build a winning strategy.
                        </p>
                    </header>

                    {/* Main Card */}
                    <div className="interview-card">
                        <div className="interview-card__body">
                            {/* Left Panel - Job Description */}
                            <div className="panel panel--left">
                                <div className="panel__header">
                                    <span className="panel__icon">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                            <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                        </svg>
                                    </span>
                                    <h2>Target Job Description</h2>
                                    <span className="badge badge--required">Required</span>
                                </div>
                                <textarea
                                    value={jobDescription}
                                    onChange={(e) => {
                                        setJobDescription(e.target.value)
                                        if (localError) setLocalError("")
                                    }}
                                    className="panel__textarea"
                                    placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                                    maxLength={5000}
                                />
                                <div className="char-counter">{jobDescription.length} / 5000 chars</div>
                            </div>

                            {/* Vertical Divider */}
                            <div className="panel-divider" />

                            {/* Right Panel - Profile */}
                            <div className="panel panel--right">
                                <div className="panel__header">
                                    <span className="panel__icon">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                            <circle cx="12" cy="7" r="4" />
                                        </svg>
                                    </span>
                                    <h2>Your Profile</h2>
                                </div>

                                {previousUpload && !selectedFile && (
                                    <div className="previous-upload-card" role="status">
                                        <div className="previous-upload-card__info">
                                            <span className="previous-upload-card__label">Previous Resume</span>
                                            <p className="previous-upload-card__name">{previousUpload.fileName}</p>
                                            <span className="previous-upload-card__meta">
                                                {formatFileSize(previousUpload.fileSize)} &bull; Select a new PDF below to replace it
                                            </span>
                                        </div>
                                        <div className="previous-upload-card__actions">
                                            <button
                                                type="button"
                                                className="previous-upload-card__btn previous-upload-card__btn--primary"
                                                onClick={handleReplaceClick}
                                            >
                                                Replace Resume
                                            </button>
                                            {previousUpload.reportId && (
                                                <button
                                                    type="button"
                                                    className="previous-upload-card__btn"
                                                    onClick={() => navigate(`/interview/${previousUpload.reportId}`)}
                                                >
                                                    View Previous Plan
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}

                                {/* Upload Resume */}
                                <div className="upload-section">
                                    <label className="section-label">
                                        {previousUpload ? "Upload New or Replacement Resume" : "Upload Resume"}
                                        <span className="badge badge--best">Best Results</span>
                                    </label>
                                    <label
                                        className={`dropzone ${isDragging ? "dropzone--active" : ""} ${selectedFile ? "dropzone--selected" : ""}`}
                                        htmlFor="resume"
                                        onDragOver={handleDragOver}
                                        onDragLeave={handleDragLeave}
                                        onDrop={handleDrop}
                                    >
                                        <span className="dropzone__icon">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <polyline points="16 16 12 12 8 16" />
                                                <line x1="12" y1="12" x2="12" y2="21" />
                                                <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                            </svg>
                                        </span>
                                        {selectedFile ? (
                                            <>
                                                <p className="dropzone__title">{selectedFile.name}</p>
                                                <p className="dropzone__subtitle">
                                                    PDF &bull; {formatFileSize(selectedFile.size)} &bull; Ready to upload
                                                </p>
                                                <div className="dropzone__actions">
                                                    <button
                                                        type="button"
                                                        className="file-replace-btn"
                                                        onClick={handleReplaceClick}
                                                    >
                                                        Replace file
                                                    </button>
                                                    <button
                                                        type="button"
                                                        className="file-remove-btn"
                                                        onClick={handleRemoveFile}
                                                    >
                                                        Remove file
                                                    </button>
                                                </div>
                                            </>
                                        ) : (
                                            <>
                                                <p className="dropzone__title">
                                                    {previousUpload
                                                        ? "Click to upload a different resume or drag & drop"
                                                        : "Click to upload or drag & drop"}
                                                </p>
                                                <p className="dropzone__subtitle">PDF only (Max 5MB)</p>
                                            </>
                                        )}
                                        <input
                                            ref={resumeInputRef}
                                            hidden
                                            type="file"
                                            id="resume"
                                            name="resume"
                                            accept=".pdf,application/pdf"
                                            onClick={(e) => {
                                                e.target.value = ""
                                            }}
                                            onChange={handleFileChange}
                                        />
                                    </label>
                                </div>

                                {/* OR Divider */}
                                <div className="or-divider"><span>OR</span></div>

                                {/* Quick Self-Description */}
                                <div className="self-description">
                                    <label className="section-label" htmlFor="selfDescription">
                                        Quick Self-Description
                                    </label>
                                    <textarea
                                        value={selfDescription}
                                        onChange={(e) => {
                                            setSelfDescription(e.target.value)
                                            if (localError) setLocalError("")
                                        }}
                                        id="selfDescription"
                                        name="selfDescription"
                                        className="panel__textarea panel__textarea--short"
                                        placeholder="Briefly describe your experience, key skills, and years of experience if you don't have a resume handy..."
                                    />
                                </div>

                                {/* Info Box */}
                                <div className="info-box">
                                    <span className="info-box__icon">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                            <circle cx="12" cy="12" r="10" />
                                            <line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" />
                                            <line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" />
                                        </svg>
                                    </span>
                                    <p>
                                        Either a <strong>Resume</strong> or a <strong>Self Description</strong> is required to generate a personalized plan.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {activeError && (
                            <div className="status-banner status-banner--error" role="alert">
                                {activeError}
                            </div>
                        )}

                        {successMessage && (
                            <div className="status-banner status-banner--success" role="status">
                                {successMessage}
                            </div>
                        )}

                        {/* Card Footer */}
                        <div className="interview-card__footer">
                            <div className="footer-left">
                                <span className="footer-info">AI-Powered Strategy Generation &bull; Approx 30s</span>
                                {hasFormContent && (
                                    <button
                                        type="button"
                                        className="clear-form-btn"
                                        onClick={handleClearAll}
                                        disabled={loading || isGenerating}
                                    >
                                        Clear Form
                                    </button>
                                )}
                            </div>
                            <button
                                type="button"
                                disabled={loading || isGenerating}
                                onClick={handleGenerateReport}
                                className="generate-btn"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                                </svg>
                                {isGenerating ? "Uploading & Generating..." : "Generate My Interview Strategy"}
                            </button>
                        </div>
                    </div>

                    {/* Recent Reports List */}
                    {reports.length > 0 && (
                        <section className="recent-reports">
                            <h2>My Recent Interview Plans</h2>
                            <ul className="reports-list">
                                {reports.map(report => (
                                    <li
                                        key={report._id}
                                        className="report-item"
                                        onClick={() => navigate(`/interview/${report._id}`)}
                                    >
                                        <h3>{report.title || "Untitled Position"}</h3>
                                        <p className="report-meta">
                                            Generated on {new Date(report.createdAt).toLocaleDateString()}
                                        </p>
                                        <p
                                            className={`match-score ${report.matchScore >= 80 ? "score--high" : report.matchScore >= 60 ? "score--mid" : "score--low"}`}
                                        >
                                            Match Score: {report.matchScore}%
                                        </p>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}

                    {/* Page Footer */}
                    <footer className="page-footer">
                        <a href="#">Privacy Policy</a>
                        <a href="#">Terms of Service</a>
                        <a href="#">Help Center</a>
                    </footer>
                </div>
            )}
        </div>
    )
}

export default Home
