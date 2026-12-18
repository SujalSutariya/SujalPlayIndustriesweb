import { rateLimit } from "express-rate-limit";

import { env } from "../config/env.js";


// ========================================
// COMMON SECURITY RESPONSE
// ========================================

function sendError(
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
// PREVENT AUTHENTICATION CACHING
// ========================================

export function preventAdminAuthCaching(
    req,
    res,
    next
) {

    res.setHeader(
        "Cache-Control",
        "no-store"
    );

    next();

}


// ========================================
// REQUIRE ADMIN PANEL ORIGIN
// ========================================

export function requireAdminOrigin(
    req,
    res,
    next
) {

    const allowedOrigin =
        new URL(env.ADMIN_URL).origin;

    const origin = req.get("Origin");


    if (origin !== allowedOrigin) {

        return sendError(

            req,

            res,

            403,

            "FORBIDDEN",

            "This request origin is not permitted."

        );

    }


    next();

}


// ========================================
// REQUIRE JSON CONTENT TYPE
// ========================================

export function requireAdminJSON(
    req,
    res,
    next
) {

    if (!req.is("application/json")) {

        return sendError(

            req,

            res,

            415,

            "UNSUPPORTED_MEDIA_TYPE",

            "Content-Type must be application/json."

        );

    }


    next();

}


// ========================================
// LOGIN RATE LIMITER
// ========================================

export const adminLoginRateLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 10,

    standardHeaders: "draft-8",

    legacyHeaders: false,

    skipSuccessfulRequests: true,


    handler: (req, res) => {

        return sendError(

            req,

            res,

            429,

            "LOGIN_RATE_LIMIT_EXCEEDED",

            "Too many login attempts. Please try again later."

        );

    }

});

// ========================================
// SESSION REFRESH RATE LIMITER
// ========================================

export const adminRefreshRateLimiter = rateLimit({

    windowMs: 15 * 60 * 1000,

    limit: 60,

    standardHeaders: "draft-8",

    legacyHeaders: false,


    handler: (req, res) => {

        return sendError(

            req,

            res,

            429,

            "SESSION_RATE_LIMIT_EXCEEDED",

            "Too many session refresh requests."

        );

    }

});