
import { prisma } from "../../config/database.js";

import { ApiError } from "../../utils/ApiError.js";

import {

    publicMediaSelect,

    serializePublicMedia

} from "../../utils/publicMedia.js";


// ==========================================
// DOCUMENT TYPE MAPPING
// ==========================================

const documentTypeMap = Object.freeze({

    "product-catalogue":
        "PRODUCT_CATALOGUE",

    "company-profile":
        "COMPANY_PROFILE"

});


// ==========================================
// PUBLIC DOCUMENT FILTER
// ==========================================

const publicDocumentWhere = {

    status: "PUBLISHED",

    isDownloadable: true,

    media: {

        is: {

            isPublic: true,

            deletedAt: null,

            type: "DOCUMENT",

            mimeType: "application/pdf"

        }

    }

};


// ==========================================
// PUBLIC DOCUMENT FIELDS
// ==========================================

const publicDocumentSelect = {

    id: true,

    type: true,

    title: true,

    description: true,

    downloadName: true,

    publishedAt: true,

    media: {

        select: publicMediaSelect

    }

};


// ==========================================
// FORMAT DOCUMENT RESPONSE
// ==========================================

function formatDocument(document) {

    const media =
        serializePublicMedia(document.media);

    if (!media) {
        return null;
    }

    const slug =
        Object.keys(documentTypeMap).find(

            key =>
                documentTypeMap[key]
                === document.type

        );

    return {

        id: document.id,

        type: slug,

        title: document.title,

        description:
            document.description,

        downloadName:
            document.downloadName,

        downloadUrl:
            media.url,

        publishedAt:
            document.publishedAt,

        media

    };

}


// ==========================================
// RETRIEVE AVAILABLE DOCUMENTS
// ==========================================

export async function getPublicDocuments() {

    const documents =
        await prisma.document.findMany({

            where: publicDocumentWhere,

            select: publicDocumentSelect,

            orderBy: {
                type: "asc"
            }

        });

    return documents

        .map(formatDocument)

        .filter(Boolean);

}


// ==========================================
// RETRIEVE INDIVIDUAL DOCUMENT
// ==========================================

export async function getPublicDocument(type) {

    const databaseType =
        documentTypeMap[type];

    if (!databaseType) {

        throw ApiError.notFound(
            "Document not found."
        );

    }

    const document =
        await prisma.document.findFirst({

            where: {

                ...publicDocumentWhere,

                type: databaseType

            },

            select: publicDocumentSelect

        });

    if (!document) {

        throw ApiError.notFound(
            "The requested document is not available."
        );

    }

    const formatted =
        formatDocument(document);

    if (!formatted) {

        throw ApiError.notFound(
            "The requested document is not available."
        );

    }

    return formatted;

}
