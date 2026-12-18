import { prisma } from "../config/database.js";


// ========================================
// CREATE AUDIT RECORD
// ========================================

export async function createAuditLog(data) {

    return prisma.auditLog.create({

        data: {

            actorId: data.actorId ?? null,

            actorName: data.actorName ?? null,

            actorRole: data.actorRole ?? null,

            action: data.action,

            outcome: data.outcome,

            entityType: data.entityType ?? null,

            entityId: data.entityId ?? null,

            entityLabel: data.entityLabel ?? null,

            description: data.description ?? null,

            requestId: data.requestId ?? null

        },

        select: {

            id: true,

            createdAt: true

        }

    });

}


// ========================================
// GET AUDIT RECORDS
// ========================================

export async function listAuditLogs({

    page = 1,

    limit = 20

} = {}) {

    const skip = (page - 1) * limit;


    const records = await prisma.auditLog.findMany({

        skip,

        take: limit + 1,


        orderBy: [

            {
                createdAt: "desc"
            },

            {
                id: "desc"
            }

        ],


        select: {

            id: true,

            actorId: true,

            actorName: true,

            actorRole: true,

            action: true,

            outcome: true,

            entityType: true,

            entityId: true,

            entityLabel: true,

            description: true,

            requestId: true,

            createdAt: true

        }

    });


    return {

        records: records.slice(0, limit),

        pagination: {

            page,

            limit,

            hasNextPage: records.length > limit

        }

    };

}