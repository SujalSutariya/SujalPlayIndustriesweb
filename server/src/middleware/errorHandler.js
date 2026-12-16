
export function notFoundHandler(req, res) {

    return res.status(404).json({

        success: false,

        message: "The requested resource was not found."

    });

}


export function errorHandler(
    error,
    req,
    res,
    next
) {

    if (res.headersSent) {

        return next(error);

    }


    const requestedStatus = Number(
        error.statusCode ||
        error.status ||
        500
    );

    const statusCode =
        Number.isInteger(requestedStatus) &&
        requestedStatus >= 400 &&
        requestedStatus <= 599

            ? requestedStatus

            : 500;


    console.error("API error:", {

        method: req.method,

        path: req.path,

        statusCode,

        errorType: error.name,

        errorCode: error.code

    });


    let message =
        "Something went wrong. Please try again.";


    if (statusCode === 400) {

        message = "Invalid request data.";

    }

    if (statusCode === 401) {

        message = "Please sign in to continue.";

    }

    if (statusCode === 403) {

        message = "You do not have permission.";

    }

    if (statusCode === 413) {

        message = "The request is too large.";

    }

    if (statusCode === 503) {

        message = "The service is temporarily unavailable.";

    }


    return res.status(statusCode).json({

        success: false,

        message

    });

}
