import multer from "multer";

import { rateLimit } from "express-rate-limit";

import {

    STORAGE_LIMITS,

    isAllowedImageType,

    isAllowedDocumentType

} from "../config/storage.config.js";


// ========================================
// COMMON UPLOAD ERROR RESPONSE
// ========================================

function sendUploadError(

    req,

    res,

    status,

    code,

    message

) {

    return res.status(status).json({

        success: false,

        message,

        code,

        requestId:

            req.requestId ||

            res.getHeader("X-Request-ID")

    });

}


// ========================================
// MEDIA UPLOAD RATE LIMITER
// ========================================

export const mediaUploadRateLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 60,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    keyGenerator: (req) => req.admin.id,


    handler: (req, res) => {

        return sendUploadError(

            req,

            res,

            429,

            "MEDIA_UPLOAD_RATE_LIMIT",

            "Too many upload requests. Please try again later."

        );

    }

});


// ========================================
// REQUIRE MULTIPART FORM DATA
// ========================================

export function requireMediaMultipart(

    req,

    res,

    next

) {

    if (!req.is("multipart/form-data")) {

        return sendUploadError(

            req,

            res,

            415,

            "INVALID_UPLOAD_CONTENT_TYPE",

            "Upload must use multipart/form-data."

        );

    }


    return next();

}


// ========================================
// LIMIT CONCURRENT UPLOADS
// ========================================

let activeUploads = 0;

const MAX_CONCURRENT_UPLOADS = 2;


export function limitConcurrentUploads(

    req,

    res,

    next

) {

    if (activeUploads >= MAX_CONCURRENT_UPLOADS) {

        return sendUploadError(

            req,

            res,

            503,

            "UPLOAD_BUSY",

            "Upload service is busy. Please retry shortly."

        );

    }


    activeUploads++;

    let released = false;


    function release() {

        if (released) return;

        released = true;

        activeUploads--;

    }


    res.once("finish", release);

    res.once("close", release);


    return next();

}


// ========================================
// MULTER CONFIGURATION
// ========================================

const upload = multer({

    storage: multer.memoryStorage(),


    limits: {

        fileSize: STORAGE_LIMITS.MAX_DOCUMENT_SIZE,

        files: 1,

        fields: 1,

        parts: 3,

        fieldNameSize: 50,

        fieldSize: 100,

        headerPairs: 100

    },


    fileFilter(req, file, callback) {

        const allowed =

            isAllowedImageType(file.mimetype) ||

            isAllowedDocumentType(file.mimetype);


        if (!allowed) {

            const error = new Error(
                "Unsupported file type."
            );

            error.code = "UNSUPPORTED_MEDIA_TYPE";

            return callback(error);

        }


        return callback(null, true);

    }

});


// ========================================
// HANDLE SINGLE MEDIA FILE
// ========================================

export function uploadSingleMedia(

    req,

    res,

    next

) {

    upload.single("file")(

        req,

        res,

        (error) => {

            if (error instanceof multer.MulterError) {

                if (error.code === "LIMIT_FILE_SIZE") {

                    return sendUploadError(

                        req,

                        res,

                        413,

                        "FILE_TOO_LARGE",

                        "File exceeds the maximum upload size."

                    );

                }


                return sendUploadError(

                    req,

                    res,

                    400,

                    "INVALID_FILE_UPLOAD",

                    "Only one file and one folder field are allowed."

                );

            }


            if (

                error?.code === "UNSUPPORTED_MEDIA_TYPE"

            ) {

                return sendUploadError(

                    req,

                    res,

                    415,

                    "UNSUPPORTED_MEDIA_TYPE",

                    "Only JPG, PNG, WebP and PDF files are supported."

                );

            }


            if (error) {

                return sendUploadError(

                    req,

                    res,

                    400,

                    "UPLOAD_FAILED",

                    "Unable to process the upload request."

                );

            }


            if (!req.file) {

                return sendUploadError(

                    req,

                    res,

                    400,

                    "FILE_REQUIRED",

                    "Please select a file to upload."

                );

            }


            return next();

        }

    );

}   