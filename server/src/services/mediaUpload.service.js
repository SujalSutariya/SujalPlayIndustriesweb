import {

    processMediaFile

} from "./mediaProcessing.service.js";


import {

    uploadDraftFile,

    getDraftPreviewUrl,

    removeDraftFile

} from "./storage.service.js";


// ========================================
// MEDIA UPLOAD ERROR
// ========================================

export class MediaUploadError extends Error {

    constructor(status, code, message) {

        super(message);

        this.name = "MediaUploadError";

        this.status = status;

        this.code = code;

    }

}


// ========================================
// PROCESS AND UPLOAD PRIVATE MEDIA
// ========================================

export async function uploadAdminMedia({

    file,

    folder

}) {

    let processed;

    let uploadedFile;


    // 1. Validate and optimize uploaded file.

    try {

        processed = await processMediaFile({

            buffer: file.buffer,

            originalName: file.originalname,

            mimeType: file.mimetype,

            folder

        });

    } catch {

        throw new MediaUploadError(

            400,

            "MEDIA_VALIDATION_FAILED",

            "The uploaded file is invalid, corrupted, oversized or unsupported."

        );

    }


    // 2. Upload optimized file to private storage.

    try {

        uploadedFile = await uploadDraftFile({

            buffer: processed.buffer,

            mimeType: processed.mimeType,

            folder

        });

    } catch {

        throw new MediaUploadError(

            503,

            "STORAGE_UPLOAD_FAILED",

            "Media storage is temporarily unavailable."

        );

    }


    // 3. Generate temporary preview URL.

    try {

        const previewUrl =

            await getDraftPreviewUrl(

                uploadedFile.storagePath

            );


        // 4. Return processed file information.

        return {

            originalName: processed.originalName,

            fileName: uploadedFile.fileName,

            bucket: uploadedFile.bucket,

            storagePath: uploadedFile.storagePath,

            type: processed.type,

            mimeType: processed.mimeType,

            sizeBytes: uploadedFile.sizeBytes,

            originalSizeBytes: file.size,

            width: processed.width ?? null,

            height: processed.height ?? null,

            pageCount: processed.pageCount ?? null,

            compressionPercentage:

                processed.compressionPercentage ?? null,

            isPublic: false,

            previewUrl,

            previewExpiresInSeconds: 300

        };


    } catch {

        // Remove the uploaded object when preview
        // generation fails.

        try {

            await removeDraftFile(

                uploadedFile.storagePath

            );

        } catch {

            console.error(

                "[MEDIA] Draft cleanup could not be completed."

            );

        }


        throw new MediaUploadError(

            503,

            "MEDIA_PREVIEW_FAILED",

            "Unable to generate media preview."

        );

    }

}