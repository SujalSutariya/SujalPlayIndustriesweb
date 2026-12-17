
import {
    HTTP_STATUS
} from "../constants/api.constants.js";


export function sendSuccess(
    res,
    {
        data = null,
        message = "Request completed successfully.",
        statusCode = HTTP_STATUS.OK,
        meta = null
    } = {}
) {

    const response = {

        success: true,

        message,

        data

    };


    if (meta !== null) {

        response.meta = meta;

    }


    if (res.locals.requestId) {

        response.requestId =
            res.locals.requestId;

    }


    return res.status(statusCode).json(response);

}


export function sendCreated(
    res,
    data,
    message = "Record created successfully."
) {

    return sendSuccess(res, {

        data,

        message,

        statusCode: HTTP_STATUS.CREATED

    });

}
