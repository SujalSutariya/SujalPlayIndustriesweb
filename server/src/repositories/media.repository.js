import { prisma } from "../config/database.js";


// ========================================
// MEDIA FIELD SELECTION
// ========================================

const MEDIA_SELECT = {

    id: true,

    originalName: true,

    fileName: true,

    bucket: true,

    storagePath: true,

    type: true,

    mimeType: true,

    sizeBytes: true,

    width: true,

    height: true,

    title: true,

    altText: true,

    isPublic: true,

    uploadedById: true,

    createdAt: true,

    updatedAt: true,

    uploadedBy: {

        select: {

            id: true,

            name: true

        }

    }

};


// ========================================
// CONVERT BIGINT FOR JSON RESPONSE
// ========================================

function serializeMedia(media) {

    if (!media) {

        return null;

    }

    return {

        ...media,

        sizeBytes: media.sizeBytes.toString()

    };

}


// ========================================
// CREATE MEDIA RECORD WITH AUDIT LOG
// ========================================

export async function createMediaRecord({

    media,

    admin,

    requestId

}) {

    const record = await prisma.$transaction(

        async (tx) => {

            const created = await tx.media.create({

                data: {

                    originalName: media.originalName,

                    fileName: media.fileName,

                    bucket: media.bucket,

                    storagePath: media.storagePath,

                    type: media.type,

                    mimeType: media.mimeType,

                    sizeBytes: BigInt(media.sizeBytes),

                    width: media.width ?? null,

                    height: media.height ?? null,

                    title: null,

                    altText: null,

                    isPublic: false,

                    uploadedById: admin.id

                },

                select: MEDIA_SELECT

            });


            await tx.auditLog.create({

                data: {

                    actorId: admin.id,

                    actorName: admin.name,

                    actorRole: admin.role,

                    action: "UPLOAD",

                    outcome: "SUCCESS",

                    entityType: "MEDIA",

                    entityId: created.id,

                    entityLabel: created.fileName,

                    description:
                        "Media uploaded successfully.",

                    requestId: requestId ?? null

                }

            });


            return created;

        }

    );


    return serializeMedia(record);

}


// ========================================
// RETRIEVE MEDIA LIBRARY
// ========================================

export async function listMediaRecords({

    page = 1,

    limit = 24,

    type,

    search,

    visibility

}) {

    const where = {

        deletedAt: null

    };


    if (type) {

        where.type = type;

    }


    if (visibility === "public") {

        where.isPublic = true;

    }


    if (visibility === "private") {

        where.isPublic = false;

    }


    if (search) {

        where.OR = [

            {

                originalName: {

                    contains: search,

                    mode: "insensitive"

                }

            },

            {

                title: {

                    contains: search,

                    mode: "insensitive"

                }

            },

            {

                altText: {

                    contains: search,

                    mode: "insensitive"

                }

            }

        ];

    }


    const [records, total] = await prisma.$transaction([

        prisma.media.findMany({

            where,

            select: MEDIA_SELECT,

            skip: (page - 1) * limit,

            take: limit,

            orderBy: [

                {
                    createdAt: "desc"
                },

                {
                    id: "desc"
                }

            ]

        }),


        prisma.media.count({

            where

        })

    ]);


    return {

        records: records.map(serializeMedia),

        pagination: {

            page,

            limit,

            total,

            totalPages: Math.ceil(total / limit),

            hasNextPage: page * limit < total

        }

    };

}


// ========================================
// RETRIEVE SINGLE MEDIA RECORD
// ========================================

export async function findMediaById(id) {

    const media = await prisma.media.findFirst({

        where: {

            id,

            deletedAt: null

        },

        select: MEDIA_SELECT

    });


    return serializeMedia(media);

}


// ========================================
// UPDATE MEDIA METADATA
// ========================================

export async function updateMediaMetadata({

    id,

    data,

    admin,

    requestId

}) {

    const result = await prisma.$transaction(

        async (tx) => {

            const updated = await tx.media.updateMany({

                where: {

                    id,

                    deletedAt: null

                },


                data: {

                    ...(data.title !== undefined

                        ? { title: data.title }

                        : {}),


                    ...(data.altText !== undefined

                        ? { altText: data.altText }

                        : {})

                }

            });


            if (updated.count !== 1) {

                return null;

            }


            const media = await tx.media.findUnique({

                where: { id },

                select: MEDIA_SELECT

            });


            await tx.auditLog.create({

                data: {

                    actorId: admin.id,

                    actorName: admin.name,

                    actorRole: admin.role,

                    action: "UPDATE",

                    outcome: "SUCCESS",

                    entityType: "MEDIA",

                    entityId: id,

                    entityLabel: media.fileName,

                    description:
                        "Media metadata updated.",

                    requestId: requestId ?? null

                }

            });


            return media;

        }

    );


    return serializeMedia(result);

}