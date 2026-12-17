
import {

    getPublicDocuments,

    getPublicDocument

} from "../../services/public/document.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";


// ==========================================
// ALL AVAILABLE DOCUMENTS
// ==========================================

export async function getDocuments(req, res) {

    const data =
        await getPublicDocuments();

    return sendSuccess(res, {

        data,

        message:
            "Available documents retrieved successfully."

    });

}


// ==========================================
// INDIVIDUAL DOCUMENT
// ==========================================

export async function getDocument(req, res) {

    const { type } =
        req.validated.params;

    const data =
        await getPublicDocument(type);

    return sendSuccess(res, {

        data,

        message:
            "Document retrieved successfully."

    });

}
