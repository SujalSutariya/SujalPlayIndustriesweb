import {

    listMediaRecords,

    findMediaById,

    updateMediaMetadata

} from "../repositories/media.repository.js";


import {

    mediaListSchema,

    mediaIdSchema,

    mediaUpdateSchema

} from "../validators/media.validator.js";


import {

    getDraftPreviewUrl,

    getPublicMediaUrl

} from "../services/storage.service.js";


import {

    STORAGE_BUCKETS

} from "../config/storage.config.js";


// ========================================
// COMMON ERROR RESPONSE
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
// GET MEDIA LIBRARY
// ========================================

export async function getMediaLibraryController(

    req,

    res,

    next

) {

    try {

        const validated =
            mediaListSchema.safeParse(req.query);


        if (!validated.success) {

            return sendError(

                req,

                res,

                400,

                "INVALID_MEDIA_QUERY",

                "Invalid media filters or pagination."

            );

        }


        const result =
            await listMediaRecords(validated.data);


        return res.status(200).json({

            success: true,

            message:
                "Media library retrieved successfully.",

            data: result,

            requestId: req.requestId

        });


    } catch (error) {

        return next(error);

    }

}


// ========================================
// GET SINGLE MEDIA RECORD
// ========================================

export async function getMediaDetailsController(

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


        const media = await findMediaById(

            validated.data.id

        );


        if (!media) {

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
                "Media details retrieved successfully.",

            data: { media },

            requestId: req.requestId

        });


    } catch (error) {

        return next(error);

    }

}


// ========================================
// GET MEDIA PREVIEW
// ========================================

export async function getMediaPreviewController(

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


        const media = await findMediaById(

            validated.data.id

        );


        if (!media) {

            return sendError(

                req,

                res,

                404,

                "MEDIA_NOT_FOUND",

                "Media record not found."

            );

        }


        let url;

        let expiresInSeconds = null;


        if (media.isPublic) {

            url = getPublicMediaUrl(

                media.bucket,

                media.storagePath

            );

        } else {

            if (

                media.bucket !== STORAGE_BUCKETS.DRAFTS

            ) {

                return sendError(

                    req,

                    res,

                    409,

                    "INVALID_MEDIA_LOCATION",

                    "Private media location is invalid."

                );

            }


            url = await getDraftPreviewUrl(

                media.storagePath

            );


            expiresInSeconds = 300;

        }


        res.setHeader(

            "Cache-Control",

            "no-store"

        );


        return res.status(200).json({

            success: true,

            message:
                "Media preview generated successfully.",

            data: {

                id: media.id,

                url,

                expiresInSeconds

            },

            requestId: req.requestId

        });


    } catch (error) {

        return next(error);

    }

}


// ========================================
// UPDATE MEDIA METADATA
// ========================================

export async function updateMediaController(

    req,

    res,

    next

) {

    try {

        const id =
            mediaIdSchema.safeParse(req.params);


        const body =
            mediaUpdateSchema.safeParse(req.body);


        if (!id.success || !body.success) {

            return sendError(

                req,

                res,

                400,

                "INVALID_MEDIA_UPDATE",

                "Invalid media update information."

            );

        }


        const media = await updateMediaMetadata({

            id: id.data.id,

            data: body.data,

            admin: req.admin,

            requestId: req.requestId

        });


        if (!media) {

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
                "Media information updated successfully.",

            data: { media },

            requestId: req.requestId

        });


    } catch (error) {

        return next(error);

    }

}