import sharp from "sharp";

import {

    IMAGE_PROCESSING,

    getImagePreset

} from "../config/imageProcessing.config.js";


import {

    STORAGE_LIMITS,

    isAllowedImageType

} from "../config/storage.config.js";


// ========================================
// SUPPORTED IMAGE FORMATS
// ========================================

const FORMAT_MIME_TYPES = Object.freeze({

    jpeg: "image/jpeg",

    png: "image/png",

    webp: "image/webp"

});


// ========================================
// PROCESS AND OPTIMIZE IMAGE
// ========================================

export async function processImage({

    buffer,

    mimeType,

    folder = "general"

}) {

    // 1. Validate buffer.

    if (

        !Buffer.isBuffer(buffer) ||

        buffer.length === 0

    ) {

        throw new Error(
            "A valid image buffer is required."
        );

    }


    // 2. Validate file size.

    if (

        buffer.length >
        STORAGE_LIMITS.MAX_IMAGE_SIZE

    ) {

        throw new Error(
            "Image exceeds the 5 MB size limit."
        );

    }


    // 3. Validate declared MIME type.

    if (!isAllowedImageType(mimeType)) {

        throw new Error(
            "Unsupported image type."
        );

    }


    // 4. Select processing configuration.

    const preset = getImagePreset(folder);


    const sharpOptions = {

        limitInputPixels:
            IMAGE_PROCESSING.MAX_INPUT_PIXELS,

        failOn: "warning",

        animated: false

    };


    let metadata;


    // 5. Inspect actual image.

    try {

        metadata = await sharp(

            buffer,

            sharpOptions

        ).metadata();

    } catch {

        throw new Error(
            "Invalid, oversized or corrupted image."
        );

    }


    // 6. Validate detected image format.

    if (

        !Object.hasOwn(
            FORMAT_MIME_TYPES,
            metadata.format
        )

    ) {

        throw new Error(
            "Unsupported image format."
        );

    }


    if (

        FORMAT_MIME_TYPES[metadata.format]
        !== mimeType

    ) {

        throw new Error(
            "Actual image format does not match the declared type."
        );

    }


    // 7. Reject multi-page images.

    if ((metadata.pages ?? 1) > 1) {

        throw new Error(
            "Animated or multi-page images are not supported."
        );

    }


    // 8. Verify image dimensions.

    if (

        !metadata.width ||

        !metadata.height ||

        metadata.width >
            IMAGE_PROCESSING.MAX_INPUT_DIMENSION ||

        metadata.height >
            IMAGE_PROCESSING.MAX_INPUT_DIMENSION ||

        metadata.width * metadata.height >
            IMAGE_PROCESSING.MAX_INPUT_PIXELS

    ) {

        throw new Error(
            "Image resolution exceeds the allowed limit."
        );

    }


    let optimized;


    // 9. Optimize image.

    try {

        optimized = await sharp(

            buffer,

            sharpOptions

        )

            .rotate()

            .resize({

                width: preset.width,

                height: preset.height,

                fit: "inside",

                withoutEnlargement: true

            })

            .webp({

                quality:

                    preset.quality ??

                    IMAGE_PROCESSING.DEFAULT_QUALITY,

                lossless:

                    preset.lossless ?? false,

                effort: 4

            })

            .toBuffer({

                resolveWithObject: true

            });

    } catch {

        throw new Error(
            "Image optimization failed."
        );

    }


    // 10. Verify optimized output size.

    if (

        optimized.data.length >
        STORAGE_LIMITS.MAX_IMAGE_SIZE

    ) {

        throw new Error(
            "Optimized image exceeds the allowed file size."
        );

    }


    // 11. Return optimized image and metadata.

    return {

        buffer: optimized.data,

        type: "IMAGE",

        mimeType: "image/webp",

        extension: ".webp",

        width: optimized.info.width,

        height: optimized.info.height,

        originalSizeBytes: buffer.length,

        sizeBytes: optimized.data.length,

        hasAlpha: metadata.hasAlpha ?? false,

        compressionPercentage: Number(

            (

                (1 - optimized.data.length / buffer.length)

                * 100

            ).toFixed(2)

        )

    };

}