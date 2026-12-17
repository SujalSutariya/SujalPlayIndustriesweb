
import {

    getPublicGallery,

    getGalleryCategories

} from "../../services/public/gallery.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";


// ==========================================
// PUBLIC GALLERY
// ==========================================

export async function getGallery(req, res) {

    const result =
        await getPublicGallery(

            req.validated.query

        );

    return sendSuccess(res, {

        data: result.data,

        meta: result.meta,

        message:
            "Gallery media retrieved successfully."

    });

}


// ==========================================
// GALLERY CATEGORIES
// ==========================================

export async function getCategories(req, res) {

    const data =
        await getGalleryCategories();

    return sendSuccess(res, {

        data,

        meta: {
            total: data.length
        },

        message:
            "Gallery categories retrieved successfully."

    });

}
