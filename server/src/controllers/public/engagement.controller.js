
import {

    getPublicClients,

    getPublicIndustries,

    getPublicIndustry,

    getPublicTestimonials

} from "../../services/public/engagement.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";


// ==========================================
// CLIENTELE
// ==========================================

export async function getClients(req, res) {

    const result =
        await getPublicClients(

            req.validated.query

        );


    return sendSuccess(res, {

        data: result.items,

        message:

            "Clientele retrieved successfully.",

        meta: {

            total: result.items.length,

            requestedLanguage:

                result.requestedLanguage,

            contentLanguage:

                result.contentLanguage

        }

    });

}


// ==========================================
// INDUSTRIES
// ==========================================

export async function getIndustries(req, res) {

    const { language } =
        req.validated.query;


    const result =
        await getPublicIndustries(language);


    return sendSuccess(res, {

        data: result.items,

        message:

            "Industries retrieved successfully.",

        meta: {

            total: result.items.length,

            requestedLanguage:

                result.requestedLanguage,

            contentLanguage:

                result.contentLanguage

        }

    });

}


// ==========================================
// INDIVIDUAL INDUSTRY
// ==========================================

export async function getIndustry(req, res) {

    const { slug } =
        req.validated.params;

    const { language } =
        req.validated.query;


    const data =
        await getPublicIndustry(

            slug,

            language

        );


    return sendSuccess(res, {

        data,

        message:

            "Industry information retrieved successfully."

    });

}


// ==========================================
// TESTIMONIALS
// ==========================================

export async function getTestimonials(req, res) {

    const result =
        await getPublicTestimonials(

            req.validated.query

        );


    return sendSuccess(res, {

        data: result.items,

        message:

            "Testimonials retrieved successfully.",

        meta: {

            total: result.items.length,

            requestedLanguage:

                result.requestedLanguage,

            contentLanguage:

                result.contentLanguage

        }

    });

}
