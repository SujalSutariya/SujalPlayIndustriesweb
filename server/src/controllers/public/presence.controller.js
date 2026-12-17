
import {

    getIndiaPresence,

    getPresenceLocations,

    getPresenceStatistics

} from "../../services/public/presence.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";


// ==========================================
// COMPLETE INDIA PRESENCE
// ==========================================

export async function getPresence(req, res) {

    const { language } =
        req.validated.query;


    const data =
        await getIndiaPresence(language);


    return sendSuccess(res, {

        data,

        message:

            "India presence retrieved successfully."

    });

}


// ==========================================
// INSTALLATION LOCATIONS
// ==========================================

export async function getLocations(req, res) {

    const { language } =
        req.validated.query;


    const data =
        await getPresenceLocations(language);


    return sendSuccess(res, {

        data,

        meta: {

            total: data.length

        },

        message:

            "Installation locations retrieved successfully."

    });

}


// ==========================================
// PRESENCE STATISTICS
// ==========================================

export async function getStatistics(req, res) {

    const data =
        await getPresenceStatistics();


    return sendSuccess(res, {

        data,

        message:

            "India presence statistics retrieved successfully."

    });

}
