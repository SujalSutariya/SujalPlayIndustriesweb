import { randomUUID } from "node:crypto";


import {

    getSupabaseStorageClient

} from "../config/supabaseStorage.js";


import {

    createSupabaseAuthClient

} from "../config/supabaseAuth.js";


import {

    STORAGE_BUCKETS,

    STORAGE_LIMITS,

    MIME_EXTENSIONS,

    isAllowedImageType,

    isAllowedDocumentType,

    isAllowedMediaFolder

} from "../config/storage.config.js";


// ========================================
// VERIFY GENERATED STORAGE PATH
// ========================================

function isValidStoragePath(storagePath) {

    if (typeof storagePath !== "string") {

        return false;

    }


    const parts = storagePath.split("/");


    if (parts.length !== 2) {

        return false;

    }


    const [folder, fileName] = parts;


    if (!isAllowedMediaFolder(folder)) {

        return false;

    }


    return /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.(jpg|png|webp|pdf)$/i.test(
        fileName
    );

}


// ========================================
// VALIDATE BASIC FILE METADATA
// ========================================

function validateFile(buffer, mimeType) {

    if (

        !Buffer.isBuffer(buffer) ||

        buffer.length === 0

    ) {

        throw new Error(
            "A non-empty file buffer is required."
        );

    }


    if (isAllowedImageType(mimeType)) {

        if (
            buffer.length >
            STORAGE_LIMITS.MAX_IMAGE_SIZE
        ) {

            throw new Error(
                "Image exceeds the maximum file size."
            );

        }


        return "IMAGE";

    }


    if (isAllowedDocumentType(mimeType)) {

        if (
            buffer.length >
            STORAGE_LIMITS.MAX_DOCUMENT_SIZE
        ) {

            throw new Error(
                "Document exceeds the maximum file size."
            );

        }


        return "DOCUMENT";

    }


    throw new Error(
        "Unsupported file type."
    );

}


// ========================================
// UPLOAD PRIVATE DRAFT
// ========================================

export async function uploadDraftFile({

    buffer,

    mimeType,

    folder = "general"

}) {

    const type =
        validateFile(buffer, mimeType);


    if (!isAllowedMediaFolder(folder)) {

        throw new Error(
            "Invalid media folder."
        );

    }


    const extension =
        MIME_EXTENSIONS[mimeType];


    const fileName =
        `${randomUUID()}${extension}`;


    const storagePath =
        `${folder}/${fileName}`;


    const supabase =
        getSupabaseStorageClient();


    const { error } = await supabase.storage

        .from(STORAGE_BUCKETS.DRAFTS)

        .upload(

            storagePath,

            buffer,

            {

                contentType: mimeType,

                cacheControl: "0",

                upsert: false

            }

        );


    if (error) {

        throw new Error(
            "Draft file upload failed."
        );

    }


    return {

        bucket: STORAGE_BUCKETS.DRAFTS,

        storagePath,

        fileName,

        type,

        mimeType,

        sizeBytes: buffer.length,

        isPublic: false

    };

}


// ========================================
// GENERATE PRIVATE PREVIEW URL
// ========================================

export async function getDraftPreviewUrl(
    storagePath
) {

    if (!isValidStoragePath(storagePath)) {

        throw new Error(
            "Invalid storage path."
        );

    }


    const supabase =
        getSupabaseStorageClient();


    const { data, error } =

        await supabase.storage

            .from(STORAGE_BUCKETS.DRAFTS)

            .createSignedUrl(

                storagePath,

                5 * 60

            );


    if (error || !data?.signedUrl) {

        throw new Error(
            "Private media preview could not be created."
        );

    }


    return data.signedUrl;

}


// ========================================
// GET PUBLISHED MEDIA URL
// ========================================

export function getPublicMediaUrl(

    bucket,

    storagePath

) {

    if (

        bucket !== STORAGE_BUCKETS.PUBLIC_IMAGES &&

        bucket !== STORAGE_BUCKETS.PUBLIC_DOCUMENTS

    ) {

        throw new Error(
            "Invalid public storage bucket."
        );

    }


    if (!isValidStoragePath(storagePath)) {

        throw new Error(
            "Invalid storage path."
        );

    }


    const isDocument =
        storagePath.endsWith(".pdf");


    if (

        bucket === STORAGE_BUCKETS.PUBLIC_IMAGES &&
        isDocument

    ) {

        throw new Error(
            "Invalid image storage path."
        );

    }


    if (

        bucket === STORAGE_BUCKETS.PUBLIC_DOCUMENTS &&
        !isDocument

    ) {

        throw new Error(
            "Invalid document storage path."
        );

    }


    const supabase =
        createSupabaseAuthClient();


    const { data } = supabase.storage

        .from(bucket)

        .getPublicUrl(storagePath);


    return data.publicUrl;

}


// ========================================
// REMOVE PRIVATE DRAFT
// ========================================

// Internal cleanup function.
// Do not expose directly as a public endpoint.

export async function removeDraftFile(
    storagePath
) {

    if (!isValidStoragePath(storagePath)) {

        throw new Error(
            "Invalid storage path."
        );

    }


    const supabase =
        getSupabaseStorageClient();


    const { error } = await supabase.storage

        .from(STORAGE_BUCKETS.DRAFTS)

        .remove([storagePath]);


    if (error) {

        throw new Error(
            "Draft file removal failed."
        );

    }


    return true;

}