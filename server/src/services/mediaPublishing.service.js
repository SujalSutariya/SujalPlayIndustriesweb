import { randomUUID } from "node:crypto";

import { prisma } from "../config/database.js";

import {

    getSupabaseStorageClient

} from "../config/supabaseStorage.js";

import {

    STORAGE_BUCKETS,

    MIME_EXTENSIONS,

    isAllowedMediaFolder,

    isAllowedImageType,

    isAllowedDocumentType

} from "../config/storage.config.js";

import {

    getPublicMediaUrl

} from "./storage.service.js";

import {

    getMediaUsage

} from "../repositories/mediaUsage.repository.js";


// ========================================
// MEDIA PUBLISHING ERROR
// ========================================

export class MediaPublishingError extends Error {

    constructor(status, code, message) {

        super(message);

        this.name = "MediaPublishingError";

        this.status = status;

        this.code = code;

    }

}


// ========================================
// GET ACTIVE MEDIA
// ========================================

async function getActiveMedia(id) {

    const media = await prisma.media.findFirst({

        where: {

            id,

            deletedAt: null

        }

    });


    if (!media) {

        throw new MediaPublishingError(

            404,

            "MEDIA_NOT_FOUND",

            "Media record not found."

        );

    }


    return media;

}


// ========================================
// VERIFY PRIVATE DRAFT
// ========================================

function verifyDraft(media) {

    if (

        media.isPublic ||

        media.bucket !== STORAGE_BUCKETS.DRAFTS

    ) {

        throw new MediaPublishingError(

            409,

            "INVALID_MEDIA_DRAFT",

            "Only private drafts can be published."

        );

    }


    const parts = media.storagePath.split("/");


    if (

        parts.length !== 2 ||

        !isAllowedMediaFolder(parts[0]) ||

        parts[1] !== media.fileName ||

        !/^[a-f0-9-]{36}\.(webp|jpg|png|pdf)$/i.test(
            media.fileName
        )

    ) {

        throw new MediaPublishingError(

            400,

            "INVALID_STORAGE_PATH",

            "Invalid media storage location."

        );

    }


    if (

        !Object.hasOwn(
            MIME_EXTENSIONS,
            media.mimeType
        ) ||

        !media.fileName.endsWith(
            MIME_EXTENSIONS[media.mimeType]
        )

    ) {

        throw new MediaPublishingError(

            400,

            "INVALID_MEDIA_FORMAT",

            "Media format could not be verified."

        );

    }

}


// ========================================
// DETERMINE PUBLIC BUCKET
// ========================================

function getPublicBucket(media) {

    if (

        media.type === "IMAGE" &&

        isAllowedImageType(media.mimeType)

    ) {

        return STORAGE_BUCKETS.PUBLIC_IMAGES;

    }


    if (

        media.type === "DOCUMENT" &&

        isAllowedDocumentType(media.mimeType)

    ) {

        return STORAGE_BUCKETS.PUBLIC_DOCUMENTS;

    }


    throw new MediaPublishingError(

        400,

        "UNSUPPORTED_MEDIA_TYPE",

        "Unsupported publication format."

    );

}


// ========================================
// COPY DRAFT TO PUBLIC STORAGE
// ========================================

async function copyDraftToPublic(media) {

    verifyDraft(media);


    const publicBucket =
        getPublicBucket(media);


    const folder =
        media.storagePath.split("/")[0];


    const extension =
        MIME_EXTENSIONS[media.mimeType];


    const fileName =
        `${randomUUID()}${extension}`;


    const storagePath =
        `${folder}/${fileName}`;


    const supabase =
        getSupabaseStorageClient();


    const { error } = await supabase.storage

        .from(STORAGE_BUCKETS.DRAFTS)

        .copy(

            media.storagePath,

            storagePath,

            {

                destinationBucket: publicBucket

            }

        );


    if (error) {

        throw new MediaPublishingError(

            503,

            "MEDIA_COPY_FAILED",

            "Unable to publish media to storage."

        );

    }


    return {

        bucket: publicBucket,

        fileName,

        storagePath

    };

}


// ========================================
// INTERNAL STORAGE CLEANUP
// ========================================

async function removeStorageObject(

    bucket,

    storagePath

) {

    try {

        if (

            !Object.values(STORAGE_BUCKETS)
                .includes(bucket)

        ) {

            return false;

        }


        const existing = await prisma.media.findFirst({

            where: {

                bucket,

                storagePath,

                deletedAt: null

            },

            select: {

                id: true

            }

        });


        if (existing) {

            return false;

        }


        const supabase =
            getSupabaseStorageClient();


        const { error } = await supabase.storage

            .from(bucket)

            .remove([storagePath]);


        return !error;

    } catch {

        return false;

    }

}


// ========================================
// HANDLE FAILED PUBLICATION
// ========================================

async function handlePublicationFailure(

    copied,

    error

) {

    // Only remove the newly copied object when
    // rollback is known, not on uncertain commits.

    if (

        error instanceof MediaPublishingError ||

        error?.code === "P2034"

    ) {

        const removed = await removeStorageObject(

            copied.bucket,

            copied.storagePath

        );


        if (!removed) {

            console.error(

                "[MEDIA] Publication cleanup required.",

                copied.storagePath

            );

        }

    } else {

        console.error(

            "[MEDIA] Publication reconciliation required.",

            copied.storagePath

        );

    }


    if (error?.code === "P2034") {

        throw new MediaPublishingError(

            409,

            "MEDIA_CONFLICT",

            "Media was modified concurrently. Please retry."

        );

    }


    throw error;

}


// ========================================
// PUBLISH MEDIA
// ========================================

export async function publishMedia({

    id,

    admin,

    requestId

}) {

    const draft = await getActiveMedia(id);


    const copied = await copyDraftToPublic(draft);


    let published;


    try {

        published = await prisma.$transaction(

            async (tx) => {

                const updated = await tx.media.updateMany({

                    where: {

                        id,

                        deletedAt: null,

                        isPublic: false,

                        bucket: draft.bucket,

                        storagePath: draft.storagePath,

                        updatedAt: draft.updatedAt

                    },


                    data: {

                        bucket: copied.bucket,

                        storagePath: copied.storagePath,

                        fileName: copied.fileName,

                        isPublic: true

                    }

                });


                if (updated.count !== 1) {

                    throw new MediaPublishingError(

                        409,

                        "MEDIA_CONFLICT",

                        "Media was changed during publishing."

                    );

                }


                await tx.auditLog.create({

                    data: {

                        actorId: admin.id,

                        actorName: admin.name,

                        actorRole: admin.role,

                        action: "PUBLISH",

                        outcome: "SUCCESS",

                        entityType: "MEDIA",

                        entityId: id,

                        entityLabel: copied.fileName,

                        description:
                            "Media published successfully.",

                        requestId: requestId ?? null

                    }

                });


                return {

                    id,

                    fileName: copied.fileName,

                    bucket: copied.bucket,

                    storagePath: copied.storagePath,

                    isPublic: true

                };

            },

            {

                isolationLevel: "Serializable"

            }

        );

    } catch (error) {

        return handlePublicationFailure(

            copied,

            error

        );

    }


    const cleaned = await removeStorageObject(

        draft.bucket,

        draft.storagePath

    );


    return {

        ...published,

        publicUrl: getPublicMediaUrl(

            published.bucket,

            published.storagePath

        ),

        cleanupPending: !cleaned

    };

}


// ========================================
// REPLACE PUBLISHED MEDIA
// ========================================

export async function replacePublishedMedia({

    id,

    replacementId,

    admin,

    requestId

}) {

    if (id === replacementId) {

        throw new MediaPublishingError(

            400,

            "INVALID_REPLACEMENT",

            "Select a different replacement file."

        );

    }


    const original = await getActiveMedia(id);

    const replacement = await getActiveMedia(
        replacementId
    );


    if (

        !original.isPublic ||

        original.bucket !== getPublicBucket(original)

    ) {

        throw new MediaPublishingError(

            409,

            "MEDIA_NOT_PUBLISHED",

            "Only published media can be replaced."

        );

    }


    verifyDraft(replacement);


    if (original.type !== replacement.type) {

        throw new MediaPublishingError(

            400,

            "MEDIA_TYPE_MISMATCH",

            "Replacement media must have the same type."

        );

    }


    const copied = await copyDraftToPublic(
        replacement
    );


    try {

        await prisma.$transaction(

            async (tx) => {

                // Lock both records in consistent order.

                const locked = await tx.$queryRaw`

                    SELECT id

                    FROM public.media

                    WHERE id IN (

                        ${id}::uuid,

                        ${replacementId}::uuid

                    )

                    AND "deletedAt" IS NULL

                    ORDER BY id

                    FOR UPDATE

                `;


                if (locked.length !== 2) {

                    throw new MediaPublishingError(

                        409,

                        "MEDIA_CONFLICT",

                        "Media records are no longer available."

                    );

                }


                const usage = await getMediaUsage(

                    replacementId,

                    tx

                );


                if (!usage || usage.isInUse) {

                    throw new MediaPublishingError(

                        409,

                        "REPLACEMENT_IN_USE",

                        "Replacement draft is already being used."

                    );

                }


                const updated = await tx.media.updateMany({

                    where: {

                        id,

                        isPublic: true,

                        deletedAt: null,

                        storagePath: original.storagePath,

                        updatedAt: original.updatedAt

                    },


                    data: {

                        originalName:
                            replacement.originalName,

                        fileName: copied.fileName,

                        bucket: copied.bucket,

                        storagePath: copied.storagePath,

                        mimeType: replacement.mimeType,

                        sizeBytes: replacement.sizeBytes,

                        width: replacement.width,

                        height: replacement.height,

                        uploadedById: admin.id

                    }

                });


                if (updated.count !== 1) {

                    throw new MediaPublishingError(

                        409,

                        "MEDIA_CONFLICT",

                        "Original media was changed."

                    );

                }


                // Archive the replacement draft record.

                const archived = await tx.media.updateMany({

                    where: {

                        id: replacementId,

                        deletedAt: null,

                        isPublic: false,

                        storagePath: replacement.storagePath,

                        updatedAt: replacement.updatedAt

                    },

                    data: {

                        deletedAt: new Date()

                    }

                });


                if (archived.count !== 1) {

                    throw new MediaPublishingError(

                        409,

                        "MEDIA_CONFLICT",

                        "Replacement draft was changed."

                    );

                }


                await tx.auditLog.create({

                    data: {

                        actorId: admin.id,

                        actorName: admin.name,

                        actorRole: admin.role,

                        action: "REPLACE",

                        outcome: "SUCCESS",

                        entityType: "MEDIA",

                        entityId: id,

                        entityLabel: copied.fileName,

                        description:
                            "Published media replaced.",

                        metadata: {

                            previousBucket:
                                original.bucket,

                            previousStoragePath:
                                original.storagePath,

                            replacementId

                        },

                        requestId: requestId ?? null

                    }

                });

            },

            {

                isolationLevel: "Serializable",

                maxWait: 5000,

                timeout: 15000

            }

        );

    } catch (error) {

        return handlePublicationFailure(

            copied,

            error

        );

    }


    // Remove the previous public object and
    // temporary draft after database commit.

    const [oldRemoved, draftRemoved] = await Promise.all([

        removeStorageObject(

            original.bucket,

            original.storagePath

        ),


        removeStorageObject(

            replacement.bucket,

            replacement.storagePath

        )

    ]);


    return {

        id,

        fileName: copied.fileName,

        bucket: copied.bucket,

        storagePath: copied.storagePath,

        isPublic: true,

        publicUrl: getPublicMediaUrl(

            copied.bucket,

            copied.storagePath

        ),

        cleanupPending:

            !oldRemoved || !draftRemoved

    };

}