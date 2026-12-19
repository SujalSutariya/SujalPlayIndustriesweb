import {

    mediaUploadSchema

} from "../validators/mediaUpload.validator.js";


import {

    uploadAdminMedia,

    MediaUploadError

} from "../services/mediaUpload.service.js";


import {

    STORAGE_LIMITS,

    isAllowedImageType

} from "../config/storage.config.js";


// ========================================
// UPLOAD ADMIN MEDIA
// ========================================

export async function uploadAdminMediaController(

    req,

    res,

    next

) {

    const requestId =

        req.requestId ||

        res.getHeader("X-Request-ID");


    try {

        // 1. Validate media folder.

        const validated =

            mediaUploadSchema.safeParse(req.body);


        if (!validated.success) {

            return res.status(400).json({

                success: false,

                message: "A valid media folder is required.",

                code: "INVALID_MEDIA_FOLDER",

                requestId

            });

        }


        // 2. Validate uploaded file.

        if (!req.file) {

            return res.status(400).json({

                success: false,

                message: "Please select a media file.",

                code: "FILE_REQUIRED",

                requestId

            });

        }


        // 3. Apply image-specific size restriction.

        if (

            isAllowedImageType(req.file.mimetype) &&

            req.file.size > STORAGE_LIMITS.MAX_IMAGE_SIZE

        ) {

            return res.status(413).json({

                success: false,

                message: "Image must not exceed 5 MB.",

                code: "IMAGE_TOO_LARGE",

                requestId

            });

        }


        // 4. Process and upload media.

        const media = await uploadAdminMedia({

            file: req.file,

            folder: validated.data.folder

        });


        // 5. Prevent caching of signed preview URLs.

        res.setHeader(

            "Cache-Control",

            "no-store"

        );


        // 6. Return uploaded media details.

        return res.status(201).json({

            success: true,

            message: "Media uploaded successfully.",

            data: {

                media

            },

            requestId

        });


    } catch (error) {

        if (error instanceof MediaUploadError) {

            return res.status(error.status).json({

                success: false,

                message: error.message,

                code: error.code,

                requestId

            });

        }


        return next(error);

    }

}