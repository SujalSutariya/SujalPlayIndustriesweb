
import {
    HTTP_STATUS,
    ERROR_CODES
} from "../constants/api.constants.js";


export class ApiError extends Error {

    constructor(
        statusCode,
        message,
        code = ERROR_CODES.INTERNAL_ERROR,
        details = null
    ) {

        super(message);

        this.name = "ApiError";

        this.statusCode = statusCode;

        this.code = code;

        this.details = details;

        Error.captureStackTrace(this, this.constructor);

    }


    static badRequest(message = "Invalid request.", details = null) {

        return new ApiError(
            HTTP_STATUS.BAD_REQUEST,
            message,
            ERROR_CODES.BAD_REQUEST,
            details
        );

    }


    static unauthorized(message = "Please sign in to continue.") {

        return new ApiError(
            HTTP_STATUS.UNAUTHORIZED,
            message,
            ERROR_CODES.UNAUTHORIZED
        );

    }


    static forbidden(message = "You do not have permission.") {

        return new ApiError(
            HTTP_STATUS.FORBIDDEN,
            message,
            ERROR_CODES.FORBIDDEN
        );

    }


    static notFound(message = "The requested record was not found.") {

        return new ApiError(
            HTTP_STATUS.NOT_FOUND,
            message,
            ERROR_CODES.NOT_FOUND
        );

    }


    static conflict(message = "The record already exists.") {

        return new ApiError(
            HTTP_STATUS.CONFLICT,
            message,
            ERROR_CODES.CONFLICT
        );

    }


    static validation(message = "Request validation failed.", details = null) {

        return new ApiError(
            HTTP_STATUS.UNPROCESSABLE_ENTITY,
            message,
            ERROR_CODES.VALIDATION_ERROR,
            details
        );

    }


    static unavailable(message = "The service is temporarily unavailable.") {

        return new ApiError(
            HTTP_STATUS.SERVICE_UNAVAILABLE,
            message,
            ERROR_CODES.SERVICE_UNAVAILABLE
        );

    }

}
