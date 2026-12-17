
import { ApiError } from "../utils/ApiError.js";

import {
    ERROR_CODES
} from "../constants/api.constants.js";


// ==========================================
// NOT FOUND HANDLER
// ==========================================

export function notFoundHandler(req, res, next) {

    next(

        ApiError.notFound(
            "The requested API endpoint was not found."
        )

    );

}


// ==========================================
// CENTRALIZED ERROR HANDLER
// ==========================================

export function errorHandler(
    error,
    req,
    res,
    next
) {

    if (res.headersSent) {

        return next(error);

    }


    let statusCode = 500;

    let code = ERROR_CODES.INTERNAL_ERROR;

    let message =
        "Something went wrong. Please try again.";

    let details = null;


    // --------------------------------------
    // Application errors
    // --------------------------------------

    if (error instanceof ApiError) {

        statusCode = error.statusCode;

        code = error.code;

        message = error.message;

        details = error.details;

    }


    // --------------------------------------
    // Prisma errors
    // --------------------------------------

    else if (error.code === "P2002") {

        statusCode = 409;

        code = ERROR_CODES.DUPLICATE_RECORD;

        message =
            "A record with the same information already exists.";

    }

    else if (error.code === "P2003") {

        statusCode = 409;

        code = ERROR_CODES.INVALID_RELATIONSHIP;

        message =
            "The operation conflicts with related records.";

    }

    else if (error.code === "P2025") {

        statusCode = 404;

        code = ERROR_CODES.NOT_FOUND;

        message =
            "The requested record was not found.";

    }

    else if ([

        "P1001",

        "P1002",

        "P1017",

        "P2024",

        "P2037"

    ].includes(error.code)) {

        statusCode = 503;

        code = ERROR_CODES.DATABASE_UNAVAILABLE;

        message =
            "The database is temporarily unavailable.";

    }


    // --------------------------------------
    // Database driver connection errors
    // --------------------------------------

    else if ([

        "ECONNREFUSED",

        "ECONNRESET",

        "ETIMEDOUT",

        "ENOTFOUND",

        "57P01"

    ].includes(error.code) ||

        error.message === "Query read timeout"

    ) {

        statusCode = 503;

        code = ERROR_CODES.DATABASE_UNAVAILABLE;

        message =
            "The database is temporarily unavailable.";

    }


    // --------------------------------------
    // Request parsing errors
    // --------------------------------------

    else if (error.type === "entity.parse.failed") {

        statusCode = 400;

        code = ERROR_CODES.BAD_REQUEST;

        message = "Invalid JSON request.";

    }

    else if (error.type === "entity.too.large") {

        statusCode = 413;

        code = ERROR_CODES.PAYLOAD_TOO_LARGE;

        message = "The request is too large.";

    }


    // --------------------------------------
    // Other recognized HTTP errors
    // --------------------------------------

    else if (error.statusCode === 403 ||
             error.status === 403) {

        statusCode = 403;

        code = ERROR_CODES.FORBIDDEN;

        message = "Access is not permitted.";

    }


    // --------------------------------------
    // Protect internal error information
    // --------------------------------------

    if (
        !Number.isInteger(statusCode) ||
        statusCode < 400 ||
        statusCode > 599
    ) {

        statusCode = 500;

        code = ERROR_CODES.INTERNAL_ERROR;

        message =
            "Something went wrong. Please try again.";

        details = null;

    }


    if (statusCode >= 500) {

        details = null;

    }


    console.error("[API ERROR HANDLER]", {

        requestId: req.requestId,

        method: req.method,

        path: req.path,

        statusCode,

        code,

        errorName: error.name,

        internalCode: error.code || null

    });


    const response = {

        success: false,

        message,

        code,

        requestId: req.requestId

    };


    if (details !== null) {

        response.details = details;

    }


    return res.status(statusCode).json(response);

}
