
import {
    getPublicSystemInfo
} from "../../services/public/system.service.js";

import {
    sendSuccess
} from "../../utils/ApiResponse.js";

import {
    getPagination,
    getPaginationMeta
} from "../../utils/pagination.js";


// ==========================================
// PUBLIC API INFORMATION
// ==========================================

export function getSystemInfo(req, res) {

    return sendSuccess(res, {

        message:
            "Sujal Play Industries public API is running.",

        data: getPublicSystemInfo()

    });

}


// ==========================================
// DEVELOPMENT PAGINATION TEST
// ==========================================

export function testPagination(req, res) {

    const {

        page,

        limit,

        language

    } = req.validated.query;


    const pagination = getPagination({

        page,

        limit

    });


    const meta = getPaginationMeta({

        page,

        limit,

        total: 250

    });


    return sendSuccess(res, {

        message:
            "Pagination and request validation are working.",

        data: {

            ...pagination,

            language,

            demonstration: true

        },

        meta

    });

}
