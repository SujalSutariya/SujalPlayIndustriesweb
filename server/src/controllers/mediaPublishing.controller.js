import { z } from "zod";


import {

    mediaIdSchema

} from "../validators/media.validator.js";


import {

    publishMedia,

    replacePublishedMedia,

    MediaPublishingError

} from "../services/mediaPublishing.service.js";


const replacementSchema = z.object({

    replacementId: z.string().uuid()

}).strict();


const publishSchema = z.object({}).strict();


// ========================================
// COMMON ERROR HANDLER
// ========================================

function handleMediaError(

    error,

    req,

    res,

    next

) {

    if (error instanceof MediaPublishingError) {

        return res.status(error.status).json({

            success: false,

            code: error.code,

            message: error.message,

            requestId:

                req.requestId ||

                res.getHeader("X-Request-ID")

        });

    }


    return next(error);

}


// ========================================
// PUBLISH MEDIA
// ========================================

export async function publishMediaController(

    req,

    res,

    next

) {

    try {

        const id =
            mediaIdSchema.safeParse(req.params);


        const body =
            publishSchema.safeParse(req.body);


        if (!id.success || !body.success) {

            return res.status(400).json({

                success: false,

                code: "INVALID_PUBLICATION",

                message:
                    "Invalid media publication request."

            });

        }


        const media = await publishMedia({

            id: id.data.id,

            admin: req.admin,

            requestId:

                req.requestId ||

                res.getHeader("X-Request-ID")

        });


        return res.status(200).json({

            success: true,

            message:
                "Media published successfully.",

            data: { media },

            requestId: req.requestId

        });


    } catch (error) {

        return handleMediaError(

            error,

            req,

            res,

            next

        );

    }

}


// ========================================
// REPLACE MEDIA
// ========================================

export async function replaceMediaController(

    req,

    res,

    next

) {

    try {

        const id =
            mediaIdSchema.safeParse(req.params);


        const body =
            replacementSchema.safeParse(req.body);


        if (!id.success || !body.success) {

            return res.status(400).json({

                success: false,

                code: "INVALID_REPLACEMENT",

                message:
                    "Invalid media replacement request."

            });

        }


        const media = await replacePublishedMedia({

            id: id.data.id,

            replacementId: body.data.replacementId,

            admin: req.admin,

            requestId:

                req.requestId ||

                res.getHeader("X-Request-ID")

        });


        return res.status(200).json({

            success: true,

            message:
                "Media replaced successfully.",

            data: { media },

            requestId: req.requestId

        });


    } catch (error) {

        return handleMediaError(

            error,

            req,

            res,

            next

        );

    }

}