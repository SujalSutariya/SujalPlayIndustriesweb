import {

    listAuditLogs

} from "../repositories/audit.repository.js";


// ========================================
// VALIDATE PAGINATION VALUE
// ========================================

function parsePositiveInteger(

    value,

    defaultValue,

    maximum

) {

    if (value === undefined) {

        return defaultValue;

    }


    if (

        typeof value !== "string" ||

        !/^[1-9]\d*$/.test(value)

    ) {

        return null;

    }


    const number = Number(value);


    if (

        !Number.isSafeInteger(number) ||

        number > maximum

    ) {

        return null;

    }


    return number;

}


// ========================================
// GET AUDIT LOGS
// ========================================

export async function getAuditLogsController(

    req,

    res,

    next

) {

    try {

        const page = parsePositiveInteger(

            req.query.page,

            1,

            1000

        );


        const limit = parsePositiveInteger(

            req.query.limit,

            20,

            100

        );


        const requestId =

            req.requestId ||

            res.getHeader("X-Request-ID");


        if (page === null || limit === null) {

            return res.status(400).json({

                success: false,

                message:
                    "Invalid pagination parameters.",

                code: "VALIDATION_ERROR",

                requestId

            });

        }


        const result = await listAuditLogs({

            page,

            limit

        });


        return res.status(200).json({

            success: true,

            message:
                "Audit logs retrieved successfully.",

            data: result,

            requestId

        });


    } catch (error) {

        return next(error);

    }

}