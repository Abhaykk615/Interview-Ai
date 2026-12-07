const multer = require("multer")


const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB
    },
    fileFilter: (req, file, cb) => {
        const isPdfMime = file.mimetype === "application/pdf"
        const isPdfExt = file.originalname && file.originalname.toLowerCase().endsWith(".pdf")

        if (isPdfMime || isPdfExt) {
            return cb(null, true)
        }

        const error = new Error("Only PDF files are supported for resume upload.")
        error.statusCode = 400
        return cb(error, false)
    }
})


module.exports = upload