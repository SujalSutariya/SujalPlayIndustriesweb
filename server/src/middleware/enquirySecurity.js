
import { rateLimit } from "express-rate-limit";


// ==========================================
// ENQUIRY RATE LIMITER
// ==========================================

export const enquiryRateLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 10,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    skipSuccessfulRequests: false,

    skipFailedRequests: false,

    handler: (req, res) => {

        return res.status(429).json({

            success: false,

            message:
                "Too many enquiry requests. Please try again later.",

            code: "ENQUIRY_RATE_LIMIT_EXCEEDED"

        });

    }

});


// ==========================================
// CUSTOMER DATA CACHE PROTECTION
// ==========================================

export function preventEnquiryCaching(req, res, next) {

    res.set("Cache-Control", "no-store");

    res.set("Pragma", "no-cache");

    next();

}


// ==========================================
// JSON CONTENT TYPE VALIDATION
// ==========================================

export function requireEnquiryJson(req, res, next) {

    if (!req.is("application/json")) {

        return res.status(415).json({

            success: false,

            message:
                "Enquiry requests must contain JSON data.",

            code: "UNSUPPORTED_MEDIA_TYPE"

        });

    }

    next();

}


// ==========================================
// REQUEST BODY SIZE CHECK
// ==========================================

const MAX_ENQUIRY_BODY_SIZE = 32 * 1024;


export function validateEnquirySize(req, res, next) {

    const bodySize = Buffer.byteLength(

        JSON.stringify(req.body ?? {}),

        "utf8"

    );

    if (bodySize > MAX_ENQUIRY_BODY_SIZE) {

        return res.status(413).json({

            success: false,

            message: "The enquiry request is too large.",

            code: "ENQUIRY_PAYLOAD_TOO_LARGE"

        });

    }

    next();

}


// ==========================================
// HONEYPOT SPAM PROTECTION
// ==========================================

export function checkEnquiryHoneypot(req, res, next) {

    const website = req.validated.body.website;

    if (typeof website === "string" && website.trim()) {

        return res.status(400).json({

            success: false,

            message:
                "Unable to process the enquiry submission.",

            code: "ENQUIRY_REJECTED"

        });

    }

    next();

}
