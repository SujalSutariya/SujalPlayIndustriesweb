import { rateLimit } from "express-rate-limit";


// GLOBAL API RATE LIMITER

export function createApiRateLimiter({
    windowMs = 15 * 60 * 1000,
    limit = 600
} = {}) {

    return rateLimit({

        windowMs,

        limit,

        standardHeaders: "draft-8",

        legacyHeaders: false,

        identifier: "spi-api",

        skip: (req) => req.method === "OPTIONS",

        handler: (req, res) => {

            res.setHeader("Cache-Control", "no-store");

            return res.status(429).json({

                success: false,

                error: {
                    code: "API_RATE_LIMIT_EXCEEDED",

                    message:
                        "Too many requests. Please try again later."
                }

            });

        }

    });

}


// HANDLE BODY PARSER ERRORS

export function handleBodyParserError(
    err,
    req,
    res,
    next
) {

    if (res.headersSent) {
        return next(err);
    }

    const errors = {

        "entity.parse.failed": {
            status: 400,
            code: "INVALID_JSON",
            message: "The request body is invalid."
        },

        "entity.too.large": {
            status: 413,
            code: "PAYLOAD_TOO_LARGE",
            message: "The request body exceeds the allowed size."
        },

        "parameters.too.many": {
            status: 413,
            code: "TOO_MANY_PARAMETERS",
            message: "Too many request parameters."
        },

        "encoding.unsupported": {
            status: 415,
            code: "UNSUPPORTED_ENCODING",
            message: "Unsupported request encoding."
        },

        "charset.unsupported": {
            status: 415,
            code: "UNSUPPORTED_CHARSET",
            message: "Unsupported character encoding."
        },

        "request.size.invalid": {
            status: 400,
            code: "INVALID_REQUEST_SIZE",
            message: "Invalid request body size."
        }

    };

    const result = Object.hasOwn(errors, err.type)
        ? errors[err.type]
        : null;

    if (!result) {
        return next(err);
    }

    res.setHeader("Cache-Control", "no-store");

    return res.status(result.status).json({

        success: false,

        error: {
            code: result.code,
            message: result.message
        }

    });

}