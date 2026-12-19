import { prisma } from "../config/database.js";


// ========================================
// GET MEDIA USAGE INFORMATION
// ========================================

export async function getMediaUsage(

    id,

    database = prisma

) {

    const media = await database.media.findFirst({

        where: {

            id,

            deletedAt: null

        },

        select: {

            id: true,

            originalName: true,

            fileName: true,

            isPublic: true,

            _count: true

        }

    });


    if (!media) {

        return null;

    }


    const usage = media._count;


    const totalReferences = Object.values(

        usage

    ).reduce(

        (total, count) => total + count,

        0

    );


    const activeReferences = Object.fromEntries(

        Object.entries(usage).filter(

            ([, count]) => count > 0

        )

    );


    return {

        id: media.id,

        originalName: media.originalName,

        fileName: media.fileName,

        isPublic: media.isPublic,

        totalReferences,

        isInUse: totalReferences > 0,

        canArchive: totalReferences === 0,

        references: activeReferences

    };

}