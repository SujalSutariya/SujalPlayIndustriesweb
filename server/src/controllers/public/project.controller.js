
import {

    getPublicProjects,

    getFeaturedProjects,

    getProjectSectors,

    getPublicProjectDetails,

    getRelatedProjects

} from "../../services/public/project.service.js";

import {

    sendSuccess

} from "../../utils/ApiResponse.js";


// ==========================================
// PUBLIC PROJECT LIST
// ==========================================

export async function getProjects(req, res) {

    const result =
        await getPublicProjects(

            req.validated.query

        );


    return sendSuccess(res, {

        data: result.data,

        meta: result.meta,

        message:

            "Projects retrieved successfully."

    });

}


// ==========================================
// FEATURED INSTALLATIONS
// ==========================================

export async function getFeatured(req, res) {

    const data =
        await getFeaturedProjects(

            req.validated.query

        );


    return sendSuccess(res, {

        data,

        meta: {

            total: data.length

        },

        message:

            "Featured installations retrieved successfully."

    });

}


// ==========================================
// PROJECT SECTORS
// ==========================================

export async function getSectors(req, res) {

    const data =
        await getProjectSectors();


    return sendSuccess(res, {

        data,

        meta: {

            total: data.length

        },

        message:

            "Project sectors retrieved successfully."

    });

}


// ==========================================
// PROJECT DETAILS
// ==========================================

export async function getProjectDetails(req, res) {

    const { slug } =
        req.validated.params;


    const { language } =
        req.validated.query;


    const data =
        await getPublicProjectDetails(

            slug,

            language

        );


    return sendSuccess(res, {

        data,

        message:

            "Project details retrieved successfully."

    });

}


// ==========================================
// RELATED PROJECTS
// ==========================================

export async function getRelated(req, res) {

    const { slug } =
        req.validated.params;


    const data =
        await getRelatedProjects(

            slug,

            req.validated.query

        );


    return sendSuccess(res, {

        data,

        meta: {

            total: data.length

        },

        message:

            "Related projects retrieved successfully."

    });

}
