import {

    mediaIdSchema

} from "../validators/media.validator.js";


import {

    getMediaUsage

} from "../repositories/mediaUsage.repository.js";


import {

    archiveMediaRecord

} from "../repositories/mediaArchive.repository.js";


// ========================================
// COMMON RESPONSE HELPER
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

        code,

        message,

        requestId:

            req.requestId ||

            res.getHeader("X-Request-ID")

    });

}


// ========================================
// GET MEDIA USAGE
// ========================================

export async function getMediaUsageController(

    req,

    res,

    next

) {

    try {

        const validated =

            mediaIdSchema.safeParse(req.params);


        if (!validated.success) {

            return sendError(

                req,

                res,

                400,

                "INVALID_MEDIA_ID",

                "Invalid media identifier."

            );

        }


        const usage = await getMediaUsage(

            validated.data.id

        );


        if (!usage) {

            return sendError(

                req,

                res,

                404,

                "MEDIA_NOT_FOUND",

                "Media record not found."

            );

        }


        return res.status(200).json({

            success: true,

            message:
                "Media usage retrieved successfully.",

            data: usage,

            requestId:

                req.requestId ||

                res.getHeader("X-Request-ID")

        });


    } catch (error) {

        return next(error);

    }

}


// ========================================
// ARCHIVE MEDIA
// ========================================

export async function archiveMediaController(

    req,

    res,

    next

) {

    const requestId =

        req.requestId ||

        res.getHeader("X-Request-ID");


    try {

        const validated =

            mediaIdSchema.safeParse(req.params);


        if (!validated.success) {

            return sendError(

                req,

                res,

                400,

                "INVALID_MEDIA_ID",

                "Invalid media identifier."

            );

        }


        const result = await archiveMediaRecord({

            id: validated.data.id,

            admin: req.admin,

            requestId

        });


        // MEDIA NOT FOUND

        if (result.code === "MEDIA_NOT_FOUND") {

            return sendError(

                req,

                res,

                404,

                "MEDIA_NOT_FOUND",

                "Media record not found."

            );

        }


        // MEDIA CURRENTLY IN USE

        if (result.code === "MEDIA_IN_USE") {

            return res.status(409).json({

                success: false,

                code: "MEDIA_IN_USE",

                message:

                    `This media file has ${result.usage.totalReferences} existing references. Remove or replace them before archiving.`,

                data: result.usage,

                requestId

            });

        }


        // SUCCESSFUL ARCHIVE

        return res.status(200).json({

            success: true,

            message:
                "Media archived successfully.",

            data: {

                media: result.media

            },

            requestId

        });


    } catch (error) {

        // Concurrent database modification.

        if (error?.code === "P2034") {

            return sendError(

                req,

                res,

                409,

                "MEDIA_CONFLICT",

                "Media was modified concurrently. Please retry."

            );

        }


        return next(error);

    }

}
