import { prisma } from "../config/database.js";

import {

    getMediaUsage

} from "./mediaUsage.repository.js";


// ========================================
// ARCHIVE UNUSED MEDIA
// ========================================

export async function archiveMediaRecord({

    id,

    admin,

    requestId

}) {

    return prisma.$transaction(

        async (tx) => {

            // 1. Lock the media record during verification.

            const locked = await tx.$queryRaw`

                SELECT id

                FROM public.media

                WHERE id = ${id}::uuid

                AND "deletedAt" IS NULL

                FOR UPDATE

            `;


            if (locked.length === 0) {

                return {

                    success: false,

                    code: "MEDIA_NOT_FOUND"

                };

            }


            // 2. Check all media references.

            const usage = await getMediaUsage(

                id,

                tx

            );


            if (!usage) {

                return {

                    success: false,

                    code: "MEDIA_NOT_FOUND"

                };

            }


            // 3. Reject media currently in use.

            if (usage.isInUse) {

                return {

                    success: false,

                    code: "MEDIA_IN_USE",

                    usage

                };

            }


            // 4. Soft archive the media.

            const archived = await tx.media.update({

                where: {

                    id

                },

                data: {

                    deletedAt: new Date()

                },

                select: {

                    id: true,

                    fileName: true,

                    deletedAt: true,

                    isPublic: true

                }

            });


            // 5. Register administrative activity.

            await tx.auditLog.create({

                data: {

                    actorId: admin.id,

                    actorName: admin.name,

                    actorRole: admin.role,

                    action: "ARCHIVE",

                    outcome: "SUCCESS",

                    entityType: "MEDIA",

                    entityId: archived.id,

                    entityLabel: archived.fileName,

                    description:
                        "Unused media archived successfully.",

                    requestId: requestId ?? null

                }

            });


            return {

                success: true,

                media: archived

            };

        },

        {

            isolationLevel: "Serializable",

            maxWait: 5000,

            timeout: 15000

        }

    );

}