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


import {

    createMediaRecord

} from "../repositories/media.repository.js";


// ========================================
// UPLOAD AND REGISTER MEDIA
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

        // 1. Validate submitted folder.

        const validated =

            mediaUploadSchema.safeParse(req.body);


        if (!validated.success) {

            return res.status(400).json({

                success: false,

                code: "INVALID_MEDIA_FOLDER",

                message:
                    "A valid media folder is required.",

                requestId

            });

        }


        // 2. Validate uploaded file.

        if (!req.file) {

            return res.status(400).json({

                success: false,

                code: "FILE_REQUIRED",

                message:
                    "Please select a media file.",

                requestId

            });

        }


        // 3. Validate image size.

        if (

            isAllowedImageType(req.file.mimetype) &&

            req.file.size >
                STORAGE_LIMITS.MAX_IMAGE_SIZE

        ) {

            return res.status(413).json({

                success: false,

                code: "IMAGE_TOO_LARGE",

                message:
                    "Image must not exceed 5 MB.",

                requestId

            });

        }


        // 4. Process and upload the private draft.

        const uploaded = await uploadAdminMedia({

            file: req.file,

            folder: validated.data.folder

        });


        // 5. Register media and audit record.

        let media;


        try {

            media = await createMediaRecord({

                media: uploaded,

                admin: req.admin,

                requestId

            });

        } catch (error) {

            // The database transaction may have committed
            // before the connection failed. Preserve the
            // private object for later reconciliation.

            console.error(

                "[MEDIA] Database registration failed.",

                {

                    requestId,

                    storagePath: uploaded.storagePath,

                    errorCode:
                        error?.code ?? "UNKNOWN"

                }

            );


            return res.status(503).json({

                success: false,

                code: "MEDIA_REGISTRATION_FAILED",

                message:
                    "Media registration could not be confirmed.",

                requestId

            });

        }


        // 6. Return the registered media.

        res.setHeader(
            "Cache-Control",
            "no-store"
        );


        return res.status(201).json({

            success: true,

            message:
                "Media uploaded and registered successfully.",

            data: {

                media: {

                    ...media,

                    previewUrl: uploaded.previewUrl,

                    previewExpiresInSeconds:
                        uploaded.previewExpiresInSeconds,

                    originalSizeBytes:
                        uploaded.originalSizeBytes,

                    compressionPercentage:
                        uploaded.compressionPercentage,

                    pageCount: uploaded.pageCount

                }

            },

            requestId

        });


    } catch (error) {

        if (error instanceof MediaUploadError) {

            return res.status(error.status).json({

                success: false,

                code: error.code,

                message: error.message,

                requestId

            });

        }


        return next(error);

    }

}