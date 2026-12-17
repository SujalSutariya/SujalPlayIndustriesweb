
import { Router } from "express";

import {

    getProjects,

    getFeatured,

    getSectors,

    getProjectDetails,

    getRelated

} from "../../controllers/public/project.controller.js";

import {

    projectListQuerySchema,

    featuredProjectQuerySchema,

    projectParamsSchema,

    projectDetailsQuerySchema,

    relatedProjectQuerySchema

} from "../../validators/project.validator.js";

import {

    validateRequest

} from "../../middleware/validateRequest.js";


const router = Router();


// ==========================================
// FEATURED INSTALLATIONS
// ==========================================

router.get(

    "/featured",

    validateRequest({

        query: featuredProjectQuerySchema

    }),

    getFeatured

);


// ==========================================
// PROJECT SECTORS
// ==========================================

router.get(

    "/sectors",

    getSectors

);


// ==========================================
// ALL PUBLIC PROJECTS
// ==========================================

router.get(

    "/",

    validateRequest({

        query: projectListQuerySchema

    }),

    getProjects

);


// ==========================================
// RELATED PROJECTS
// ==========================================

router.get(

    "/:slug/related",

    validateRequest({

        params: projectParamsSchema,

        query: relatedProjectQuerySchema

    }),

    getRelated

);


// ==========================================
// INDIVIDUAL PROJECT DETAILS
// ==========================================

router.get(

    "/:slug",

    validateRequest({

        params: projectParamsSchema,

        query: projectDetailsQuerySchema

    }),

    getProjectDetails

);


export default router;
