
import {

    getCompanyInformation,

    getCompanyContact,

    getCompanyBranding,

    getCompanySocial

} from "../../services/public/company.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";


// ==========================================
// COMPANY INFORMATION
// ==========================================

export async function getCompany(req, res) {

    const data =
        await getCompanyInformation();

    return sendSuccess(res, {

        data,

        message:
            "Company information retrieved successfully."

    });

}


// ==========================================
// CONTACT INFORMATION
// ==========================================

export async function getContact(req, res) {

    const data =
        await getCompanyContact();

    return sendSuccess(res, {

        data,

        message:
            "Company contact information retrieved successfully."

    });

}


// ==========================================
// BRANDING INFORMATION
// ==========================================

export async function getBranding(req, res) {

    const data =
        await getCompanyBranding();

    return sendSuccess(res, {

        data,

        message:
            "Company branding retrieved successfully."

    });

}


// ==========================================
// SOCIAL MEDIA
// ==========================================

export async function getSocial(req, res) {

    const data =
        await getCompanySocial();

    return sendSuccess(res, {

        data,

        message:
            "Social media information retrieved successfully."

    });

}
