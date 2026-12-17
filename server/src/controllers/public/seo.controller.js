
import {

    getPublicSeoPages,

    getPublicSeoPage

} from "../../services/public/seo.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";


// ==========================================
// ALL SEO PAGES
// ==========================================

export async function getSeoPages(req, res) {

    const data =
        await getPublicSeoPages();

    return sendSuccess(res, {

        data,

        message:
            "Website SEO information retrieved successfully."

    });

}


// ==========================================
// INDIVIDUAL PAGE SEO
// ==========================================

export async function getSeoPage(req, res) {

    const { pageKey } =
        req.validated.params;

    const data =
        await getPublicSeoPage(pageKey);

    return sendSuccess(res, {

        data,

        message:
            "Page SEO information retrieved successfully."

    });

}
