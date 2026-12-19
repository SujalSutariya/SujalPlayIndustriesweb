import {

    processImage

} from "./imageProcessing.service.js";


import {

    processDocument

} from "./documentProcessing.service.js";


import {

    isAllowedImageType,

    isAllowedDocumentType,

    isAllowedMediaFolder,

    STORAGE_LIMITS

} from "../config/storage.config.js";


// ========================================
// VALIDATE ORIGINAL FILE NAME
// ========================================

function validateOriginalName(originalName) {

    if (

        typeof originalName !== "string" ||

        !originalName.trim() ||

        originalName.length >
            STORAGE_LIMITS.MAX_FILE_NAME_LENGTH ||

        /[\/\\\u0000-\u001F\u007F]/.test(
            originalName
        )

    ) {

        throw new Error(
            "Invalid original filename."
        );

    }


    return originalName.trim();

}


// ========================================
// PROCESS MEDIA FILE
// ========================================

export async function processMediaFile({

    buffer,

    originalName,

    mimeType,

    folder = "general"

}) {

    const safeOriginalName =
        validateOriginalName(originalName);


    if (!isAllowedMediaFolder(folder)) {

        throw new Error(
            "Invalid media folder."
        );

    }


    // IMAGE PROCESSING

    if (isAllowedImageType(mimeType)) {

        const image = await processImage({

            buffer,

            mimeType,

            folder

        });


        return {

            ...image,

            originalName: safeOriginalName,

            folder

        };

    }


    // DOCUMENT PROCESSING

    if (isAllowedDocumentType(mimeType)) {

        if (

            folder !== "documents" &&

            folder !== "catalogues" &&

            folder !== "general"

        ) {

            throw new Error(
                "Documents are not permitted in this folder."
            );

        }


        const document =
            await processDocument({

                buffer,

                mimeType

            });


        return {

            ...document,

            originalName: safeOriginalName,

            folder

        };

    }


    throw new Error(
        "Unsupported media file type."
    );

}   