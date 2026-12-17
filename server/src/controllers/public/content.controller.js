
import {

    getPublicHomepage,

    getPublicHomepageSection,

    getPublicAbout,

    getPublicAboutSection

} from "../../services/public/content.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";


// ==========================================
// COMPLETE HOMEPAGE
// ==========================================

export async function getHomepage(req, res) {

    const { language } =
        req.validated.query;


    const data =
        await getPublicHomepage(language);


    return sendSuccess(res, {

        data,

        message:
            "Homepage content retrieved successfully."

    });

}


// ==========================================
// INDIVIDUAL HOMEPAGE SECTION
// ==========================================

export async function getHomepageSection(req, res) {

    const { sectionKey } =
        req.validated.params;

    const { language } =
        req.validated.query;


    const data =
        await getPublicHomepageSection(

            sectionKey,

            language

        );


    return sendSuccess(res, {

        data,

        message:
            "Homepage section retrieved successfully."

    });

}


// ==========================================
// COMPLETE ABOUT US PAGE
// ==========================================

export async function getAbout(req, res) {

    const { language } =
        req.validated.query;


    const data =
        await getPublicAbout(language);


    return sendSuccess(res, {

        data,

        message:
            "About Us content retrieved successfully."

    });

}


// ==========================================
// INDIVIDUAL ABOUT US SECTION
// ==========================================

export async function getAboutSection(req, res) {

    const { sectionKey } =
        req.validated.params;

    const { language } =
        req.validated.query;


    const data =
        await getPublicAboutSection(

            sectionKey,

            language

        );


    return sendSuccess(res, {

        data,

        message:
            "About Us section retrieved successfully."

    });

}
